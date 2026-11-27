import { config as loadEnv } from "dotenv";
import { spawnSync } from "node:child_process";
import { resolve, join } from "node:path";
import { mkdtemp, mkdir, cp, readdir, writeFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { randomUUID } from "node:crypto";
import assert from "node:assert/strict";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { verifyAuthTestTarget } from "./postgres-target";

function safeTestSummary(output: string): string[] {
  const lines = output.split(/\r?\n/);
  const summary = lines.filter((line) => {
    const trimmed = line.trim();
    return (
      /^# Subtest: /.test(trimmed) ||
      /^(?:not )?ok \d+/.test(trimmed) ||
      /^# (?:tests|pass|fail|skipped|todo)\b/.test(trimmed) ||
      /^failureType:/.test(trimmed) ||
      /^code:/.test(trimmed) ||
      /^PostgreSQL integration target rejected:/.test(trimmed)
    );
  });

  const errorIndex = lines.findIndex((line) => /^\s*error:/.test(line));
  const errorBlock =
    errorIndex < 0
      ? []
      : [lines[errorIndex]!, ...lines.slice(errorIndex + 1, errorIndex + 20)];
  const errorType = errorBlock
    .map(
      (line) =>
        line.match(/\b([A-Za-z][A-Za-z0-9]*(?:Error|Exception))\b/)?.[1],
    )
    .find((type) => type !== undefined);
  if (errorType) summary.push(`Integration error type: ${errorType}`);

  const sourceLocation = [...lines, ...errorBlock]
    .map((line) =>
      line.match(/at .*(database-flow\.test\.ts|email-api\/postgres\.test\.ts):(\d+):(\d+)/)?.slice(1),
    )
    .find((location) => location !== undefined);
  if (sourceLocation) {
    summary.push(
      `Integration source location: ${sourceLocation[0]}:${sourceLocation[1]}:${sourceLocation[2]}`,
    );
  }

  return [...new Set(summary)];
}

function redactIntegrationOutput(output: string): string {
  let redacted = output;
  for (const secret of [
    process.env.AUTH_TEST_DATABASE_URL,
    process.env.AUTH_TEST_POSTGRES_PASSWORD,
  ]) {
    if (secret) redacted = redacted.replaceAll(secret, "[redacted]");
  }
  return redacted
    .replace(/postgres(?:ql)?:\/\/[^\s"']+/gi, "[redacted database URL]")
    .replace(/\$argon2(?:id|i|d)\$[^\s"']+/gi, "[redacted password hash]")
    .replace(/\b[A-Za-z0-9_-]{32,}\b/g, "[redacted opaque value]")
    .replace(/\bsynthetic(?:-[A-Za-z0-9_-]+)+\b/gi, "[synthetic fixture]")
    .replace(/[A-Za-z0-9._%+-]+@example\.invalid/gi, "[synthetic email]");
}

function runNode(args: string[], environment: NodeJS.ProcessEnv) {
  return spawnSync(process.execPath, args, {
    cwd: process.cwd(),
    encoding: "utf8",
    env: environment,
    maxBuffer: 5 * 1024 * 1024,
    windowsHide: true,
  });
}

async function main(): Promise<void> {
  loadEnv({ path: ".env.test.local" });

  const target = await verifyAuthTestTarget({
    requireEmpty: true,
    allowCleanMigratedSchema: true,
  });
  const testEnvironment: NodeJS.ProcessEnv = {
    ...process.env,
    AUTH_TEST_DATABASE_URL: target.connectionString,
  };
  delete testEnvironment.DATABASE_URL;
  const migrationEnvironment = {
    ...testEnvironment,
    DATABASE_URL: target.connectionString,
  };
  const prismaCli = resolve("node_modules", "prisma", "build", "index.js");
  // CI only: replay the exact historical prefix in a temporary migration directory.
  // The verified disposable target is the only database used. Never edit checked-in migrations.
  const historicalUpgrade = process.env.GITHUB_ACTIONS === "true" &&
    process.env.GITHUB_REPOSITORY === "vibtoolshq/ReadBox";
  const db = historicalUpgrade ? new PrismaClient({
    adapter: new PrismaPg({ connectionString: target.connectionString }),
  }) : null;
  const fixture = async () => {
    if (!db) return null;
    const temp = await mkdtemp(join(tmpdir(), "readbox-eapi-a01-"));
    try {
      const [state] = await db.$queryRaw<{ledger: string | null}[]>`SELECT to_regclass('public._prisma_migrations')::text AS ledger`;
      assert.equal(state?.ledger, null, "A01 requires fresh guarded CI database");
      const migrations = join(temp, "migrations");
      await mkdir(migrations);
      const dirs = (await readdir(resolve("prisma/migrations"), {withFileTypes:true})).filter(d=>d.isDirectory()).map(d=>d.name).sort();
      assert.equal(dirs.length, 9);
      assert.equal(dirs.at(-1), "20261128000000_email_api_access");
      for (const dir of dirs.slice(0,-1)) await cp(resolve("prisma/migrations",dir),join(migrations,dir),{recursive:true});
      await cp(resolve("prisma/migrations/migration_lock.toml"),join(migrations,"migration_lock.toml"));
      await cp(resolve("prisma/schema.prisma"),join(temp,"schema.prisma"));
      const config = join(temp,"prisma.config.mjs");
      await writeFile(config, "export default {schema: "+JSON.stringify(join(temp,"schema.prisma"))+
        ", migrations:{path:"+JSON.stringify(migrations)+"},datasource:{url:process.env.DATABASE_URL}};\n");
      const prior = runNode([prismaCli,"migrate","deploy","--config",config],migrationEnvironment);
      if (prior.error || prior.status !== 0) throw new Error("Prisma migrations failed during historical prefix replay; details withheld.");
      const before = await db.$queryRaw<{count:bigint}[]>`SELECT count(*) FROM public._prisma_migrations WHERE finished_at IS NOT NULL`;
      assert.equal(before[0]?.count,BigInt(8));
      const [absent] = await db.$queryRaw<{table_name:string|null}[]>`SELECT to_regclass('public.api_access_grants')::text AS table_name`;
      assert.equal(absent?.table_name,null);
      const suffix = randomUUID().slice(0,8);
      const user = await db.user.create({data:{username:"a01-upgrade-"+suffix,passwordHash:"synthetic-only",passwordResetRequired:false}});
      const domain = await db.domain.create({data:{name:"a01-upgrade-"+suffix+".example.test",status:"active",verificationStatus:"verified"}});
      const mailbox = await db.mailbox.create({data:{domainId:domain.id,localPart:"historical",emailAddress:"historical@"+domain.name,maildirRelativePath:domain.name+"/historical/Maildir",totalMessages:BigInt(1),unreadMessages:BigInt(1)}});
      const membership = await db.mailboxMembership.create({data:{userId:user.id,mailboxId:mailbox.id}});
      const message = await db.message.create({data:{mailboxId:mailbox.id,sourceFileKey:"new/upgrade-fixture",sourceSha256:"1".repeat(64),subject:"historical fixture",textBody:"preserve",parsedAt:new Date()}});
      const snapshot = async () => ({
        user:await db.user.findUniqueOrThrow({where:{id:user.id}}),
        domain:await db.domain.findUniqueOrThrow({where:{id:domain.id}}),
        mailbox:await db.mailbox.findUniqueOrThrow({where:{id:mailbox.id}}),
        membership:await db.mailboxMembership.findUniqueOrThrow({where:{id:membership.id}}),
        message:await db.message.findUniqueOrThrow({where:{id:message.id}}),
      });
      return {user,domain,mailbox,snapshot,before:await snapshot()};
    } finally { await rm(temp,{recursive:true,force:true}); }
  };
  const populated = await fixture().catch(async error=>{await db?.$disconnect();throw error;});
  const migration = runNode(
    [prismaCli, "migrate", "deploy"],
    migrationEnvironment,
  );

  if (migration.error || migration.status !== 0) {
    throw new Error(
      "Prisma migrations failed on the verified ephemeral test target; details withheld.",
    );
  }

  const repeatMigration = runNode(
    [prismaCli, "migrate", "deploy"],
    migrationEnvironment,
  );
  if (repeatMigration.error || repeatMigration.status !== 0) {
    throw new Error(
      "Repeat migration check failed on the verified ephemeral test target; details withheld.",
    );
  }

  console.log(
    "Prisma migrations applied and safely repeated on the verified ephemeral test target.",
  );

  if (db && populated) {
    try {
      assert.deepEqual(await populated.snapshot(),populated.before,"Historical populated rows changed during additive migration");
      assert.equal(await db.apiAccessGrant.count(),0);
      assert.equal(await db.apiKey.count(),0);
      assert.equal(await db.apiAccessRequest.count(),0);
      const after = await db.$queryRaw<{count:bigint}[]>`SELECT count(*) FROM public._prisma_migrations WHERE finished_at IS NOT NULL`;
      assert.equal(after[0]?.count,BigInt(9));
      await db.mailbox.delete({where:{id:populated.mailbox.id}});
      await db.domain.delete({where:{id:populated.domain.id}});
      await db.user.delete({where:{id:populated.user.id}});
      console.log("EMAIL_API_A01_POPULATED_UPGRADE_PASS");
    } finally { await db.$disconnect(); }
  }
  const integrationTests = runNode(
    [
      "--conditions=react-server",
      "--import",
      "tsx",
      "--test",
      "--test-concurrency=1",
      "tests/auth/database-flow.test.ts",
      "tests/email-api/postgres.test.ts",
    ],
    testEnvironment,
  );

  if (integrationTests.error || integrationTests.status !== 0) {
    const output = redactIntegrationOutput(
      `${integrationTests.stdout ?? ""}\n${integrationTests.stderr ?? ""}`,
    );
    const summary = safeTestSummary(output);
    if (summary.length > 0) {
      for (const line of summary) console.error(line);
    }
    for (const line of output.split(/\r?\n/).filter(Boolean).slice(-30)) {
      console.error(line);
    }
    throw new Error(
      `PostgreSQL integration tests failed (exit ${integrationTests.status ?? "unknown"}); assertion details withheld.`,
    );
  }

  const output = integrationTests.stdout?.trim();
  if (output) console.log(output);
}

void main().catch((error: unknown) => {
  const message =
    error instanceof Error &&
    error.message.startsWith("PostgreSQL integration target rejected:")
      ? error.message
      : error instanceof Error &&
          error.message.startsWith("Prisma migrations failed")
        ? error.message
        : error instanceof Error &&
            error.message.startsWith("PostgreSQL integration tests failed")
          ? error.message
          : "PostgreSQL integration verification failed; details withheld.";
  console.error(message);
  process.exitCode = 1;
});
