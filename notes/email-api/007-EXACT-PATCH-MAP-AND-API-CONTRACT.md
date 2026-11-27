# 007 — Exact patch map and proposed API contract

All snippets below labeled PROPOSED are semantic patch sketches, not existing code or executable verified diff. Use actual source anchors in 001. Final implementation must be reviewed/tested at candidate SHA.

## Phase01 new storage / core ownership
prisma/schema.prisma add only inverse relations on User and Domain, append ApiAccessGrant (userId unique, status pending/active/suspended/revoked or absence, dailyCreateLimit, maxApprovedDomains, requestsPerMinute, version), ApiAccessRequest (userId, requested limits/domain UUIDs, status, decision timestamps/actor metadata), ApiKey (public UUID, unique digest, user/grant FK, scopes, created/expires/revoked/lastUsedAt, safe display prefix), ApiDomainGrant (grant/domain unique), ApiUsageDay (user/date unique, reserved and successful nonnegative counters), ApiCreateOperation (user/idempotency unique, payload digest, reservation day, status pending/succeeded/failed/uncertain, nullable result mailbox UUID, timestamps), ApiRateBucket (bounded namespace/key/window, count, expiry). Store no raw API key, raw email body or headers in new tables. Use FK/indexes and CHECK limits/state; old records default no grant. New migration only, no applied edits. Suggested explicit bounds daily 1..10000, domains 1..500 (actual eligible list), per-minute 1..600, max 10 active keys; 0 API limit means no budget (not unlimited). These numeric choices need approval. UTC calendar day based on DB clock, no reset job.

contracts.ts: Zod strict requests/DTO/error codes, scope enum domains:read/mailboxes:read/mailboxes:create/messages:read/usage:read, explicit domain UUID, pagination safe bounded integers (max 100), max JSON 16 KiB, bounded idempotency header, BigInt string serialization. Unknown fields denied.
access.ts: authenticate Bearer only, token format rb_live_<public UUID>.<43-char random base64url secret>; hash full token with existing opaque-token primitive, fixed-length constant-time digest comparison, no plaintext persistence. Recheck real user active, verified, no reset-required/admin profile and fresh grant/key state, scopes, expiry on each request. Separate authenticated session management functions (Phase02 actions only), never accept supplied userId for user's own request. Administrative grant/revoke transaction locks same grant row, revokes old keys permanently, safe explicit approve/deny state transitions and audit. One-time returned key only after commit; rotate creates new and revokes old atomically. In-flight admitted create may finish; new requests after revoke commit denied, no new admission. Never auto-reactivate old keys when regrant.
usage.ts: atomic transaction with grant-row lock and user/day counter conditional update, no check-then-increment race, count successful+reserved against cap. Authenticated request bucket shared per user across keys, bounded cleanup/expiry; invalid-key/IP throttle before expensive lookup, only trusted proxy IP, bounded fallback bucket and no arbitrary unbounded rows. Per-user daily creation counted only on confirmed success, not retries; preserve reservation on uncertain compensation; no blind timeout release. Operation result and quota success committed in same app transaction as mailbox/membership. Replays require active key/current permissions and same normalized payload; mismatched payload 409; pending 409; success returns same mailbox only if still accessible, never recreates after deletion. UTC day boundary fixes admission day; no refund on later deletion.
service.ts: orchestrates strict domain intersection for all list/read/create, API-only read-only DTO, grant validation/rate/quota/admission, call existing createUserSelfMailbox/provisionMailbox. No separate Maildir/SMTP implementation. http.ts: shared response/status, body cap, request ID, auth/validation/error wrapper, private no-store and no permissive CORS.

### Existing blocks and proposed changes
1. user-control-policy.ts:521–564,685–723 add strict option (default false unchanged); no demo on successful missing row in strict mode. PROPOSED:

```ts
if (strict && lookupFailed) throw new ApiPolicyUnavailableError();
// successful absent row: use real configured global/default policy, not demo
// legacy UI call sites keep existing default behavior
```

2. messages/service.ts:337–391,748–854,856–938,1056–1432. Introduce internal API-only strict context, use validated approved domain UUIDs inside SQL where before count/pagination, never spread caller-supplied arbitrary where. Force user_table actor and isAdministrator:false. Reuse same retention checks. Add read-only detail projection without mutating isRead or counters; return sanitized HTML/text only, no file paths. UI default still marks read. PROPOSED:

```ts
const actor = { userId: authenticatedUserId, authSource: "user_table", isAdministrator: false };
// where includes membership + non-deleted + approved domain + retention
// UI detail keeps original auto-read; API read-only projection does not update message
```

3. messages/service.ts:856–938 and mailboxes/service.ts:325–341,541–660. Shared non-admin self-create lock via existing withProvisionLock in separate user-quota subdirectory under configured shared lockRoot; acquire user lock before existing address lock. API admission under user lock, DB transaction reservation first; existing cap/domain check stays inside serialized section; no SQL tx held around external IO for daily reservation. Verify lock failures and crash recovery; no global/multi-host claim. Optional server-only provisioning callback within existing app transaction after mailbox+membership; API strict owner check in transaction (no unassigned mailbox), finish operation/counters same tx. Preserve existing successful UI path and original compensating behavior. PROPOSED:

```ts
withProvisionLock(userQuotaRoot, userIdString, async () => {
  // strict policy, current total cap and grant checks; reserve once in DB
  return provisionMailbox(/* existing input/config/actor */, {
    // optional API callback inside existing mailbox+membership transaction:
    // finalizeSuccessfulCreate(tx, operationId, createdMailbox.uuid)
  });
});
```

If crash after external write but before app commit, pending reservation remains; only release after exact no-commit and compensation verified; never infer success from address ownership alone. Expose pending status/admin usage; no destructive recovery endpoint. DB commit ambiguity or failed rollback = fail closed pending + safe audit. Admin repair only with separately approved procedure, no auto-delete.
4. audit/record.ts:14–34 add api_key/apikey redaction; log safe key_id (not raw key), safe request ID and action, no arbitrary request dumps. New management transaction writes sanitized AuditLog atomically; don't depend on existing best-effort return null for security decision. Existing audit handling unchanged.
5. health fixture line 493–507 add migration name; guarded test harness 115–124 add tests/email-api/postgres.test.ts; no change to target guard. One new migration 20261128000000_email_api_access/migration.sql (proposed name).

## REST v1 exact paths and contract
- GET /api/v1/domains — approved active verified domain UUID/name, no zone credentials.
- GET /api/v1/mailboxes?page=1&pageSize=25 — member mailboxes in approved domains, bounded list and total.
- POST /api/v1/mailboxes — JSON {domainUuid,localPart}; required Idempotency-Key header; 201 new, 200 safe replay; server-derived user, no assignedUserIds/allowReserved accepted.
- GET /api/v1/mailboxes/:mailboxUuid/messages?page=1&pageSize=25 — indexed received email summary; newest first with stable tie breaker; polling not SMTP. Pagination can shift during arrivals; clients deduplicate UUIDs. 
- GET /api/v1/mailboxes/:mailboxUuid/messages/:messageUuid — text/sanitized HTML JSON, sender/recipient/subject/time, no raw MIME, no attachment content, no read status mutation; respect retention and membership.
- GET /api/v1/usage — safe daily successful/reserved/remaining and UTC resetAt, approved domains, rate limit summary. No other users.
Authentication: Authorization: Bearer <key> over HTTPS; no query token/cookie fallback. Examples in Phase02 docs; no actual endpoint exists now. 
## Phase02
/users/api and /vcon/api under existing layouts; each action rechecks requireWorkspaceUser/requireAdminUser and real identity/authorization (no demo); use Phase01 access service only. New console components preserve shared UI primitives. Navigation add only. Admin grants domains/limits; user requests and generates keys within approved grant. No admin impersonation or secret retrieval. Restore boundary exact paths and acceptance in 008.
