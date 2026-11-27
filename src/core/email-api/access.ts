import "server-only";
import { randomUUID, timingSafeEqual } from "node:crypto";
import type { Prisma, PrismaClient } from "@prisma/client";
import { createOpaqueToken, hashOpaqueToken } from "@/core/auth/opaque-token";
import { getUserControlSettings, getUserExtendedPolicy, isDomainAllowedForUser } from "@/core/accounts/user-control-policy";
import { API_SCOPES, ApiError, forbidden, grantInput, invalidInput, invalidKey, keyInput, MAX_ACTIVE_KEYS, notFound, requestInput, type ApiScope } from "./contracts";

export type ApiDb = PrismaClient | Prisma.TransactionClient;
export interface ApiIdentity { userId: bigint; grantId: bigint; keyId: string; scope: ApiScope; }
export interface ApiAdminActor { id: bigint; authSource: "admin_table" | "user_table"; }

export function parseBearer(header: string | null) {
  const matched = /^Bearer (rb_live_([0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12})\.([A-Za-z0-9_-]{43}))$/.exec(header ?? "");
  if (!matched) throw invalidKey();
  return { token: matched[1]!, id: matched[2]! };
}
export function generateApiKey() {
  const id = randomUUID();
  const token = "rb_live_" + id + "." + createOpaqueToken();
  return {id, token, digest: hashOpaqueToken(token), displayPrefix: "rb_live_" + id.slice(0, 8)};
}
export function verifyDigest(token: string, digest: string) {
  if (!/^[a-f0-9]{64}$/.test(digest)) return false;
  return timingSafeEqual(Buffer.from(hashOpaqueToken(token), "hex"), Buffer.from(digest, "hex"));
}
export async function dbNow(db: ApiDb) {
  const [row] = await db.$queryRaw<{now: Date}[]>`SELECT clock_timestamp() AS "now"`;
  if (!row) throw new Error("Database clock unavailable");
  return row.now;
}
export async function requireEligibleUser(db: ApiDb, userId: bigint) {
  const user = await db.user.findUnique({where: {id: userId}, select: {id: true, username: true, isActive: true, verificationStatus: true, passwordResetRequired: true, administratorProfile: {select: {id: true}}}});
  if (!user?.isActive || user.verificationStatus !== "verified" || user.passwordResetRequired || user.administratorProfile !== null) throw forbidden();
  return user;
}
export async function strictUserPolicy(db: ApiDb, userId: bigint) {
  const settings = await getUserControlSettings(db, {strict: true});
  return getUserExtendedPolicy(db, userId, settings, {strict: true});
}
export async function eligibleDomains(db: ApiDb, userId: bigint, grantId: bigint) {
  const grant = await db.apiAccessGrant.findUnique({where: {id: grantId}, select: {userId: true, status: true, maxApprovedDomains: true, domains: {select: {domain: {select: {id: true, uuid: true, name: true, status: true, verificationStatus: true}}}}}});
  if (!grant || grant.userId !== userId || grant.status !== "active" || grant.domains.length > grant.maxApprovedDomains) throw forbidden();
  const policy = await strictUserPolicy(db, userId);
  return grant.domains.map(row => row.domain).filter(domain => domain.status === "active" && domain.verificationStatus === "verified" && isDomainAllowedForUser(domain.uuid, policy)).sort((a,b)=>a.name.localeCompare(b.name)||a.uuid.localeCompare(b.uuid));
}
export async function authenticateApiKey(db: ApiDb, header: string | null, scope: ApiScope): Promise<ApiIdentity> {
  const {id, token} = parseBearer(header);
  const key = await db.apiKey.findUnique({where: {id}, select: {id: true, digest: true, userId: true, grantId: true, expiresAt: true, revokedAt: true, scopes: true}});
  const digestMatches = verifyDigest(token, key?.digest ?? "0".repeat(64));
  if (!key || !digestMatches || key.revokedAt || key.expiresAt <= await dbNow(db)) throw invalidKey();
  const identity = {userId: key.userId, grantId: key.grantId, keyId: key.id, scope};
  await recheckIdentity(db, identity);
  return identity;
}
export async function recheckIdentity(db: ApiDb, identity: ApiIdentity) {
  const key = await db.apiKey.findUnique({where: {id: identity.keyId}, select: {userId: true, grantId: true, expiresAt: true, revokedAt: true, scopes: true, grant: {select: {status: true, dailyCreateLimit: true, requestsPerMinute: true}}}});
  if (!key || key.userId !== identity.userId || key.grantId !== identity.grantId || key.revokedAt || key.expiresAt <= await dbNow(db)) throw invalidKey();
  if (key.grant.status !== "active" || !key.scopes.includes(identity.scope)) throw forbidden();
  await requireEligibleUser(db, identity.userId);
  return key.grant;
}
async function lockUser(tx: Prisma.TransactionClient, userId: bigint) {
  const rows = await tx.$queryRaw<{id: bigint}[]>`SELECT id FROM public.users WHERE id = ${userId} FOR NO KEY UPDATE`;
  if (rows.length !== 1) throw notFound();
}
export async function lockGrant(tx: Prisma.TransactionClient, grantId: bigint) {
  const rows = await tx.$queryRaw<{id: bigint}[]>`SELECT id FROM public.api_access_grants WHERE id = ${grantId} FOR UPDATE`;
  if (rows.length !== 1) throw forbidden();
}
async function requireAdminActor(db: ApiDb, actor: ApiAdminActor) {
  if (actor.authSource === "admin_table") {
    const account = await db.adminAccount.findUnique({where: {id: actor.id}, select: {isActive: true, passwordResetRequired: true}});
    if (!account?.isActive || account.passwordResetRequired) throw forbidden();
  } else if (actor.authSource === "user_table") {
    const account = await db.user.findUnique({where: {id: actor.id}, select: {isActive: true, passwordResetRequired: true, verificationStatus: true, administratorProfile: {select: {id: true}}}});
    if (!account?.isActive || account.passwordResetRequired || account.verificationStatus !== "verified" || !account.administratorProfile) throw forbidden();
  } else throw forbidden();
}
async function audit(tx: Prisma.TransactionClient, actor: ApiAdminActor, userId: bigint, action: string, details: Record<string, string | number | boolean> = {}) {
  // Only explicit safe metadata is passed by the service, never a token, hash or header.
  await tx.auditLog.create({data: {actorId: actor.authSource === "user_table" ? actor.id : null, action,
    targetType: "email_api", targetIdentifier: userId.toString(), details: {...details, actor_source: actor.authSource, actor_id: actor.id.toString()}}});
}
async function resolveRequestedDomains(db: ApiDb, userId: bigint, uuids: readonly string[]) {
  const policy = await strictUserPolicy(db, userId);
  const rows = await db.domain.findMany({where: {uuid: {in: [...uuids]}, status: "active", verificationStatus: "verified"}, select: {id: true, uuid: true}});
  if (rows.length !== uuids.length || rows.some(d => !isDomainAllowedForUser(d.uuid, policy))) throw forbidden();
  return rows;
}
export async function requestApiAccess(db: PrismaClient, userId: bigint, raw: unknown) {
  const parsed = requestInput.safeParse(raw); if (!parsed.success) throw invalidInput();
  const input = parsed.data;
  return db.$transaction(async tx => {
    await lockUser(tx, userId); await requireEligibleUser(tx, userId);
    await resolveRequestedDomains(tx, userId, input.domainUuids);
    if (await tx.apiAccessRequest.findFirst({where: {userId, status: "pending"}})) throw new ApiError(409, "pending_request", "An access request is already pending.");
    const row = await tx.apiAccessRequest.create({data: {userId, requestedDailyLimit: input.dailyCreateLimit, requestedDomainCount: input.maxApprovedDomains,
      requestedDomainUuids: input.domainUuids, requestedRequestsPerMinute: input.requestsPerMinute}});
    await audit(tx, {id:userId, authSource:"user_table"}, userId, "email_api_request", {request_id: row.id});
    return {id: row.id, status: row.status};
  });
}
async function applyGrant(tx: Prisma.TransactionClient, userId: bigint, input: ReturnType<typeof grantInput.parse>) {
  const domains = await resolveRequestedDomains(tx, userId, input.domainUuids);
  const data = {status: "active", dailyCreateLimit: input.dailyCreateLimit, maxApprovedDomains: input.maxApprovedDomains, requestsPerMinute: input.requestsPerMinute};
  const grant = await tx.apiAccessGrant.upsert({where: {userId}, create: {userId, ...data}, update: {...data, version: {increment: 1}}});
  await tx.apiDomainGrant.deleteMany({where: {grantId: grant.id}});
  if (domains.length) await tx.apiDomainGrant.createMany({data: domains.map(d => ({grantId: grant.id, domainId: d.id}))});
  return grant;
}
export async function configureApiGrant(db: PrismaClient, actor: ApiAdminActor, userId: bigint, raw: unknown) {
  const parsed = grantInput.safeParse(raw); if (!parsed.success) throw invalidInput();
  return db.$transaction(async tx => {
    await requireAdminActor(tx, actor); await lockUser(tx, userId); await requireEligibleUser(tx, userId);
    const existing = await tx.apiAccessGrant.findUnique({where: {userId}});
    if (existing) await lockGrant(tx, existing.id);
    const grant = await applyGrant(tx, userId, parsed.data);
    await audit(tx, actor, userId, "email_api_grant", {version: grant.version});
    return {status: grant.status, version: grant.version};
  });
}
export async function decideApiRequest(db: PrismaClient, actor: ApiAdminActor, requestId: string, decision: "approved" | "denied", raw?: unknown) {
  if (decision !== "approved" && decision !== "denied") throw invalidInput();
  const parsed = decision === "approved" ? grantInput.safeParse(raw) : null;
  if (parsed && !parsed.success) throw invalidInput();
  return db.$transaction(async tx => {
    await requireAdminActor(tx, actor);
    const request = await tx.apiAccessRequest.findUnique({where: {id: requestId}});
    if (!request) throw notFound();
    await lockUser(tx, request.userId);
    const updated = await tx.apiAccessRequest.updateMany({where: {id: requestId, status: "pending"}, data: {status: decision, decidedAt: await dbNow(tx), decidedById: actor.id, decidedBySource: actor.authSource}});
    if (updated.count !== 1) throw new ApiError(409, "request_decided", "Request has already been decided.");
    if (parsed?.success) {
      await requireEligibleUser(tx, request.userId);
      const existing = await tx.apiAccessGrant.findUnique({where: {userId: request.userId}});
      if (existing) await lockGrant(tx, existing.id);
      await applyGrant(tx, request.userId, parsed.data);
    }
    await audit(tx, actor, request.userId, "email_api_request_decision", {request_id: requestId, decision});
    return {id: requestId, status: decision};
  });
}
export async function disableApiGrant(db: PrismaClient, actor: ApiAdminActor, userId: bigint, status: "suspended" | "revoked") {
  if (status !== "suspended" && status !== "revoked") throw invalidInput();
  return db.$transaction(async tx => {
    await requireAdminActor(tx, actor); await lockUser(tx, userId);
    const grant = await tx.apiAccessGrant.findUnique({where: {userId}}); if (!grant) throw notFound();
    await lockGrant(tx, grant.id);
    const now = await dbNow(tx);
    await tx.apiAccessGrant.update({where: {id: grant.id}, data: {status, version: {increment: 1}}});
    await tx.apiKey.updateMany({where: {grantId: grant.id, revokedAt: null}, data: {revokedAt: now}});
    await audit(tx, actor, userId, "email_api_grant_disabled", {status});
    return {status};
  });
}
export async function issueApiKey(db: PrismaClient, userId: bigint, raw: unknown, rotateId?: string) {
  const parsed = keyInput.safeParse(raw); if (!parsed.success) throw invalidInput();
  const input = parsed.data;
  return db.$transaction(async tx => {
    await lockUser(tx, userId); await requireEligibleUser(tx, userId);
    const grant = await tx.apiAccessGrant.findUnique({where: {userId}}); if (!grant) throw forbidden();
    await lockGrant(tx, grant.id);
    const current = await tx.apiAccessGrant.findUnique({where: {id: grant.id}});
    if (current?.status !== "active") throw forbidden();
    const now = await dbNow(tx);
    if (rotateId) {
      const result = await tx.apiKey.updateMany({where: {id: rotateId, userId, grantId: grant.id, revokedAt: null}, data: {revokedAt: now}});
      if (result.count !== 1) throw notFound();
    }
    if (await tx.apiKey.count({where: {grantId: grant.id, revokedAt: null, expiresAt: {gt: now}}}) >= MAX_ACTIVE_KEYS) throw new ApiError(409, "key_limit", "Active key limit reached.");
    const key = generateApiKey();
    const expiresAt = new Date(now.getTime() + input.expiresInDays * 86400000);
    await tx.apiKey.create({data: {id:key.id, grantId:grant.id, userId, digest:key.digest, displayPrefix:key.displayPrefix, scopes:input.scopes, expiresAt}});
    await audit(tx, {id:userId, authSource:"user_table"}, userId, rotateId ? "email_api_key_rotated" : "email_api_key_created", {key_id:key.id});
    return {id:key.id, token:key.token, displayPrefix:key.displayPrefix, scopes:input.scopes, expiresAt:expiresAt.toISOString()};
  });
}
export async function revokeApiKey(db: PrismaClient, userId: bigint, keyId: string, admin?: ApiAdminActor) {
  return db.$transaction(async tx => {
    if (admin) await requireAdminActor(tx, admin); else await requireEligibleUser(tx, userId);
    await lockUser(tx, userId);
    const grant = await tx.apiAccessGrant.findUnique({where: {userId}}); if (!grant) throw notFound();
    await lockGrant(tx, grant.id);
    const result = await tx.apiKey.updateMany({where: {id:keyId, userId, grantId:grant.id, revokedAt:null}, data:{revokedAt:await dbNow(tx)}});
    if (result.count !== 1) throw notFound();
    await audit(tx, admin ?? {id:userId,authSource:"user_table"}, userId, "email_api_key_revoked", {key_id:keyId});
    return {id:keyId, revoked:true};
  });
}
export async function getApiUserSnapshot(db: PrismaClient, userId: bigint, admin?: ApiAdminActor) {
  if (admin) await requireAdminActor(db, admin); else await requireEligibleUser(db, userId);
  const [grant, requests] = await Promise.all([
    db.apiAccessGrant.findUnique({where:{userId}, select:{id:true,status:true,dailyCreateLimit:true,maxApprovedDomains:true,requestsPerMinute:true,version:true,domains:{select:{domain:{select:{uuid:true,name:true}}}},keys:{take:100,orderBy:{createdAt:"desc"},select:{id:true,displayPrefix:true,scopes:true,createdAt:true,expiresAt:true,revokedAt:true,lastUsedAt:true}}}}),
    db.apiAccessRequest.findMany({where:{userId},take:50,orderBy:{createdAt:"desc"},select:{id:true,status:true,requestedDailyLimit:true,requestedDomainCount:true,requestedDomainUuids:true,requestedRequestsPerMinute:true,createdAt:true,decidedAt:true}})
  ]);
  const now = await dbNow(db);
  const day = new Date(now.toISOString().slice(0,10)+"T00:00:00.000Z");
  const usage = await db.apiUsageDay.findUnique({where:{userId_day:{userId,day}},select:{reserved:true,successful:true}});
  return {grant: grant ? {...grant,id:grant.id.toString()} : null,requests,usage:usage ?? {reserved:0,successful:0},scopes:API_SCOPES};
}
export async function listApiManagement(db: PrismaClient, actor: ApiAdminActor, page: number) {
  await requireAdminActor(db,actor);
  if (!Number.isSafeInteger(page) || page < 1 || page > 100000) throw invalidInput();
  const users = await db.user.findMany({where:{administratorProfile:null},orderBy:{id:"asc"},skip:(page-1)*50,take:50,
    select:{id:true,username:true,isActive:true,verificationStatus:true,apiAccessGrant:{select:{status:true,dailyCreateLimit:true,maxApprovedDomains:true,requestsPerMinute:true}},apiAccessRequests:{where:{status:"pending"},select:{id:true,requestedDailyLimit:true,requestedDomainCount:true}}}});
  return users.map(user=>({...user,id:user.id.toString()}));
}
