# 001 — Scoped source forensic report

Original [EAPI-A01–A05 report](../001-USER-EMAIL-API-SOURCE-AUDIT.md) preserved verbatim. All references in this supplement are pinned to a669a43c500e9cc44175d7d6623c2fe403dc6118; actual source equals 95831b8eede7a33b5d22e1686403b6d91c82cac2. Findings are observed code or missing capabilities. Risks require disposable reproduction; no claim of live exploit or production bug.

| ID | Observation / gap | Owner |
|---|---|---|
| A01 | Session-based auth; no versioned user API or grant/key/request/usage schema | 01 |
| A02 | Active verified domain and existing user-domain policy already available; API-specific allowlist absent | 01 |
| A03 | Current non-deleted mailbox cap, not daily successful creations; per-address lock | 01 |
| A04 | Membership and retention existing; UI detail read mutates isRead | 01 |
| A05 | Existing signup approval and general policy, not API management | 01 backend / 02 UI |
| A06 | Policy lookup fallback may return default/demo capability on failed DB lookup; inappropriate for external API | 01 |
| A07 | User quota count before address lock; shared UI/API self-create coordination required; durable per-user reservation absent | 01 |
| A08 | Health dynamically expects every migration, readiness fixture explicitly lists 8 | 01 |
| A09 | Full DB backup/restore includes DB state; older snapshots can restore previously revoked credentials, pre-API dumps may conflict with new FK dependencies | 02 |
| A10 | Existing audit redaction does not list literal api_key/apikey, audit persistence returns null on failure | 01 |

## Exact code evidence
### A01 authentication
[src/auth.ts:43–119](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/auth.ts#L43-L119) NextAuth credential/session configuration; [src/core/auth/current-user.ts:26–95](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/auth/current-user.ts#L26-L95):

```ts
const session = await auth();
const sessionUserId = session?.user?.id;
// ... separate admin/user lookup ...
if (!user?.isActive || user.passwordResetRequired) return null;
```

[src/core/auth/credentials.ts:219–278](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/auth/credentials.ts#L219-L278) regular-user verification logic; API must explicitly select verificationStatus from User, reject missing/unknown (no fallback), admin profile, inactive/reset-required. [src/core/auth/opaque-token.ts:1–13](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/auth/opaque-token.ts#L1-L13):

```ts
export function createOpaqueToken(): string {
  return randomBytes(32).toString("base64url");
}
export function hashOpaqueToken(token: string): string {
  return createHash("sha256").update(token, "utf8").digest("hex");
}
```

Reusable primitive, not existing API key. [prisma/schema.prisma:9–38](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/prisma/schema.prisma#L9-L38), [prisma/schema.prisma:104–144](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/prisma/schema.prisma#L104-L144) and complete schema/route inventory inspected; no dedicated Email API model or /api/v1 routes.

### A02/A03/A07 domain and quota
[src/core/messages/service.ts:748–854](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/messages/service.ts#L748-L854) listUserMailboxes selects verified active domains. [src/core/accounts/user-control-policy.ts:399–450](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/accounts/user-control-policy.ts#L399-L450):

```ts
if (effectivePolicy.allowedDomainUuids.length === 0) {
  return true;
}
return effectivePolicy.allowedDomainUuids.includes(domainUuid);
// in canUserCreateMoreMailboxes:
if (effectivePolicy.maxMailboxes > 0 &&
    currentMailboxCount >= effectivePolicy.maxMailboxes) { /* quota_reached */ }
```

[src/core/messages/service.ts:856–938](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/messages/service.ts#L856-L938):

```ts
prisma.mailbox.count({ where: buildAccessibleMailboxWhere(actor) })
// ... cap and allowed domain checks before provisionMailbox ...
assignedUserIds: actor.isAdministrator ? [] : [actor.userId.toString()],
allowReserved: false,
```

[src/core/mailboxes/service.ts:367–439](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/mailboxes/service.ts#L367-L439) domain validation; [src/core/mailboxes/service.ts:441–501](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/mailboxes/service.ts#L441-L501) lock keyed by localPart or domain-localPart, duplicate check. [src/core/mailboxes/service.ts:503–660](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/mailboxes/service.ts#L503-L660) filesystem, mailserver write, app membership transaction, compensating rollback. [src/core/mailboxes/provisioning.ts:85–159](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/mailboxes/provisioning.ts#L85-L159) bounded proper-lockfile implementation. [docker-compose.yml:90–119](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/docker-compose.yml#L90-L119) and [docker-compose.yml:168–180](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/docker-compose.yml#L168-L180) web and worker share readbox_locks volume. API daily cap needs DB atomic reservation; shared self-create requires user-level lock with a separate namespace and fixed lock order. Existing admin assignment path is not a user self-create quota path; no claim of global absolute cap across admin assignment or multi-host deployment. Prove supported single-host behavior.

### A04 read semantics
[src/core/messages/service.ts:289–335](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/messages/service.ts#L289-L335):

```ts
memberships: { some: { userId: actor.userId } },
// regular mailbox/message access also requires deletedAt: null
```

[src/core/messages/service.ts:442–498](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/messages/service.ts#L442-L498) retention cutoff/filter; [src/core/messages/service.ts:1056–1248](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/messages/service.ts#L1056-L1248) message list with bounded pagination; [src/core/messages/service.ts:1254–1432](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/messages/service.ts#L1254-L1432) detail membership, mailboxId, retention, selected content. [src/core/messages/service.ts:1353–1373](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/messages/service.ts#L1353-L1373):

```ts
if (!message.isRead) {
  await prisma.message.update({ where: { id: message.id }, data: { isRead: true } });
  const counters = await recalculateMailboxCounters(prisma, mailbox.id);
  // message_auto_read audit follows
}
```

[src/core/ingestion/service.ts:391–430](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/ingestion/service.ts#L391-L430) message+attachments indexed in transaction. [src/app/api/messages/html/[messageUuid]/route.ts:19–85](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/app/api/messages/html/%5BmessageUuid%5D/route.ts#L19-L85) session/CSP/no-store; [src/app/api/messages/attachment/[attachmentUuid]/route.ts:27–113](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/app/api/messages/attachment/%5BattachmentUuid%5D/route.ts#L27-L113) session/download confinement. API read uses same membership+retention, domain intersection, explicit read-only DTO; no change to existing session endpoints.

### A05 management
[src/app/(workspace)/vcon/users/control/actions.ts:90–125](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/app/%28workspace%29/vcon/users/control/actions.ts#L90-L125), [src/app/(workspace)/vcon/users/control/actions.ts:143–197](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/app/%28workspace%29/vcon/users/control/actions.ts#L143-L197):

```ts
const admin = await requireAdminUser();
```

Existing signup decision and general policy override, not API approval. [src/components/layout/app-shell.tsx:66–119](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/components/layout/app-shell.tsx#L66-L119) existing navigation; [src/app/(workspace)/users/layout.tsx:17–46](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/app/%28workspace%29/users/layout.tsx#L17-L46) session guard; [src/app/(workspace)/vcon/layout.tsx:1–9](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/app/%28workspace%29/vcon/layout.tsx#L1-L9) admin guard. Add separate pages and actions, no UI replacement.

### A06 fail-closed policy
[src/core/accounts/user-control-policy.ts:521–564](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/accounts/user-control-policy.ts#L521-L564):

```ts
} catch (error) {
  logger.warn("user_control_settings_load_failed", { /* reason */ });
  return DEFAULT_USER_CONTROL_SETTINGS;
}
```

[src/core/accounts/user-control-policy.ts:685–723](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/accounts/user-control-policy.ts#L685-L723):

```ts
} catch {
  const demoPolicy = getDemoUserAccessPolicy(userIdStr);
  return resolveEffectiveUserPolicy(globalSettings, demoPolicy);
}
```

The existing behavior is not changed for UI. API strict loaders propagate failure; successful absent row can use documented real defaults, never a demo override. [src/core/database/client.ts:66–114](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/database/client.ts#L66-L114) dev mock fallback; API rejects no real configured DB and non-production demo/bypass identity. No DB failure injection performed during audit.

### A08 additive migration
[src/core/health/snapshot.ts:78–118](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/health/snapshot.ts#L78-L118) reads all checked-in directories; [tests/admin/phase6-settings-update-health.test.ts:493–507](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/tests/admin/phase6-settings-update-health.test.ts#L493-L507) completedMigrationRows explicitly lists 8. [tests/schema/postgres-schema.test.mjs:90–132](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/tests/schema/postgres-schema.test.mjs#L90-L132) immutable historical prefix accepts later additive migrations. Only add new migration name to readiness fixture, no weaken assertion or edit applied SQL. New tests must verify constraints/migrate twice.

### A09 recovery
[deployment/operations/compose_recovery.py:131–142](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/deployment/operations/compose_recovery.py#L131-L142):

```python
command(compose(args, "exec", "-T", "postgres", "pg_dump",
                "-U", args.db_user, "-d", args.db_name, "-Fc", "--no-owner"), output=path)
// restore uses --clean --if-exists --exit-on-error --single-transaction --no-owner
```

[deployment/operations/compose_recovery.py:152–164](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/deployment/operations/compose_recovery.py#L152-L164) stops and finally restarts previously-running services. [deployment/operations/compose_recovery.py:307–336](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/deployment/operations/compose_recovery.py#L307-L336) verified archive, encrypted rollback and apply/rollback. [deployment/backup-agent/restore.py:94–149](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/deployment/backup-agent/restore.py#L94-L149) delegates fixed R05 command. New credential restoration and old-dump FK/migration compatibility are risks, not reproduced defects. Require intentional restore key invalidation before API serving, legacy snapshot compatibility and exact failed-restore rollback; protect encrypted archives, no live restore.

### A10 audit
[src/core/audit/record.ts:14–34](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/audit/record.ts#L14-L34) substring redaction includes password/secret/token/authorization but not api_key/apikey. [src/core/audit/record.ts:167–190](https://github.com/vibtoolshq/ReadBox/blob/a669a43c500e9cc44175d7d6623c2fe403dc6118/src/core/audit/record.ts#L167-L190) returns null if persistence fails. New API secret never reaches audit/logger; defense-in-depth key redaction; transactional management mutation + safe durable audit, not best-effort alone. Do not rewrite unrelated audit behavior.

Scope outcome: no proven production defect in existing UI was reproduced; 10 feature-scoped observations/gaps (including five original), all new acceptance NOT RUN. No wider production audit.
