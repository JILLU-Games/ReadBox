# 002 — Two-phase exact implementation roadmap

PROPOSED, NOT AUTHORIZED. All write paths below are exact; new paths do not exist at audit input unless marked existing. No wildcard authority. Before Phase-01 reverify planning commit/tree and published refs, ensure no drift; Phase-02 baseline = accepted Phase-01 candidate + notes closure, independently verified. Existing unresolved R06 publication is not silently included in feature scope.

## Phase-01 EMAIL-API-01 — secure backend + REST (A01–A08, A10 backend)
1. Freeze input; read local Next.js guides before writing in actual implementation workspace. Add only one additive migration after 20261120; date-stamped path is planned, must be unchanged unless approved correction.
2. Add user-bound grant, request, key, allowed-domain, per-day usage/reservation, idempotency, rate bucket state in same PostgreSQL. No automatic grant or key to existing users. Strict FK/index/unique/check constraints; no old migration edits.
3. Strict user/policy resolver; per-key scopes and current grant/account/domain checks; random hashed keys, safe lifecycle and transactional audited admin service. Default deny, no demo/implicit admin. Backend only; no public key-issuance HTTP endpoint. Fixtures may create grants/keys only in disposable tests.
4. Shared mailbox self-create coordination, API per-user UTC daily atomic reservation and durable operation idempotency with existing mailbox service transaction hook, preserving original UI behavior. GET domain/mailbox/messages/detail/usage + POST mailbox. Read-only message detail; explicit DTO, bounded pagination, no raw paths.
5. One focused read-only disposable CI on exact branch implementation/readbox-email-api-01; static scope + schema + focused tests + existing selected regressions + real guarded PG16 migration and concurrency + typecheck/lint/build + production npm audit. No broad dependency change. Exact patch audit and notes closure after PASS.

### Exact source/test/workflow write paths (23)
- `prisma/schema.prisma`
- `prisma/migrations/20261128000000_email_api_access/migration.sql`
- `src/core/accounts/user-control-policy.ts`
- `src/core/messages/service.ts`
- `src/core/mailboxes/service.ts`
- `src/core/audit/record.ts`
- `src/core/email-api/contracts.ts`
- `src/core/email-api/access.ts`
- `src/core/email-api/usage.ts`
- `src/core/email-api/service.ts`
- `src/core/email-api/http.ts`
- `src/app/api/v1/domains/route.ts`
- `src/app/api/v1/mailboxes/route.ts`
- `src/app/api/v1/mailboxes/[mailboxUuid]/messages/route.ts`
- `src/app/api/v1/mailboxes/[mailboxUuid]/messages/[messageUuid]/route.ts`
- `src/app/api/v1/usage/route.ts`
- `tests/email-api/access.test.ts`
- `tests/email-api/service.test.ts`
- `tests/email-api/routes.test.ts`
- `tests/email-api/postgres.test.ts`
- `tests/admin/phase6-settings-update-health.test.ts`
- `scripts/testing/postgres-integration.ts`
- `.github/workflows/email-api-ci.yml`

Existing sections only: schema User/Domain inverse relations and appended API models; user-control-policy.ts 521–564,685–723 optional strict loaders (default UI behavior unchanged); messages/service.ts 48–58,289–391,748–938,1056–1432 (API-only strict options, self-create shared lock, query constraints and read-only projection; no other method changes); mailboxes/service.ts 325–341,541–615,616–660 (optional transaction callback/required owner and narrowly distinguish proven rollback vs uncertain outcomes); audit/record.ts 14–34 add api_key/apikey redaction only; readiness test 493–507 append one migration fixture; postgres-integration.ts 115–124 add test to guarded existing harness only. New modules/routes/tests/workflow are planned, not verified implementations. Existing R06/schema test unchanged. All previous eight migrations unchanged.

## Phase-02 EMAIL-API-02 — management, documentation and feature release acceptance (A05 UI, A09)
1. Verify Phase-01 acceptance and exact scope; user session page /users/api with access request (daily cap + domain count/selection), status, key create/rotate/revoke one-time display, usage and higher-limit request. Admin page /vcon/api with pending requests, approve/deny, direct grant, edit limits and domain UUID selection, revoke/suspend and safe usage/audit. Existing session guards and server-side ownership; no admin raw key retrieval, no client-supplied authority.
2. Add navigation items only; preserve all existing links/layout/responsive behavior. Publish versioned REST docs with curl/Node/Python examples and UTC/rate/idempotency/error semantics, no live credentials.
3. Narrow API-specific backup/restore compatibility: verify old and new encrypted archives with disposable fixture, invalidate restored grants/keys before serving on successful intentional restore, preserve exact pre-restore API state on proven rollback. No blanket deletion of other data, no backup format change. If the old schema or rollback safety cannot be proven with allowed sections, stop BLOCKED and propose smallest exception, not a broad restore redesign. See 008. Existing backup/restore production authority unchanged.
4. One focused disposable CI on implementation/readbox-email-api-02; management authorization, user/admin/UI, external HTTP-client contract, existing Phase-01 regression, recovery and old-archive compatibility; real disposable DB, same security/build gates. Complete feature can be accepted only after both CI and exact audit, same-object three-ref closure. Production GO remains separately prohibited.

### Exact source/test/docs/workflow write paths (15)
- `src/app/(workspace)/users/api/page.tsx`
- `src/app/(workspace)/users/api/actions.ts`
- `src/app/(workspace)/vcon/api/page.tsx`
- `src/app/(workspace)/vcon/api/actions.ts`
- `src/components/users/email-api-console.tsx`
- `src/components/vcon/email-api-management-console.tsx`
- `src/components/layout/app-shell.tsx`
- `docs/USER-EMAIL-API.md`
- `deployment/operations/compose_recovery.py`
- `deployment/operations/tests/r05-rehearsal.sh`
- `tests/email-api/management.test.ts`
- `tests/ui/email-api-user.test.tsx`
- `tests/ui/email-api-admin.test.tsx`
- `tests/email-api/restore-contract.test.mjs`
- `.github/workflows/email-api-ci.yml`

Existing sections only: app-shell.tsx 66–119 add /users/api and /vcon/api (no other layout/style edits); compose_recovery.py 131–142 and 307–336 targeted API table compatibility/invalidation before restart, and 152–164 only if necessary to prevent unsafe API reactivation after unproven rollback; existing R05 rehearsal add API fixture/cases without dropping original asserts; email-api-ci.yml add phase02 branch/stages if needed. New UI/actions/docs/tests only. No schema or dependencies changed in phase02; if Phase01 defect outside phase02 list, stop and seek explicit blocker-only approval.

### Both phases — exact notes-only closure paths (8)
- `notes/003-PHASE-PROGRESS-AND-CHANGE-LOG.md`
- `notes/004-ERROR-HANDLING-INVENTORY.md`
- `notes/005-ACTUAL-IMPLEMENTATION-TRACKER.md`
- `notes/006-VERIFICATION-AND-RELEASE-GATES.md`
- `notes/email-api/003-PHASE-PROGRESS-AND-CHANGE-LOG.md`
- `notes/email-api/004-ERROR-HANDLING-INVENTORY.md`
- `notes/email-api/005-ACTUAL-IMPLEMENTATION-TRACKER.md`
- `notes/email-api/006-VERIFICATION-AND-ACCEPTANCE-GATES.md`

Root notes append phase-scoped evidence only; original 32 findings/17 release gates remain unchanged. Feature 000/001/002/007/008 frozen after planning; amendments require separate approval. Do not modify other files. CI workflow branches restricted to exact candidate branches, paths excluding notes-only closures, contents:read, persist-credentials:false, no secrets/deploy/releases, one bounded run per phase. Existing main workflow may trigger automatically after authorized main publication, never manually rerun just for notes. Compare tested vs closure tree: only approved notes differences. No live migration, data, backup/restore, VPS/DNS/secret operation or tag/release. Do not start implementation until user explicitly approves.
