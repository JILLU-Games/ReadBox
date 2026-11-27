"use server";

import { env } from "@/config/env";
import { requireAdminUser } from "@/core/auth/route-guards";
import { getPrismaClient } from "@/core/database/client";
import { isDomainAllowedForUser } from "@/core/accounts/user-control-policy";
import { configureApiGrant, decideApiRequest, disableApiGrant, getApiUserSnapshot, listApiManagement, revokeApiKey, strictUserPolicy } from "@/core/email-api/access";
import { ApiError, forbidden, invalidInput, unavailable, uuidSchema } from "@/core/email-api/contracts";
import type { EmailApiResult, EmailApiView } from "@/app/(workspace)/users/api/actions";
import { revalidatePath } from "next/cache";

export type EmailApiAdminView = {
  users: Awaited<ReturnType<typeof listApiManagement>>;
  page: number;
  selectedUserId: string | null;
  selected: EmailApiView | null;
};

function numericId(raw: unknown) {
  if (typeof raw !== "string" || !/^[1-9]\d{0,18}$/.test(raw)) throw invalidInput();
  const id = BigInt(raw);
  if (id > BigInt("9223372036854775807")) throw invalidInput();
  return id;
}

async function adminContext() {
  const user = await requireAdminUser();
  if (!env.databaseUrl || !env.authEnabled || env.devAuthMode !== "off") throw unavailable();
  if (!user.isAdministrator || (user.authSource !== "admin_table" && user.authSource !== "user_table")) throw forbidden();
  return { db: getPrismaClient(), actor: { id: numericId(String(user.id)), authSource: user.authSource } };
}

function failure(error: unknown): EmailApiResult<never> {
  const safe = error instanceof ApiError ? error : unavailable();
  return { ok: false, code: safe.code, error: safe.message };
}

export async function loadAdminEmailApi(page: unknown = 1, targetId?: unknown): Promise<EmailApiResult<EmailApiAdminView>> {
  try {
    const { db, actor } = await adminContext();
    if (typeof page !== "number" || !Number.isSafeInteger(page) || page < 1 || page > 100000) throw invalidInput();
    const users = await listApiManagement(db, actor, page);
    const selectedUserId = targetId === undefined ? users[0]?.id ?? null : numericId(targetId).toString();
    if (selectedUserId !== null && !users.some(u => u.id === selectedUserId)) throw invalidInput();
    let selected: EmailApiView | null = null;
    if (selectedUserId) {
      const userId = numericId(selectedUserId);
      const snapshot = await getApiUserSnapshot(db, userId, actor);
      const policy = await strictUserPolicy(db, userId);
      const domains = await db.domain.findMany({
        where: { status: "active", verificationStatus: "verified" },
        select: { uuid: true, name: true }, orderBy: [{ name: "asc" }, { uuid: "asc" }],
      });
      selected = { ...snapshot, availableDomains: domains.filter(d => isDomainAllowedForUser(d.uuid, policy)) };
    }
    return { ok: true, data: { users, page, selectedUserId, selected } };
  } catch (error) { return failure(error); }
}

async function mutate<T>(work: (context: Awaited<ReturnType<typeof adminContext>>) => Promise<T>): Promise<EmailApiResult<T>> {
  try {
    const data = await work(await adminContext());
    revalidatePath("/vcon/api");
    revalidatePath("/vcon/audit");
    revalidatePath("/users/api");
    return { ok: true, data };
  } catch (error) { return failure(error); }
}

export async function configureAdminEmailApi(targetId: unknown, raw: unknown) {
  return mutate(({ db, actor }) => configureApiGrant(db, actor, numericId(targetId), raw));
}
export async function decideAdminEmailApi(requestId: unknown, decision: unknown, raw?: unknown) {
  return mutate(({ db, actor }) => {
    const parsed = uuidSchema.safeParse(requestId);
    if (!parsed.success || (decision !== "approved" && decision !== "denied")) throw invalidInput();
    return decideApiRequest(db, actor, parsed.data, decision, raw);
  });
}
export async function disableAdminEmailApi(targetId: unknown, status: unknown) {
  return mutate(({ db, actor }) => {
    if (status !== "suspended" && status !== "revoked") throw invalidInput();
    return disableApiGrant(db, actor, numericId(targetId), status);
  });
}
export async function revokeAdminEmailApiKey(targetId: unknown, keyId: unknown) {
  return mutate(({ db, actor }) => {
    const parsed = uuidSchema.safeParse(keyId);
    if (!parsed.success) throw invalidInput();
    return revokeApiKey(db, numericId(targetId), parsed.data, actor);
  });
}
