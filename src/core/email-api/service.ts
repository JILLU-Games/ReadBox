import "server-only";
import type { PrismaClient } from "@prisma/client";
import { createUserSelfMailbox, getReadOnlyMessageForApi, listMailboxMessagesForUser, listUserMailboxes, type UserWorkspaceActor } from "@/core/messages/service";
import type { MailboxRuntimeConfig, MailboxPrismaClient } from "@/core/mailboxes/service";
import type { SqlQueryExecutor } from "@/core/mailserver/pg-adapter";
import { eligibleDomains, recheckIdentity, type ApiIdentity } from "./access";
import { ApiError, forbidden, notFound, unavailable, uuidSchema } from "./contracts";
import { failCreation, finalizeCreation, reserveCreation } from "./usage";
async function actorFor(db: PrismaClient, identity: ApiIdentity): Promise<UserWorkspaceActor> {
  await recheckIdentity(db,identity);
  const domains=await eligibleDomains(db,identity.userId,identity.grantId);
  return {userId:identity.userId,authSource:"user_table",isAdministrator:false,apiAllowedDomainUuids:domains.map(d=>d.uuid)};
}
export async function listApiDomains(db: PrismaClient, identity: ApiIdentity) {
  if(identity.scope!=="domains:read") throw forbidden();
  await recheckIdentity(db,identity);
  return (await eligibleDomains(db,identity.userId,identity.grantId)).map(({uuid,name})=>({uuid,name}));
}
export async function listApiMailboxes(db: PrismaClient, identity: ApiIdentity, page: {page:number;pageSize:number}) {
  if(identity.scope!=="mailboxes:read") throw forbidden();
  const actor=await actorFor(db,identity);
  const result=await listUserMailboxes(db,actor,page);
  return {items:result.items.map(m=>({uuid:m.uuid,emailAddress:m.emailAddress,localPart:m.localPart,domainUuid:m.domainUuid,domainName:m.domainName,status:m.status,createdAt:m.createdAt})),page:result.page,pageSize:result.pageSize,totalCount:result.totalCount,totalPages:result.totalPages};
}
export async function listApiMessages(db: PrismaClient,identity: ApiIdentity,mailboxUuid:string,page:{page:number;pageSize:number}) {
  if(identity.scope!=="messages:read") throw forbidden();
  if(!uuidSchema.safeParse(mailboxUuid).success) throw notFound();
  const result=await listMailboxMessagesForUser(db,await actorFor(db,identity),mailboxUuid,page,{recordAccessAudit:false});
  if(!result) throw notFound();
  return {items:result.items.map(m=>({uuid:m.uuid,senderName:m.senderName,senderAddress:m.senderAddress,subject:m.subject,preview:m.preview,receivedAt:m.receivedAt,isRead:m.isRead,hasAttachments:m.hasAttachments})),page:result.page,pageSize:result.pageSize,totalCount:result.totalCount,totalPages:result.totalPages};
}
export async function readApiMessage(db: PrismaClient,identity: ApiIdentity,mailboxUuid:string,messageUuid:string) {
  if(identity.scope!=="messages:read") throw forbidden();
  const result=await getReadOnlyMessageForApi(db,await actorFor(db,identity),mailboxUuid,messageUuid);
  if(!result) throw notFound();
  return result;
}
export async function createApiMailbox(db: PrismaClient,identity: ApiIdentity,input:{domainUuid:string;localPart:string},idempotencyKey:string,config:MailboxRuntimeConfig,options:{sqlExecutor?:SqlQueryExecutor}={}) {
  if(identity.scope!=="mailboxes:create") throw forbidden();
  const actor=await actorFor(db,identity);
  if(!actor.apiAllowedDomainUuids?.includes(input.domainUuid)) throw forbidden();
  let reservationId:string|undefined, replay=false, compensated=false;
  try {
    const result=await createUserSelfMailbox(db as MailboxPrismaClient,actor,input,config,{
      sqlExecutor:options.sqlExecutor,
      admit:async()=>{
        const admission=await reserveCreation(db,identity,input,idempotencyKey);
        if(admission.kind==="replay"){replay=true;return {ok:true,data:admission.mailbox};}
        reservationId=admission.id;
      },
      api:{requiredOwnerId:identity.userId,
        onCreated:async(tx,mailbox)=>{if(!reservationId)throw new Error("Missing API reservation");await finalizeCreation(tx,identity,reservationId,mailbox.uuid);},
        onCompensated:()=>{compensated=true;}
      }
    });
    if(result.ok) return {mailbox:result.data,replay};
    const confirmed=compensated||["validation","not_found","conflict","blocked","lock"].includes(result.code);
    if(reservationId) await failCreation(db,identity,reservationId,confirmed);
    if(result.code==="validation"||result.code==="blocked") throw forbidden();
    if(result.code==="conflict"||result.code==="lock") throw new ApiError(409,"mailbox_conflict","Mailbox cannot be created with this address now.");
    throw unavailable();
  } catch(error) {
    if(reservationId) {
      // A committed operation is never overwritten; uncertain failures retain the reservation.
      await failCreation(db,identity,reservationId,false).catch(()=>undefined);
    }
    throw error;
  }
}
