import "server-only";
import { createHash } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";
import { dbNow, eligibleDomains, lockGrant, recheckIdentity, type ApiIdentity } from "./access";
import { ApiError, forbidden, notFound } from "./contracts";
export function digest(value: string) { return createHash("sha256").update(value,"utf8").digest("hex"); }
export function utcDay(now: Date) { return new Date(now.toISOString().slice(0,10)+"T00:00:00.000Z"); }
export function nextDay(day: Date) { return new Date(day.getTime()+86400000); }
export function preAuthBucket(ip: string | null) {
  // Fixed hash slots, not unbounded attacker-selected strings.
  return "pre:"+(ip ? parseInt(digest(ip).slice(0,8),16)%1024 : "unknown");
}
export async function consumeRate(db: PrismaClient, bucket: string, limit: number) {
  const rows = await db.$queryRaw<{count:number}[]>`
    WITH t AS (SELECT date_trunc('minute', clock_timestamp()) AS window_start)
    INSERT INTO public.api_rate_buckets AS b (bucket,window_start,count,expires_at)
    SELECT ${bucket}, t.window_start, 1, t.window_start+interval '2 minutes' FROM t
    ON CONFLICT (bucket) DO UPDATE
    SET window_start=EXCLUDED.window_start,
        count=CASE WHEN b.window_start=EXCLUDED.window_start THEN b.count+1 ELSE 1 END,
        expires_at=EXCLUDED.expires_at
    WHERE b.window_start < EXCLUDED.window_start OR (b.window_start=EXCLUDED.window_start AND b.count < ${limit})
    RETURNING count`;
  if (!rows.length) throw new ApiError(429,"rate_limited","Request rate limit reached.",60);
  // Bound opportunistic cleanup. A refreshed row is never removed by stale selection.
  await db.$executeRaw`DELETE FROM public.api_rate_buckets WHERE expires_at < clock_timestamp()
    AND bucket IN (SELECT bucket FROM public.api_rate_buckets WHERE expires_at < clock_timestamp() ORDER BY expires_at LIMIT 100)`;
}
export async function reserveCreation(db: PrismaClient, identity: ApiIdentity, input: {domainUuid:string;localPart:string}, key: string) {
  if (identity.scope !== "mailboxes:create") throw forbidden();
  return db.$transaction(async tx => {
    await lockGrant(tx, identity.grantId);
    const grant = await recheckIdentity(tx, identity);
    const domains = await eligibleDomains(tx,identity.userId,identity.grantId);
    if (!domains.some(d=>d.uuid===input.domainUuid)) throw forbidden();
    const day = utcDay(await dbNow(tx));
    const idempotencyDigest = digest(key), payloadDigest = digest(JSON.stringify([input.domainUuid,input.localPart]));
    const operation = await tx.apiCreateOperation.findUnique({where:{userId_idempotencyDigest:{userId:identity.userId,idempotencyDigest}}});
    if (operation && operation.payloadDigest!==payloadDigest) throw new ApiError(409,"idempotency_mismatch","Idempotency key was used with different input.");
    if (operation?.status==="succeeded") {
      const mailbox = await tx.mailbox.findFirst({where:{uuid:operation.mailboxUuid!,deletedAt:null,memberships:{some:{userId:identity.userId}},
        domain:{uuid:input.domainUuid,status:"active",verificationStatus:"verified"}},select:{uuid:true,emailAddress:true,localPart:true}});
      if (!mailbox) throw notFound();
      return {kind:"replay" as const,mailbox};
    }
    if (operation && operation.status!=="failed") throw new ApiError(409,"operation_pending","Previous creation requires reconciliation.");
    const usage = await tx.apiUsageDay.upsert({where:{userId_day:{userId:identity.userId,day}},create:{userId:identity.userId,day},update:{}});
    if (usage.successful+usage.reserved >= grant.dailyCreateLimit) {
      const seconds = Math.max(1, Math.ceil((nextDay(day).getTime()-(await dbNow(tx)).getTime())/1000));
      throw new ApiError(429,"daily_limit","Daily mailbox creation limit reached.",seconds,nextDay(day).toISOString());
    }
    await tx.apiUsageDay.update({where:{userId_day:{userId:identity.userId,day}},data:{reserved:{increment:1}}});
    const row = operation ? await tx.apiCreateOperation.update({where:{id:operation.id},data:{day,status:"pending"}}) :
      await tx.apiCreateOperation.create({data:{userId:identity.userId,day,idempotencyDigest,payloadDigest,status:"pending"}});
    return {kind:"reserved" as const,id:row.id,day};
  });
}
export async function finalizeCreation(tx: Prisma.TransactionClient, identity: ApiIdentity, id: string, mailboxUuid: string) {
  const operation = await tx.apiCreateOperation.findUnique({where:{id}});
  if (!operation || operation.userId!==identity.userId || operation.status!=="pending") throw new Error("Invalid API reservation state");
  const changed = await tx.apiCreateOperation.updateMany({where:{id,userId:identity.userId,status:"pending"},data:{status:"succeeded",mailboxUuid}});
  if (changed.count!==1) throw new Error("API reservation transition rejected");
  const usage = await tx.apiUsageDay.updateMany({where:{userId:identity.userId,day:operation.day,reserved:{gt:0}},data:{reserved:{decrement:1},successful:{increment:1}}});
  if (usage.count!==1) throw new Error("API reservation counter mismatch");
}
export async function failCreation(db: PrismaClient, identity: ApiIdentity, id: string, confirmed: boolean) {
  await db.$transaction(async tx=>{
    await lockGrant(tx,identity.grantId);
    const op=await tx.apiCreateOperation.findUnique({where:{id}});
    if (!op || op.userId!==identity.userId || op.status!=="pending") return;
    const result=await tx.apiCreateOperation.updateMany({where:{id,userId:identity.userId,status:"pending"},data:{status:confirmed?"failed":"uncertain"}});
    if (result.count!==1) return;
    if (confirmed) {
      const usage=await tx.apiUsageDay.updateMany({where:{userId:identity.userId,day:op.day,reserved:{gt:0}},data:{reserved:{decrement:1}}});
      if(usage.count!==1) throw new Error("API reservation counter mismatch");
    }
  });
}
export async function getUsage(db: PrismaClient, identity: ApiIdentity) {
  if (identity.scope !== "usage:read") throw forbidden();
  const grant=await recheckIdentity(db,identity);
  const day=utcDay(await dbNow(db));
  const usage=await db.apiUsageDay.findUnique({where:{userId_day:{userId:identity.userId,day}}});
  const reserved=usage?.reserved??0, successful=usage?.successful??0;
  const domains=await eligibleDomains(db,identity.userId,identity.grantId);
  return {dailyCreateLimit:grant.dailyCreateLimit,reserved,successful,remaining:Math.max(0,grant.dailyCreateLimit-reserved-successful),
    resetAt:nextDay(day).toISOString(),approvedDomains:domains.length,requestsPerMinute:grant.requestsPerMinute};
}
