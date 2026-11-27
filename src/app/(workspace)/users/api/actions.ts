"use server";

import { env } from "@/config/env";
import { requireWorkspaceUser } from "@/core/auth/route-guards";
import { getPrismaClient } from "@/core/database/client";
import { isDomainAllowedForUser } from "@/core/accounts/user-control-policy";
import { getApiUserSnapshot, issueApiKey, requestApiAccess, revokeApiKey, strictUserPolicy } from "@/core/email-api/access";
import { ApiError, forbidden, invalidInput, unavailable, uuidSchema } from "@/core/email-api/contracts";
import { revalidatePath } from "next/cache";

export type EmailApiResult<T> = { ok: true; data: T } | { ok: false; code: string; error: string };
export type EmailApiView = Awaited<ReturnType<typeof getApiUserSnapshot>> & {
  availableDomains: { uuid: string; name: string }[];
};

async function userContext() {
  const user = await requireWorkspaceUser();
  if (!env.databaseUrl || !env.authEnabled || env.devAuthMode !== "off") throw unavailable();
  if (user.authSource !== "user_table" || user.isAdministrator || !/^[1-9]\d{0,18}$/.test(String(user.id))) throw forbidden();
  return { db: getPrismaClient(), userId: BigInt(user.id) };
}

function failure(error: unknown): EmailApiResult<never> {
  const safe = error instanceof ApiError ? error : unavailable();
  return { ok: false, code: safe.code, error: safe.message };
}

export async function loadUserEmailApi(): Promise<EmailApiResult<EmailApiView>> {
  try {
    const { db, userId } = await userContext();
    const snapshot = await getApiUserSnapshot(db, userId);
    const policy = await strictUserPolicy(db, userId);
    const domains = await db.domain.findMany({
      where: { status: "active", verificationStatus: "verified" },
      select: { uuid: true, name: true }, orderBy: [{ name: "asc" }, { uuid: "asc" }],
    });
    return { ok: true, data: { ...snapshot, availableDomains: domains.filter(d => isDomainAllowedForUser(d.uuid, policy)) } };
  } catch (error) { return failure(error); }
}

async function mutate<T>(work: (context: Awaited<ReturnType<typeof userContext>>) => Promise<T>): Promise<EmailApiResult<T>> {
  try {
    const data = await work(await userContext());
    revalidatePath("/users/api");
    revalidatePath("/vcon/api");
    return { ok: true, data };
  } catch (error) { return failure(error); }
}

export async function requestUserEmailApi(raw: unknown) {
  return mutate(({ db, userId }) => requestApiAccess(db, userId, raw));
}

export async function issueUserEmailApiKey(raw: unknown, rotateId?: unknown) {
  return mutate(({ db, userId }) => {
    const parsed = rotateId === undefined ? undefined : uuidSchema.safeParse(rotateId);
    if (parsed && !parsed.success) throw invalidInput();
    return issueApiKey(db, userId, raw, parsed?.data);
  });
}

export async function revokeUserEmailApiKey(keyId: unknown) {
  return mutate(({ db, userId }) => {
    const parsed = uuidSchema.safeParse(keyId);
    if (!parsed.success) throw invalidInput();
    return revokeApiKey(db, userId, parsed.data);
  });
}
