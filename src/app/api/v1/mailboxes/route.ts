import {methodNotAllowed,runApi,readApiJson,apiMailboxConfig} from "@/core/email-api/http";
import {parseMailboxInput,parsePagination,parseIdempotencyKey} from "@/core/email-api/contracts";
import {listApiMailboxes,createApiMailbox} from "@/core/email-api/service";
export const runtime="nodejs";
export const dynamic="force-dynamic";
export async function GET(request:Request){return runApi(request,"mailboxes:read",async(db,identity)=>({data:await listApiMailboxes(db,identity,parsePagination(new URL(request.url)))}));}
export async function POST(request:Request){return runApi(request,"mailboxes:create",async(db,identity)=>{
  const input=parseMailboxInput(await readApiJson(request));
  const result=await createApiMailbox(db,identity,input,parseIdempotencyKey(request.headers.get("idempotency-key")),apiMailboxConfig());
  return {data:result.mailbox,status:result.replay?200:201};
});}
export function HEAD(){return methodNotAllowed();}
export function OPTIONS(){return methodNotAllowed();}
export function PUT(){return methodNotAllowed();}
export function PATCH(){return methodNotAllowed();}
export function DELETE(){return methodNotAllowed();}
