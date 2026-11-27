import assert from "node:assert/strict";
import { test, mock } from "node:test";
import { spawn, spawnSync } from "node:child_process";
import { once } from "node:events";
import { randomUUID } from "node:crypto";
import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { verifyAuthTestTarget } from "../../scripts/testing/postgres-target";

const negativeCases = ["demo", "bypass", "missing-db", "auth-disabled"] as const;
type NegativeCase = (typeof negativeCases)[number];

async function verifyNegativeEnvironment(kind: NegativeCase) {
  // This child receives only the parent's synthetic input and disposable target.
  // Reverify the container before loading the real application configuration.
  const databaseUrl = process.env.DATABASE_URL;
  assert.ok(databaseUrl === undefined || databaseUrl === process.env.AUTH_TEST_DATABASE_URL,
    "negative child must not use another database");
  delete process.env.DATABASE_URL;
  try { await verifyAuthTestTarget(); }
  finally { if (databaseUrl !== undefined) process.env.DATABASE_URL = databaseUrl; }

  const input = JSON.parse(process.env.READBOX_EMAIL_API_NEGATIVE_INPUT ?? "{}");
  assert.match(input.userId, /^[1-9]\d{0,18}$/);
  let sessionCalls = 0;
  const requireSession = async () => {
    sessionCalls++;
    return { id: input.userId, authSource: "user_table", isAdministrator: false };
  };
  mock.module(new URL("../../src/core/auth/route-guards.ts", import.meta.url).href, {
    namedExports: { requireWorkspaceUser: requireSession, requireAdminUser: requireSession },
  });
  mock.module("next/cache", { namedExports: { revalidatePath: () => undefined } });
  try {
    const { env } = await import("@/config/env");
    const relative = await import("../../src/config/env");
    assert.ok(env === relative.env && Object.isFrozen(env), "real configuration module identity");
    assert.equal(env.nodeEnv, "test");
    assert.equal(env.devAuthMode, kind === "demo" || kind === "bypass" ? kind : "off");
    assert.equal(env.authEnabled, kind !== "auth-disabled");
    assert.ok(env.databaseUrl === (kind === "missing-db" ? undefined : process.env.AUTH_TEST_DATABASE_URL),
      "negative child parsed the expected database configuration");
    const { requestUserEmailApi } = await import("@/app/(workspace)/users/api/actions");
    const result = await requestUserEmailApi(input.limits);
    assert.equal(sessionCalls, 1, "real action must reach the synthetic session boundary");
    assert.equal(result.ok, false);
    assert.ok(!result.ok && result.code === "unavailable", "configuration denial");
    console.log("EMAIL_API_02_ENV_NEGATIVE_PASS " + kind);
  } finally { mock.restoreAll(); }
}

test("guarded management actions: session ownership, approval, key lifecycle and real HTTP client", { timeout: 150000 }, async () => {
  assert.equal(process.env.GITHUB_ACTIONS, "true");
  assert.equal(process.env.GITHUB_REPOSITORY, "vibtoolshq/ReadBox");
  const negativeCase = process.env.READBOX_EMAIL_API_NEGATIVE_CASE;
  if (negativeCase !== undefined) {
    const kind = negativeCases.find(value => value === negativeCase);
    assert.ok(kind, "known negative environment case");
    await verifyNegativeEnvironment(kind);
    return;
  }
  const target = await verifyAuthTestTarget({ requireEmpty: true });
  const migration = spawnSync(process.execPath, ["node_modules/prisma/build/index.js", "migrate", "deploy"], {
    env: { ...process.env, DATABASE_URL: target.connectionString }, stdio: "ignore",
  });
  assert.equal(migration.status, 0, "guarded migration");
  const root = await mkdtemp(join(tmpdir(), "readbox-api-management-"));
  Object.assign(process.env, {
    DATABASE_URL: target.connectionString, NODE_ENV: "test", AUTH_ENABLED: "true", DEV_AUTH_MODE: "off",
    AUTH_SECRET: "disposable-management-test-secret-00000000",
    MAIL_STORAGE_ROOT: join(root, "mail"), ATTACHMENT_STORAGE_ROOT: join(root, "attachments"),
    MAILBOX_PROVISION_LOCK_ROOT: join(root, "locks"), TRUST_PROXY_HEADERS: "false",
  });
  let session: { id: string; authSource: "user_table" | "admin_table"; isAdministrator: boolean } | null = null;
  const requireSession = async () => { if (!session) throw new Error("Synthetic anonymous session"); return session; };
  // Real DB, immutable configuration and access services; only the session
  // boundary and Next cache are replaced in-process.
  mock.module(new URL("../../src/core/auth/route-guards.ts", import.meta.url).href, {
    namedExports: { requireWorkspaceUser: requireSession, requireAdminUser: requireSession },
  });
  mock.module("next/cache", { namedExports: { revalidatePath: () => undefined } });
  const { env } = await import("@/config/env");
  const { getPrismaClient } = await import("@/core/database/client");
  const userActions = await import("@/app/(workspace)/users/api/actions");
  const adminActions = await import("@/app/(workspace)/vcon/api/actions");
  const { authenticateApiKey } = await import("@/core/email-api/access");
  const db = getPrismaClient();
  let server: ReturnType<typeof spawn> | undefined;
  try {
    const suffix = randomUUID().slice(0, 8);
    const user = await db.user.create({ data: { username: "mgmt-" + suffix, passwordHash: "synthetic-only", isActive: true, verificationStatus: "verified", passwordResetRequired: false } });
    const other = await db.user.create({ data: { username: "mgmt-other-" + suffix, passwordHash: "synthetic-only", isActive: true, verificationStatus: "verified", passwordResetRequired: false } });
    const admin = await db.adminAccount.create({ data: { username: "mgmt-admin-" + suffix, passwordHash: "synthetic-only", isActive: true, passwordResetRequired: false } });
    const domain = await db.domain.create({ data: { name: "mgmt-" + suffix + ".example.test", status: "active", verificationStatus: "verified" } });
    const limits = { dailyCreateLimit: 2, maxApprovedDomains: 1, requestsPerMinute: 60, domainUuids: [domain.uuid] };
    const keyInput = { scopes: ["usage:read"], expiresInDays: 1 };
    const asUser = (id: bigint) => { session = { id: String(id), authSource: "user_table", isAdministrator: false }; };
    const asAdmin = () => { session = { id: String(admin.id), authSource: "admin_table", isAdministrator: true }; };
    assert.equal((await userActions.loadUserEmailApi()).ok, false);
    assert.equal((await adminActions.loadAdminEmailApi()).ok, false);
    asUser(user.id);
    assert.equal((await adminActions.configureAdminEmailApi(String(other.id), limits)).ok, false);
    assert.ok(Object.isFrozen(env) && env === (await import("../../src/config/env")).env,
      "parent uses the real immutable configuration");
    for (const kind of negativeCases) {
      const childEnv: NodeJS.ProcessEnv = { ...process.env,
        READBOX_EMAIL_API_NEGATIVE_CASE: kind,
        READBOX_EMAIL_API_NEGATIVE_INPUT: JSON.stringify({ userId: String(user.id), limits }),
      };
      delete childEnv.NODE_TEST_CONTEXT;
      if (kind === "demo" || kind === "bypass") childEnv.DEV_AUTH_MODE = kind;
      if (kind === "missing-db") delete childEnv.DATABASE_URL;
      if (kind === "auth-disabled") childEnv.AUTH_ENABLED = "false";
      const child = spawnSync(process.execPath, [
        "--experimental-test-module-mocks", "--conditions=react-server", "--import", "tsx",
        "--test", fileURLToPath(import.meta.url),
      ], { env: childEnv, encoding: "utf8", timeout: 15000, maxBuffer: 1024 * 1024 });
      assert.equal(child.status, 0, "isolated environment case failed: " + kind);
      assert.ok(child.stdout.includes("EMAIL_API_02_ENV_NEGATIVE_PASS " + kind),
        "missing child acceptance marker: " + kind);
      assert.ok(env.databaseUrl === target.connectionString && env.authEnabled && env.devAuthMode === "off",
        "parent configuration remains unchanged");
      assert.ok(process.env.DATABASE_URL === target.connectionString && process.env.AUTH_ENABLED === "true"
        && process.env.DEV_AUTH_MODE === "off", "parent process environment remains unchanged");
      console.log("EMAIL_API_02_ENV_NEGATIVE_PASS " + kind);
    }
    assert.equal(await db.apiAccessRequest.count(), 0);
    assert.equal((await userActions.issueUserEmailApiKey(keyInput)).ok, false);
    assert.equal((await userActions.requestUserEmailApi({ ...limits, userId: String(other.id) })).ok, false);
    const request = await userActions.requestUserEmailApi(limits);
    assert.ok(request.ok);
    assert.equal((await userActions.requestUserEmailApi(limits)).ok, false);
    assert.equal((await db.apiAccessRequest.findUniqueOrThrow({ where: { id: request.data.id } })).userId, user.id);
    asAdmin();
    assert.equal((await userActions.loadUserEmailApi()).ok, false);
    const adminList = await adminActions.loadAdminEmailApi(1, String(user.id));
    assert.ok(adminList.ok);
    assert.equal(adminList.data.selectedUserId, String(user.id));
    assert.equal((await adminActions.configureAdminEmailApi("invalid", limits)).ok, false);
    assert.equal((await adminActions.decideAdminEmailApi(request.data.id, "approved", limits)).ok, true);
    assert.equal((await adminActions.decideAdminEmailApi(request.data.id, "denied")).ok, false);
    assert.equal((await adminActions.configureAdminEmailApi(String(other.id), limits)).ok, true);
    asUser(user.id);
    const first = await userActions.issueUserEmailApiKey(keyInput);
    assert.ok(first.ok);
    const stored = await db.apiKey.findUniqueOrThrow({ where: { id: first.data.id } });
    assert.ok(stored.digest !== first.data.token);
    assert.equal(stored.digest.length, 64);
    const view = await userActions.loadUserEmailApi();
    assert.ok(view.ok);
    assert.ok(!JSON.stringify(view).includes(first.data.token));
    assert.ok(!JSON.stringify(view).includes(stored.digest));
    asUser(other.id);
    assert.equal((await userActions.revokeUserEmailApiKey(first.data.id)).ok, false);
    assert.equal((await userActions.issueUserEmailApiKey(keyInput, first.data.id)).ok, false);
    const denied = await userActions.requestUserEmailApi(limits);
    assert.ok(denied.ok);
    asAdmin();
    assert.equal((await adminActions.decideAdminEmailApi(denied.data.id, "denied")).ok, true);
    const adminView = await adminActions.loadAdminEmailApi(1, String(user.id));
    assert.ok(adminView.ok);
    assert.ok(!JSON.stringify(adminView).includes(first.data.token));
    assert.ok(!JSON.stringify(adminView).includes(stored.digest));
    asUser(user.id);
    const rotated = await userActions.issueUserEmailApiKey(keyInput, first.data.id);
    assert.ok(rotated.ok);
    await assert.rejects(authenticateApiKey(db, "Bearer " + first.data.token, "usage:read"));
    await authenticateApiKey(db, "Bearer " + rotated.data.token, "usage:read");
    console.log("EMAIL_API_02_MANAGEMENT_AUTHORIZATION_PASS");

    // External HTTP client against the built Next.js standalone server.
    // Loopback HTTP plus trusted proxy HTTPS marker is a synthetic proxy
    // transport, not a claim of public TLS or a production ingress rehearsal.
    const port = 39789;
    const url = "http://127.0.0.1:" + port;
    server = spawn(process.execPath, [".next/standalone/server.js"], {
      env: { ...process.env, NODE_ENV: "production", PORT: String(port), HOSTNAME: "127.0.0.1",
        TRUST_PROXY_HEADERS: "true", AUTH_TRUST_HOST: "true", AUTH_URL: url, PUBLIC_SITE_ORIGIN: "https://api.example.test" },
      stdio: "ignore",
    });
    let ready = false;
    for (let i = 0; i < 60; i++) {
      if (server.exitCode !== null) break;
      try { const res = await fetch(url + "/health/live", { signal: AbortSignal.timeout(1000) }); if (res.ok) { ready = true; break; } } catch { /* bounded startup */ }
      await new Promise(resolve => setTimeout(resolve, 500));
    }
    assert.ok(ready, "disposable standalone server did not become ready");
    const usage = (token: string) => fetch(url + "/api/v1/usage", {
      headers: { authorization: "Bearer " + token, "x-forwarded-proto": "https" },
      redirect: "manual", signal: AbortSignal.timeout(5000),
    });
    const result = await usage(rotated.data.token);
    assert.equal(result.status, 200, "external HTTP usage status");
    assert.match(result.headers.get("cache-control") ?? "", /no-store/);
    const payload = await result.json();
    assert.equal(payload.dailyCreateLimit, 2);
    assert.equal(payload.remaining, 2);
    assert.equal((await usage(first.data.token)).status, 401);
    assert.equal((await fetch(url + "/api/v1/usage", { headers: { "x-forwarded-proto": "https" } })).status, 401);
    asAdmin();
    assert.equal((await adminActions.disableAdminEmailApi(String(user.id), "suspended")).ok, true);
    assert.equal((await usage(rotated.data.token)).status, 401);
    assert.equal((await adminActions.configureAdminEmailApi(String(user.id), limits)).ok, true);
    assert.equal((await usage(rotated.data.token)).status, 401);
    asUser(user.id);
    const fresh = await userActions.issueUserEmailApiKey(keyInput);
    assert.ok(fresh.ok);
    assert.equal((await usage(fresh.data.token)).status, 200);
    asAdmin();
    assert.equal((await adminActions.revokeAdminEmailApiKey(String(user.id), fresh.data.id)).ok, true);
    assert.equal((await usage(fresh.data.token)).status, 401);
    asUser(user.id);
    const own = await userActions.issueUserEmailApiKey(keyInput);
    assert.ok(own.ok);
    assert.equal((await userActions.revokeUserEmailApiKey(own.data.id)).ok, true);
    assert.equal((await usage(own.data.token)).status, 401);
    const audit = await db.auditLog.findMany({ where: { targetType: "email_api" }, select: { details: true } });
    assert.ok(audit.length > 0);
    assert.ok(!JSON.stringify(audit).includes(first.data.token));
    assert.ok(!JSON.stringify(audit).includes(stored.digest));
    console.log("EMAIL_API_02_EXTERNAL_HTTP_KEY_LIFECYCLE_PASS");
  } finally {
    if (server && server.exitCode === null && server.signalCode === null) {
      const exited = once(server, "exit"); server.kill("SIGTERM"); await exited;
    }
    await db.$disconnect();
    await rm(root, { recursive: true, force: true });
    mock.restoreAll();
  }
});
