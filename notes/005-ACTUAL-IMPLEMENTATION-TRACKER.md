# 005 — Actual Feature Implementation and Verified Working Tracker

> **LATEST MANUAL MODE WORKING TRUTH (2026-11-19):** The three automatic domains mailiq.shop, softlo.com, mailvib.com were **operator/chat-recorded as Active/DNS Verified/Gmail inbound PASS**; not independently retested at source 2f1d16b2cd373cd332e79ddae2ef771deaf52928. Existing manual save, DKIM escrow-guarded provision and DNS download are **CODE PRESENT**. Dedicated Manual Mode checkbox is **NOT IMPLEMENTED**; foreign-zone A/AAAA export filter is **NOT IMPLEMENTED**. See [manual-mode/005](manual-mode/005-ACTUAL-WORKING-FEATURE-TRACKER.md). Other independent release gates remain NO-GO.


> **LATEST AUTHORITATIVE RECONCILIATION — 2026-11-19.** **Source freeze (2026-11-19 Asia/Dhaka):** authoritative `vibtoolshq/ReadBox/main` 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f; tree `f82b07b6e0770850edd3431f041d5162848d442a`. Last full disposable Primary R06 CI ran against executable code 4d0b124af57c8d407bf609540b8b8b7a69a479b5: [run #44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742), SUCCESS. Compare 4d0b124af57c8d407bf609540b8b8b7a69a479b5..6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f: **one documentation-only commit changing notes/003–006**, no executable change. At freeze time both dedicated backup refs `backup/dns-final-primary-20261119` matched 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f (2/2); backup repositories' separate `main` branches did not. **This new notes-only commit will advance Primary HEAD beyond the freeze; do not claim backup parity at that new HEAD without a new remote readback.** Historical source snapshots below are preserved and must not be mistaken for current source. Production remains **NO-GO**: 32 original findings, 25 CI-contract verified and 7 OPEN; 17 independently accepted production gates not evidenced. Historical R-01–R-06: 6/6 CI implemented. NEXT-01 and NEXT-02: 2/4 completed; NEXT-03 and NEXT-04: 2/4 pending. Detailed, immutable code excerpts and line links: [017](017-CURRENT-FORENSIC-PATCH-REFERENCES-2026-11-19.md); executable step/closure contract: [018](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md). Earlier dated statements are retained as history, not latest status.


> **CURRENT ACTUAL WORKING STATE — 2026-11-19:** Authoritative Primary `vibtoolshq/ReadBox`, SHA `3dfac11f46165c262c3dc5ddb7e82563a56f9a7f`. Historic 6/6 R-phase implementation source scopes are verified by CI. **One 2026-11-18 VPS inbound-message observation exists** in [016](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md), but full independent live acceptance has not been signed off. The new feature-by-feature **CODE / CI / OPERATOR-OBSERVED / LIVE ACCEPTED** matrix at this file's end supersedes overly broad historical “no live tests ever” wording without changing old records.


**Frozen baseline:** `e28886e5e0f7a155cd64e23bc8ee8f6668d6699c`. **Implementation phases:** 6/6 CI IMPLEMENTATION VERIFIED; no remaining implementation phase. R-06 live staging/production acceptance NOT RUN, 7 original findings OPEN. **Release:** NO-GO.

## Terminology — critical distinction

- **CODE PRESENT**: exact implementation/source or configuration file exists; may have unit tests but not necessarily live.
- **CI VERIFIED**: inspected GitHub job demonstrated the stated subset at a specific tested SHA.
- **LIVE VERIFIED**: worked on a real configured staging/production VPS with mailserver and observed outcomes (**none granted** at baseline).
- **NOT DEPLOYED**: code template may exist but the published runtime Compose stack does not provision the service.
- **PLANNED**: not implemented. Never mark a proposed update as a current working feature.

## A. Currently present application code and evidence

| Feature ID | Feature / functionality actually in source | Exact path(s) | Verified level | Live VPS |
|---|---|---|---|---|
| F-01 | Next.js app routes, landing, user inbox and admin console | `src/app/page.tsx`, `src/app/(workspace)/users/**`, `src/app/(workspace)/vcon/**` | CODE PRESENT; build & 70 UI tests CI VERIFIED | UNVERIFIED |
| F-02 | Auth, route authorization, local account/reset/operator CLI | `src/auth.ts`, `src/core/auth/**`, `scripts/auth/operator.ts` | R-04 initial admin/CLI guard CI VERIFIED; existing login/auth policy unchanged | LIVE VPS UNVERIFIED |
| F-03 | PostgreSQL Prisma data client + migrations | `src/core/database/client.ts`, `prisma/schema.prisma`, `prisma/migrations/**` | CODE PRESENT; static Prisma validate CI VERIFIED | LIVE MIGRATION NOT VERIFIED |
| F-04 | Domains and managed mailbox provisioning | `src/core/domains/service.ts`, `src/core/mailboxes/service.ts` | CODE PRESENT; tests include admin contract | external SQL + Maildir unverified |
| F-05 | Single PostgreSQL mailserver schema + virtual map adapter | `src/core/mailserver/pg-adapter.ts`, `prisma/migrations/20261115000000_mailserver_schema_and_roles/migration.sql` | CODE PRESENT; adapter tests | external Postfix NOT DEPLOYED |
| F-06 | Filesystem path confinement, mailbox locks, Maildir tree | `src/core/mailboxes/paths.ts`, `src/core/mailboxes/provisioning.ts` | CODE PRESENT | vmail/nextjs identity unverified |
| F-07 | Incoming Maildir ingestion, MIME, attachment storage and counters | `src/workers/ingestion.ts`, `src/core/ingestion/**`, `scripts/mail/ingest.ts` | CODE PRESENT; unit tests | SMTP-to-inbox UNVERIFIED |
| F-08 | DNS suggestion/verification and DKIM public-key record reading | `src/core/dns/records.ts`, `src/core/dns/resolver.ts`, `src/core/dns/opendkim.ts` | CODE PRESENT | DNS publication and signer NOT DEPLOYED |
| F-09 | Admin operations/audit/retention/settings and user workspace | `src/core/operations/service.ts`, `src/core/audit/**`, `src/core/settings/**` | CODE PRESENT; subset CI tested | UNVERIFIED |
| F-10 | Health/readiness JSON endpoints and worker heartbeat logic | `src/core/health/snapshot.ts`, `src/app/health/live/route.ts`, `src/app/health/ready/route.ts` | R-04 production heartbeat/DB/storage negative cases CI VERIFIED | SMTP/LMTP readiness still unverified |
| F-11 | Multi-stage production app Dockerfile and Compose definition | `Dockerfile`, `docker-compose.yml`, `entrypoint.sh` | CONFIG PRESENT; npm build passed, not image boot | UNVERIFIED |
| F-12 | Compose recovery and host update/backup/restore scripts | `deployment/operations/**`, `scripts/ops/**`, `scripts/updater/**`, `deployment/templates/systemd/**` | R-05 disposable PostgreSQL+named-volume encrypted restore/rollback CI VERIFIED; host scripts syntax/static only | REAL VPS/HOST UNVERIFIED |
| F-13 | Independent Postfix/Dovecot/LMTP mailserver binaries | `docker-compose.yml` now has opt-in Postfix+Dovecot `mailserver` profile | CI DOCKER VERIFIED; NOT VPS DEPLOYED | NO |
| F-14 | SMTP submission/IMAP email-client services | `src/core/mailserver/pg-adapter.ts:274–275` disables password login; Dovecot template LMTP-only | NOT IN CURRENT PRODUCT PROOF | NO |

## B. Existing inspected CI run

**Source GitHub Actions:** https://github.com/JILLU-Games/ReadBox/actions/runs/44080430558

- `npm ci`: PASS (after fixed lockfile).
- `npm run db:validate`: PASS.
- `npm run lint` and `npm run typecheck`: PASS.
- `npm run test:unit`: 167 PASS, 0 failed.
- `npm run test:ui`: 70 PASS, 0 failed.
- `npm run build`: PASS.
- **Not established by this run:** production Docker image startup; `npm run test:postgres` with live disposable DB; real mail acceptance, Postfix/Dovecot, DNS/TLS, external reachability, reboot/restore; zero current dependency security advisories.

## C. Features or contract outcomes not proven before release

| Phase | Exact expected improvement (NOT YET WORKING-PROVEN) | State | Proof URL/commit when completed |
|---|---|---|---|
| R-01 | Production vs development Compose, secrets, reproducible Docker/dependency image, correct README | CI VERIFIED | https://github.com/JILLU-Games/ReadBox/actions/runs/44093204590 |
| R-02 | Working Postfix lookup/login role, schema parity, cross-UID Maildir permissions | VERIFIED CLOSED (CI; authorized health exception) | https://github.com/JILLU-Games/ReadBox/actions/runs/44102834169 |
| R-03 | Operating SMTP→LMTP inbound mail flow, correct DNS/TLS/mailserver integration | CI VERIFIED in disposable Docker; public SMTP/DNS/TLS unverified | https://github.com/JILLU-Games/ReadBox/actions/runs/44107205810 |
| R-04 | First-admin startup, trustworthy worker heartbeat, fail-closed readiness | CI VERIFIED CLOSED | https://github.com/JILLU-Games/ReadBox/actions/runs/44112634511 |
| R-05 | Encrypted Compose volume and PostgreSQL backup→restore→rollback; host updater boundary | CI IMPLEMENTATION VERIFIED, 2 findings OPEN | https://github.com/JILLU-Games/ReadBox/actions/runs/44121121316 |
| R-06 | Read-only final consolidated CI and 17-gate human approval; actual public inbound/inbox and disaster recovery staging | CI IMPLEMENTATION VERIFIED; 3 owned live findings OPEN | https://github.com/JILLU-Games/ReadBox/actions/runs/44127481624 |

## Per-phase actual-working append record (only after real verification)

```text
Phase:
Finding IDs:
What code was changed (exact paths):
What actually worked in CI (tested SHA/run URL):
What actually worked on VPS (timestamp/domain anonymized/log proof):
Negative cases and user-visible features that remained unchanged:
Remaining unverified / future improvements:
Source and mirrored SHA:
```

**No future features are marked complete.** The tracker must not be updated from code review alone to claim live production functionality.

## R-01 code-level working features (CI verified, NOT live VPS)

- Docker build uses immutable Node digest and one package-lock resolution. `prisma`, `tsx`, `dotenv` are available in runtime. App CI: https://github.com/JILLU-Games/ReadBox/actions/runs/44092311120.
- Default Compose defines `postgres`, `web`, `worker`; opt-in `compose.dev.yaml` preserves the development database setup.
- Docker entrypoint safely encodes arbitrary DB password symbols and fails on short DB/auth credentials. Docker and production npm audit CI: https://github.com/JILLU-Games/ReadBox/actions/runs/44093204590.
- Actual production VPS Postfix/Dovecot, mail receipt, real PostgreSQL migrations and disaster recovery: **NOT VERIFIED**. Existing UI, routes, auth behavior and messages unchanged.

## R-02 actual working delta (isolated CI only)

- **PostgreSQL 16:** seven Prisma migrations applied to disposable DB, and repeat `migrate deploy` succeeded without changes. New migration `prisma/migrations/20261117010000_postfix_login_identity/migration.sql` creates the restricted `readbox_postfix` LOGIN principal, inheriting the original `postfix_lookup` read-only group.
- **Virtual lookups:** enabled domain/mailbox/alias SQL views returned the expected values; disabled domain, unknown mailbox and unauthorized table writes/password-hash/user SELECT were rejected. Tests used the real PostgreSQL server in CI, not a mock.
- **Maildir:** `docker-compose.yml` pins web/worker runtime UID/GID 1001; Dovecot template now accepts matching numeric values; `src/core/mailboxes/provisioning.ts` refuses unexpected directory owners without chowning existing data.
- **Migration parity:** `src/core/mailserver/pg-adapter.ts` exposes a checked manifest verifier; unit tests cover successful, missing and unfinished migrations. The application `/health/ready` is **NOT** connected to this checker, so `RB-P2-04` remains OPEN and R-02 phase closure is BLOCKED under Scope Lock.
- **Proof:** https://github.com/JILLU-Games/ReadBox/actions/runs/44099280332. Code SHA: `e1efdbd0b0380a94152947f7be47eb17c5c8d70c`.
- **Not verified:** real Postfix/Dovecot installed or running, external mail delivery, DB provisioning one-shot profile invocation in a deployed stack, public DNS/TLS, VPS mounts and backups. No change to app UI/routes/auth/features.

## R-02 final verified working delta (2026-11-17)

- `getReadinessSnapshot()` now uses `verifyMailserverMigrationParity()` from the existing R-02 PG adapter, enumerating expected checked-in migrations at runtime with a mandatory seven-migration baseline. `checks.migrations.ok` is `false` for missing/unfinished history and query errors; `/health/ready` continues returning HTTP 503 on `not_ready` without editing its route.
- Positive and negative health tests and Next production build pass: https://github.com/JILLU-Games/ReadBox/actions/runs/44102834169; original disposable PostgreSQL/role/UID contract proof preserved in 009.
- This **does not install Postfix/Dovecot**; real mailbox reception and public VPS health remain unverified. Other features, UI/auth, routes, historical migrations and existing mailbox data unchanged.
- R-02 completed CI-wise; R-03, R-04, R-05, R-06 not started.

## R-03 actual working contract (CI only, not production VPS)

- Production Compose now **optionally** starts `postfix` and `dovecot` through `--profile mailserver`; default web, worker and PostgreSQL remain as before. The Postfix queue is persistently volume-backed, Dovecot writes to the existing Maildir volume as numeric UID/GID 1001. Postfix SQL queries use the same PostgreSQL role from R-02.
- Verified real disposable-runner behavior: SMTP STARTTLS, valid `support@r03.example.test` delivery to Maildir, unknown mailbox RCPT reject, nonlocal relay reject, missing TLS refusal, Postfix and Dovecot config lint. Evidence https://github.com/JILLU-Games/ReadBox/actions/runs/44107205810; code commit `d0f3272ea298de012da83c6f01b588fa0513d1da`.
- `deployment/mailserver/README.md` documents private certificate handoff and DNS/MX/PTR as manual provider/VPS responsibilities. No DKIM signing daemon is included (inbound-only); previews remain advisory.
- NOT LIVE VERIFIED: public TCP/25, MX/PTR, production cert/renewal, sender reputation, automatic DNS provisioning, IMAP/SMTP submission/outbound, actual user inbox on VPS, backup/restore. **Existing UI/auth/routes/business source unchanged.**

## R-04 actual working implementation delta (2026-11-17)

- **New code-level flow:** `bootstrapInitialAdminAccount` creates one real `admin_accounts` admin with a random unusable password, `passwordResetRequired=true`, hashed expiring `admin_reset_tokens`; concurrent bootstrap guarded by transaction advisory lock. Existing legacy user bootstrap implementation remains unchanged for compatibility, but the operator's `bootstrap` action uses the correct admin-table flow.
- **Explicit production operator path:** `scripts/auth/operator.ts --bootstrap-production` requires private-container interactive operation and never auto-runs on normal app startup. Clean disposable PostgreSQL once+duplicate+inspector parity verified at https://github.com/JILLU-Games/ReadBox/actions/runs/44112634511; interactive VPS terminal session not tested.
- **Application readiness:** production always requires a fresh, healthy ingestion heartbeat; DB, migrations and writable/readable storage must pass; stale/future/degraded/unavailable states fail closed. Existing `/health/live` remains process liveness, worker health additionally queries `/health/ready`. No new public route, no login policy change.
- **Transport honesty:** `scope: application` and `mailTransport: not_checked` indicate SMTP/LMTP receipt is not verified by a 200 application readiness. Existing R-03 public DNS/TLS/VPS uncertainties remain.
- **Evidence:** https://github.com/JILLU-Games/ReadBox/actions/runs/44112634511; SHA `88e57e2e81dc07a8f91b07f448df85e51d58e429`. No production/mailbox data modified, no live VPS tested. Next R-05/R-06 still OPEN.

## R-05 actual working recovery contract (CI only)

- **Published code:** `a55ec82bb2f58804e910427c66ff6352cd5c14c6`. **Full focused CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44121121316. The new `deployment/operations/compose_recovery.py` tool stopped **active** writer containers, dumped the real disposable PostgreSQL 16 database (public + mailserver schemas), captured the web Maildir/attachments/media volume mounts and a Postfix queue volume, and wrote an `age` public-key encrypted 0600 archive with SHA-256 manifest. Configuration files and plaintext credentials were deliberately excluded.
- Verified in same disposable Compose CI: the restore returned pre-mutation SQL rows, Maildir/attachment/media/queue bytes, numeric UID/GID 1001 and a named-volume POSIX ACL. A deliberate failure **after database apply** forced encrypted pre-restore rollback, which recovered the modified pre-state. Tampered ciphertext was rejected before service changes. Previously-running containers restarted; this is a downtime maintenance process, **not online backup**.
- `scripts/ops/backup.sh`, `restore.sh`, host `upgrade.sh` and systemd template paths were corrected for secret exclusion, numeric owner+ACL, explicit downtime and rollback handling. **Only static and syntax CI proof exists for these host/systemd paths, not actual host upgrade or VPS restore.** The privileged updater worker normalizes obsolete release repo alias; in-app Docker self-update stays blocked and requires orchestrator-managed image deploy.
- **Not yet working-proven:** offsite transport/retention, encryption private-key custody/recovery, actual VPS systemd/Compose restore, zero-downtime SMTP, real public MX/LMTP, service recovery after a power failure; original RB-P2-01 legacy Nginx path outside this Scope Lock. UI/auth/routes/schema/mailserver engine unchanged.
- **Phase count 5/6**, verified findings **25/32**, remaining **7**. Full production **NO-GO**.

## R-06 actual working implementation vs external readiness (2026-11-17)

- **Actual source code:** `807ca9f38adb02db2a8b73dc0901fce23ee5e63a` with `.github/workflows/r06-production-readiness.yml` (source-only, contents read, no release/tag), `scripts/testing/r06-release-gate.mjs`, `r06-ephemeral-postgres.sh`, `r06-smtp-rehearsal.sh`, `r06-verify-lint-baseline.mjs` and `tests/integration/r06-release-gate.test.mjs`; dedicated docs on staging, release/GO governance and MIT/AGPL provenance. README/SECURITY carry explicit NO-GO warning.
- **CI actually worked:** https://github.com/JILLU-Games/ReadBox/actions/runs/44127481624: complete existing auth/unit/UI regression and build, production npm audit, disposable tmpfs PostgreSQL 16.14 auth/migration replay (verified target guard), real disposable production Docker web/worker/Postfix/Dovecot build+startup, localhost test STARTTLS→LMTP→Maildir delivery plus SMTP negatives, age encrypted PostgreSQL/Maildir/queue backup→restore with UID 1001/ACL and injected automatic rollback. 32 finding/17 formal gate metadata and strict no-go evidence tests PASS. Exact 11-source-path Scope Lock audit PASS.
- **Limits explicitly OPEN:** no real Internet MX/A/PTR/certificate or public port 25, no live SMTP→LMTP→actual authenticated inbox+attachment success, no real VPS/storage/reboot, no actual offsite retained encrypted restore, no final license distribution review, no user approval to publish. All 7 original findings remain OPEN; `RG-01..RG-17` external staging evidence not provided.
- **Lint debt:** full-tree ESLint has exactly two earlier R-04 unused catch bindings; source excluded narrowly from R-06 lint and checked by separate strict two-error inventory. The full lint gate remains unmet, not presented as clean.
- **Phase implementation:** 6/6 CI complete, **production GO/NO-GO = NO-GO**. No user/app/auth/mailserver data/UX changes. Next step is separate live staging authorization and, if needed, a narrow scope exception—not another default implementation phase.

## DKIM-01 — Feature state and precise test boundary (2026-11-18)

| Capability | Status |
|---|---|
| Isolated no-network RSA-2048 keypair implementation | SOURCE PRESENT; optional Docker profile not live-tested |
| Private key storage separate from Web, public-only record mount | SOURCE PRESENT; Docker Compose/patch audit PASS |
| Existing/new domain admin control, explicit opt-in | UI/source integrated; R06 UI regression PASS |
| Zone-scoped Cloudflare DKIM TXT create/reconcile | SOURCE PRESENT; mocked tests PASS, **real API NOT RUN** |
| Missing token manual TXT / zone export | SOURCE PRESENT; focused Node test PASS |
| Duplicate requests/invalid public/foreign zone/conflict fail closed | Focused mock/negative tests PASS; live gates pending |
| Independent key/public DNS/signing-status UI | SOURCE PRESENT; signer explicitly inactive |
| Default Postfix/Dovecot service topology | Unchanged by `profiles: ["dkim"]`; R06 SMTP/LMTP PASS |
| Private DKIM key encrypted backup/escrow/restore | **NOT IMPLEMENTED**; requires separate approved scope |
| Live VPS deployment, Cloudflare write, real signing or outbound SMTP | **NOT RUN / NOT ENABLED** |

Implementation is DKIM DNS *preparation*, not outbound DKIM signing. Exact CI candidate tree `3f6dc44bc96a0fa595fba0362012e5214a7b53fe`; R06 [#44273197408](https://github.com/JILLU-Games/ReadBox/actions/runs/44273197408) SUCCESS; local DKIM Node six focused cases PASS. The opt-in agent image build and its embedded Python unit tests are **not** part of the default CI run and must be verified in isolated deployment readiness.

## DKIM-02/FIX-01 — Feature delta (2026-11-18)

| Item | State |
|---|---|
| OpenSSL 3.x comma/prime-count RSA-size text compatibility | **IMPLEMENTED** in `deployment/dkim/agent.py` |
| Legacy OpenSSL RSA-size header compatibility | **PRESERVED** |
| RSA-2048 lower bound / malformed key rejection | **PRESERVED; TESTED** |
| Idempotent key creation / never overwrite existing private or public conflict | **UNCHANGED; disposable test PASS** |
| Embedded Python key-agent test suite | **6/6 PASS** in disposable Docker image build |
| Existing application, UI, auth, Prisma, Compose and mailserver | **UNCHANGED** |
| R06 read-only regression at mirror candidate | **SUCCESS**, [#44280725129](https://github.com/JILLU-Games/ReadBox/actions/runs/44280725129) |
| Live key escrow, production DKIM key generation, provider DNS write | **NOT RUN / NOT APPROVED BY FIX-01** |
| New feature source deploy to existing VPS via Admin Panel | **SEPARATE CONTROLLED ROLLOUT PENDING** |

Frozen baseline `69b7f4c91100dd30c83ab56b24c29a4a0a9384b1`; tested implementation tree `c973d0db780939a5049d2366540b81e5f589738d`. Only the two approved Python files changed before documentation closure. DKIM signing/outbound SMTP remain disabled.

## DKIM-02/FIX-02 — Implementation status (2026-11-18)

| Item | State |
|---|---|
| Non-root-readable `/usr/local/bin/dkim-agent.py` at mode `0644` | **IMPLEMENTED** in `deployment/dkim/Dockerfile` |
| Build-time user `1001:1001` Python read/compile smoke test | **IMPLEMENTED; PASS** |
| Existing agent Python regression suite | **6/6 PASS** in single disposable uncached Docker build |
| Existing `agent.py`, tests, Docker Compose and mailserver | **UNCHANGED** |
| Existing UI/auth/Prisma, backup/R2, secrets and volumes | **UNCHANGED** |
| Test output marker | `DKIM02_FIX02_NONROOT_BUILD_PASS` |
| Live VPS deployment of FIX-02 and healthy-agent assertion | **NOT RUN — separate controlled update** |
| Encrypted private-key escrow/recovery and domain DKIM generation/DNS | **NOT RUN — safety gate remains** |

Frozen baseline `ebb2e2bddd0ef26671b283a4f71bc4d35bb32dbd`; code tree `d34e6b539e7ba3aae3a2f03f8046a5f2821dcfcf`. This is a runtime image permission compatibility fix, not outbound signing or DNS publishing.


## DKIM-03 — Implemented versus not-run features (2026-11-18)

| Contract | State |
|---|---|
| Offline DKIM key staging without public TXT before escrow | **IMPLEMENTED / disposable agent tests PASS** |
| Per-domain root-issued SHA/fingerprint-bound immutable R2 receipt gate | **IMPLEMENTED / negative tests PASS** |
| Host-only existing age recipient/identity plus protected R2 credentials reuse | **IMPLEMENTED; no real credentials accessed in CI** |
| Fixed `readbox/dkim-escrow/v1/<domain>/<private SHA256>.age` immutable object | **IMPLEMENTED; mocked R2 verified** |
| Local age decrypt + bounded remote ciphertext readback + public RSA fingerprint | **11/11 disposable escrow tests PASS** |
| Lost upload ACK, interrupted upload, existing object conflict, crash-before-receipt | **PASS in mocked R2 cases** |
| New disposable volume recovery after original key/receipt deletion | **PASS; no production restore path** |
| Existing agent Docker RSA regression and non-root smoke | **8/8 tests + Docker build PASS** |
| Existing R05/BR04 managed backups, UI/auth/Prisma/mailserver/Compose | **UNCHANGED** |
| Real Cloudflare R2 API conditional PUT/GET and independent age-key custody | **NOT RUN; requires separately authorized operator acceptance** |
| VPS DKIM03 source deploy / live key / real DNS / outbound signer | **NOT RUN** |

Exact verified tested code tree: `4cccc52ea7d92bdaf4a06b27fc15a8039aae8036`.
Final notes-only closure commits change documentation, not the tested code or frozen release gate.


## DOMAIN-AUTO-01 — implemented source, not deployed

- Automatic Add Domain default, manual opt-out with DNS-review checkbox, admin-domain repair POST; no unrelated screen/feature edits.
- `src/core/dns/cloudflare-auto.ts` verifies exact active managed Cloudflare zone, preflights and idempotently creates scoped records. Shared mail host outside zone is never modified.
- `src/core/dns/domain-automation.ts` orchestrates existing isolated DKIM agent, narrow host-root HMAC escrow and Cloudflare publishing. Actual private/R2 credentials stay host-only.
- `deployment/backup-agent/agent.py` action `dkim.escrow` strictly limits host subprocess to existing `deployment/dkim/escrow.py escrow <domain>`. Agent client/validation allow only domain payload.
- Immediate DNS routing recheck activates only verified domains; pending propagation remains disabled. Full unattended long-term background reconciliation is **not implemented** in this source phase.
- One focused test workflow and no-secret documentation added. Source-only: live token setup, VPS rollout and live provider acceptance remain pending.

- **Verification/source status:** source commit `f7b5d7a97aa24274c70f74891e2adf39f2b17bad`; dedicated [source CI #44345525274](https://github.com/vibtoolshq/ReadBox/actions/runs/44345525274) SUCCESS (exact 17-path scope, TS, 14 Node + 3 Python tests). Local checkout staged tree matches published source tree. Independent mirror remains at original baseline pending exact non-force Git object transfer; **not phase-closed/synced**.


## DNS-FINAL — primary-only integration candidate

| Item | State |
|---|---|
| DOMAIN-AUTO-01 DNS/escrow baseline in vibtoolshq/main | SOURCE PRESENT before phase |
| DOMAIN-AUTO-02 selector/zone API/create and repair binding | DNS-only content integrated into isolated primary candidate; CI pending |
| CAS-safe domain DNS verification and regression tests | Integrated; CI pending |
| Legacy manual opt-out UI contract | Focused test integrated; CI pending |
| Production provider/DNS/R2/host deployment | NOT RUN |
| Primary main publication / backup exact SHA parity | PENDING scoped CI PASS and safe non-force refs |
| Additional features or MailStack reference changes | OUT OF SCOPE / NO EDIT |


- **DNS-FINAL primary integration CI COMPLETE:** `2eccd8f21cf71261fdc0e0b7ab6199a2a19de4ce`, [primary #44383278082](https://github.com/vibtoolshq/ReadBox/actions/runs/44383278082) success, exact 17-file allowlist, 25/25 Node, 2/2 UI files, Python bridge PASS, TypeScript PASS, production dependency audit 0 vulnerabilities.
- Implemented in isolated Primary branch: domain-specific Cloudflare zone UI/API, active zone validation, persisted binding in existing JSON, guarded add/repair, CAS-safe routing verification. Existing DOMAIN-AUTO-01 encrypted DKIM escrow/DNS preflight unchanged; no new schema or unrelated user feature.
- Main publish and same-SHA backup transfer: pending explicit ref/readback in this phase. External live DNS, R2 escrow and VPS test NOT RUN.

---

## Current Primary actual-working truth matrix — 2026-11-19

**Evidence columns MUST be interpreted separately:** `PRESENT` = compiled/current source; `CI PASS` = disposable verified at specified SHA; `OPERATOR PARTIAL` = specifically recorded screenshots/PuTTY observations; `LIVE ACCEPTED` requires separately corroborated domain/host/recovery proof and human approval. **No entry below is independently signed-off production READY.**

| Capability / current feature | Source implementation (exact paths) | Verified test or limited observation | What is still NOT proven |
|---|---|---|---|
| Web landing, administrator and user inbox | `src/app/page.tsx`, `src/app/(workspace)/vcon/**`, `src/app/(workspace)/users/**` | Historical full UI/build CI; operator [016](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md) saw an authenticated inbox with one message | Repeated multi-user live journeys, failure/reboot, full browser acceptance |
| Auth, roles, initial setup and password reset | `src/auth.ts`, `src/core/auth/**`, `src/core/setup/**`, `src/app/initial-setup/**`, `scripts/auth/operator.ts` | R-04/QIS-01 source/CI contracts and negative access checks | Fresh approved VPS activation, public HTTPS session behavior and recovery |
| Single PostgreSQL / Prisma mailserver role | `prisma/schema.prisma`, `prisma/migrations/**`, `src/core/mailserver/pg-adapter.ts` | Isolated PostgreSQL CI with migrations, SQL/auth negatives | Full current Primary staging migrate/restart and disaster recovery |
| Domains, mailbox provisioning and Maildir isolation | `src/core/domains/service.ts`, `src/core/mailboxes/{service,provisioning,paths}.ts` | Tests and historical R-03 SQL/LMTP + UID/GID CI | Real multi-domain end-to-end with ACL and failure recovery |
| Maildir message ingestion/attachment display | `src/workers/ingestion.ts`, `src/core/ingestion/**`, message/attachment paths | Historic tests and operator one incoming Gmail subject/body/date in inbox in [016](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md) | Independent attachment hash, MIME limits, accepted-but-lost queue and repeated inbound load |
| Opt-in inbound Postfix + Dovecot LMTP | `docker-compose.yml:L194–265`, `deployment/mailserver/**` | Disposable R-03/R06 SMTP -> LMTP -> Maildir; operator VPS-side port 25 STARTTLS and one Gmail delivery | Independent public ingress/MX/PTR/IPv6/TLS trust and reboot/failover |
| DNS suggestion and public routing verification | `src/core/dns/{records,resolver,opendkim}.ts` | DNS resolver mock/contract CI | Actual public authoritative domain routing across all zones |
| **Automatic domain setup (DOMAIN-AUTO-01)** | `src/core/dns/{cloudflare-auto,domain-automation}.ts`, `deployment/backup-agent/agent.py` | Primary DNS [#44384108878](https://github.com/vibtoolshq/ReadBox/actions/runs/44384108878) PASS; idempotent create/repair mock cases | Real Cloudflare API write, registrar delegation, propagation, per-zone production permission |
| **Explicit per-domain Cloudflare Zone selection (DOMAIN-AUTO-02)** | `src/app/api/vcon/domains/cloudflare-zones/route.ts`, `src/components/vcon/domain-form.tsx`, `src/app/(workspace)/vcon/domains/actions.ts` | Exact Primary integration Node 25/25 + zone/domain UI 2 test files [#44383278082](https://github.com/vibtoolshq/ReadBox/actions/runs/44383278082) PASS | Real active token/zone selection under operator Cloudflare account |
| **CAS-safe domain verification metadata** | `src/core/domains/service.ts:L470–541`, `tests/admin/phase3-domains-mailboxes.test.ts` | Deterministic mocked conflict+retry and primary CI PASS | External PostgreSQL race/infrastructure pressure on deployed current source |
| Host-only DKIM generation, receipt-bound age/R2 escrow | `deployment/dkim/{agent.py,escrow.py}`, `src/core/dns/dkim-provision.ts`, `src/core/backup/agent-client.ts` | DKIM-03 mocked R2 recovery/source tests and DNS pipeline CI; public key held until receipt | Real private-key custodial recovery and remote Cloudflare R2 conditional upload/readback |
| Backup admin, R2 and scheduled backup controls | `src/app/(workspace)/vcon/backup/**`, `src/components/vcon/backup-console.tsx`, `deployment/backup-agent/{r2,scheduler,restore}.py` | BR-03/04 source and disposable mock/restore CI; operator [016](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md) saw checksum-verified local encrypted **GPG** archive | Independent live offsite R2 age identity, rotation/deletion safety, staging restore and rollback |
| Application health and worker heartbeat | `src/core/health/snapshot.ts`, `src/app/health/{live,ready}/route.ts` | R-04 negative tests, operator /health/live 200 and five-container snapshot | /health/ready and ingress/LMTP readiness on current staging SHA; production alerts |
| Safe host update and Admin Docker updater | `src/core/updates/service.ts`, `scripts/install/readbox-update.sh`, `scripts/updater/**`, admin system-update UI | AU-01/UI-01 CI and an earlier operator UI `Ready (17/17)` snapshot in backup notes | Actual operator-approved live browser update with encrypted backup, new SHA and successful recovery |
| Host nginx legacy template | `deployment/templates/nginx/app.conf.tpl` | Source present; current legacy vibmail names/log paths **confirmed** | Corrected config lint/host nginx reload under a narrow approved patch |
| Repository R06 consolidated gate | `.github/workflows/r06-production-readiness.yml` | [JILLU complete R06 #44374235430](https://github.com/JILLU-Games/ReadBox/actions/runs/44374235430) PASS at *different* SHA | On Primary main [R06 #44384109011](https://github.com/vibtoolshq/ReadBox/actions/runs/44384109011) is **SKIPPED**; must repair repo check before counting as Primary full CI |
| Backups / Git parity | Primary `main` at frozen source SHA | Primary DNS CI passes at exact main SHA | Both backup dedicated exact-SHA branches missing; write credentials blocked; no backup-main force push allowed |
| Release artifacts / provenance | `LICENSE`, `reference/MailStack/{LICENSE,NOTICE.md}`, `docs/THIRD-PARTY-PROVENANCE.md` | Source inventory, root MIT and separate AGPL historical reference observed | Independent legal/derivative distribution clearance; source and immutable image digest match; manual GO |

### Explicitly **not currently included / not accepted as working**

- ReadBox remains **inbound-only**: no public SMTP submission, outbound relay/send, IMAP or POP3 service guaranteed. Current DKIM DNS preparation is **not** proof that an outbound signing daemon runs.
- **Registrar nameserver delegation**, blanket Cloudflare DNS take-over, destructive DNS repair, automatic certificate issuance/renewal, and arbitrary zone editing are outside approved DOMAIN-AUTO-01/02 features. There is no promised perpetual background DNS reconciliation loop; provisioning/repair performs the guarded recheck.
- Local operator test of **one** Gmail message does not prove all domains, attachment hashes, R2 recovery, production restore or independent RG-01..17 acceptance. Public mail hostname/PTR/IPv6 and TLS trust remain separately gated.
- The original 6/6 source CI implementation result does **not** imply stable production release or 0 open findings. Seven forensic findings remain OPEN.

### Per-update actual-working reporting contract

After NEXT-01..NEXT-04 only, append a dated subsection with: exact Primary code SHA/tree; changed path list; feature behavior observed before and after; one focused CI run URL or approved operator test evidence; sanitized negative cases; persisted data/rollback outcome; **CODE, CI, OPERATOR PARTIAL, INDEPENDENT LIVE** states; changed backup SHA/ref parity; remaining 7 findings and next fixed work package. Do **not** change an original feature state until evidence supports it.

---

## NEXT-01/NEXT-02 feature reality — 2026-11-19

| Feature/condition | Actual status |
|---|---|
| Exact Primary Git backup to both independent repositories | **PASS / NEXT-01 CLOSED** — both dedicated backup branches at `1393c48fdc821756213e9c0ca87dd166ee3f6b75`, existing `main` unchanged |
| R06 job execution on Primary | **RUN CONFIRMED in isolated candidate PR**; first source CI and focused recheck **FAILED** at ESLint, so NOT full-R06 accepted or promoted to main |
| Separate R06 lint/typecheck commands | **CODE PRESENT in candidate**; lint actually ran and failed, typecheck NOT RUN |
| Host Nginx renamed upstream/cache/log paths | **CODE PRESENT in candidate ONLY**; static test source present, CI test NOT RUN, no live Nginx host validation |
| Two existing unrelated lint blockers | **CONFIRMED** `domain-form.tsx:185` and `admin-system-update.test.mjs:94`; exact minimal scope exception pending |
| App UI/auth/Prisma/Compose/mailserver/DNS/DKIM/R2 | **UNMODIFIED** in NEXT-02 candidate |
| Formal production readiness | **NO-GO**; 7 original findings OPEN, 17 individual live gates not accepted |

Candidate code SHA: `3adff246beec44c685d8885875a9d94f41dece4a` ([failed CI #44505932658](https://github.com/vibtoolshq/ReadBox/actions/runs/44505932658)). No source promotion or backup branch update. NEW notes-only candidate closure does not make those unexecuted tests PASS.

---

## NEXT-02 source/CI actual-working truth — 2026-11-19

| Capability | Evidence | Outcome |
|---|---|---|
| React domain-zone loading and Admin Update regex corrections | `7ed2997d110ed30a6ec5dd901eff67bce1904c5f`, isolated source | Applied only in candidate; zone fetch/error and updater semantics unchanged; independently deployed behavior NOT tested |
| Full Primary R06 app regression and TypeScript check | [CI #44507511633](https://github.com/vibtoolshq/ReadBox/actions/runs/44507511633) | **PASS**: lint, typecheck, unit/UI, R06 negative contracts, Nginx static contracts, Next.js build |
| Production dependency advisories | Same CI, `npm audit --omit=dev` | **PASS**, reported 0 vulnerabilities at tested source SHA |
| Ephemeral PostgreSQL | Same CI | **NOT STARTED**; repository guard blocked before Docker/DB tests |
| Loopback SMTP->LMTP, encrypted restore, final NO_GO gate | Same CI | **NOT RUN** (skipped after PostgreSQL gate fail) |
| Candidate code and notes | Isolated draft PR #1 | NOT merged; Primary `main` and both backup SHA refs remain `1393c48...` |
| External staging and production | No authorized operations | Unchanged; seven original findings still OPEN, release NO-GO |

**Next:** exact 2-file guard-only exception to make actual Primary GitHub Actions eligible, with fail-closed protections preserved. No DNS domain or VPS required for this CI fix.

---

## NEXT-02 actual feature/status correction — 2026-11-19 latest evidence

| Verified item | Actual outcome at tested code SHA `4d0b124af57c8d407bf609540b8b8b7a69a479b5` |
|---|---|
| Primary R06 eligibility and literal shell newlines | **PASS**: read-only Primary R06 job ran, lint/typecheck were actual executable statements |
| Initial zone-loading and Admin Update test lint exceptions | **PASS**: scoped source/test changes; lint, TS, UI/test/build all successful in CI |
| R06 host Nginx legacy names and negative static contract | **PASS source/CI only**: matching upstream/cache/log/proxy refs; actual host Nginx not tested |
| Disposable PostgreSQL integration | **PASS**: Primary-specific shell gate, ephemeral target, migrations/auth tests |
| Disposable SMTP/LMTP/Maildir and negative cases | **PASS**: loopback Docker image rehearsal; **not an external production mail acceptance** |
| Isolated encrypted backup/restore, ACL and rollback | **PASS** in disposable CI; offsite custody/live restore **NOT TESTED** |
| NO-GO governance and original security/provenance | **PASS fail-closed CI enforcement**: 7 original findings still OPEN, 17 live-stage gates still unaccepted |
| NEXT-01 dedicated backup branches | **Previous 2/2 PASS at earlier Primary SHA** `1393c48fdc821756213e9c0ca87dd166ee3f6b75`; new source-ref parity must be verified **after** NEXT-02 Primary promotion |

**Canonical verification:** [Primary R06 #44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742) SUCCESS on `4d0b124af57c8d407bf609540b8b8b7a69a479b5`. This section supersedes historical NEXT-02 "BLOCKED" status entries after the new guarded source tests passed. Next operation is non-force Primary/backup ref synchronization, then separately approved NEXT-03 controlled test domain; production NO-GO remains.

---

## Latest actual-working truth — 2026-11-19 source freeze

**Source freeze (2026-11-19 Asia/Dhaka):** authoritative `vibtoolshq/ReadBox/main` 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f; tree `f82b07b6e0770850edd3431f041d5162848d442a`. Last full disposable Primary R06 CI ran against executable code 4d0b124af57c8d407bf609540b8b8b7a69a479b5: [run #44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742), SUCCESS. Compare 4d0b124af57c8d407bf609540b8b8b7a69a479b5..6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f: **one documentation-only commit changing notes/003–006**, no executable change. At freeze time both dedicated backup refs `backup/dns-final-primary-20261119` matched 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f (2/2); backup repositories' separate `main` branches did not. **This new notes-only commit will advance Primary HEAD beyond the freeze; do not claim backup parity at that new HEAD without a new remote readback.** Historical source snapshots below are preserved and must not be mistaken for current source. Production remains **NO-GO**: 32 original findings, 25 CI-contract verified and 7 OPEN; 17 independently accepted production gates not evidenced. Historical R-01–R-06: 6/6 CI implemented. NEXT-01 and NEXT-02: 2/4 completed; NEXT-03 and NEXT-04: 2/4 pending.

- **CODE PRESENT:** admin/user inbox, authenticated routes, PostgreSQL/Prisma, opt-in Postfix/Dovecot/LMTP, Maildir/ingestion, backup/restore agents, Cloudflare per-domain zone selection, idempotent MX/A/SPF/DKIM/DMARC source publishing and DKIM encrypted R2 escrow guard. Exact code paths: [017](017-CURRENT-FORENSIC-PATCH-REFERENCES-2026-11-19.md). **Not** equivalent to a current live production deployment.
- **DISPOSABLE CI PASS:** Primary R06 [#44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742) at 4d0b124af57c8d407bf609540b8b8b7a69a479b5: lint/typecheck/Next build, disposable PostgreSQL, SMTP/LMTP negative tests, encrypted isolated restore/rollback, template checks, final NO-GO enforcement. Later source freeze 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f differs **only by notes/003–006**.
- **OPERATOR-OBSERVED PARTIAL LIVE:** [016](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md) one Gmail to authenticated inbox, STARTTLS and local GPG archive; it does not establish current-SHA deployment, external DNS and offsite restore acceptance.
- **NOT IN PRODUCT:** outbound SMTP submission or active DKIM signing; `src/core/dns/dkim-provision.ts` returns `signing: "inactive"`. Do not label intentional inbound-only boundaries as defective.
- **STILL UNVERIFIED:** Phase-01 real Cloudflare/R2/registrar/TLS/port evidence; Phase-02 independent staging mail+attachment digest/host recovery/offsite retention/restore/legal and all 17 formal gates. Hence no independent production GO. Per-phase actual feature delta must use [018](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md).

---

## Current verified implementation status

### MM-01 actual implementation and CI evidence — 2026-11-19

- **Source implementation:** [`55ea7dbc97ff78e8c537bfecf3975923639a854b`](https://github.com/vibtoolshq/ReadBox/commit/55ea7dbc97ff78e8c537bfecf3975923639a854b); exact Git tree `e0789807d0b6128e3a60593acc25e03a4b5e1de8`, from previous Primary head `4303b66bfb85f8062bc6cca025f3bbe5d6abfab5`. Exactly **five approved executable/test files** changed: `src/components/vcon/domain-form.tsx`, `src/core/dns/records.ts`, `tests/dns/r03-advisory-contract.test.ts`, `tests/ui/domain-zone-selection.test.tsx`, `tests/ui/vcon-phase3.test.tsx`. No other source, backend, secrets, schema, mailserver, R2 objects or DNS provider operations.
- **Existing read-only CI:** [R06 SUCCESS, run 44576640402](https://github.com/vibtoolshq/ReadBox/actions/runs/44576640402), verification PR [#3](https://github.com/vibtoolshq/ReadBox/pull/3), head `ff48998e8dc0d46c35c433d55ed50f689dcab278` with the **identical complete source tree** `e0789807d0b6128e3a60593acc25e03a4b5e1de8`. Verified npm CI source/lint, TypeScript typecheck, UI unit/Vitest regressions, build, dependency audit, disposable PostgreSQL/SMTP/LMTP/restore, immutable R06 gates; 0 CI failures. PR commit only adds an **empty-tree-delta** CI trigger, not application file modifications. No CI workflow file changed.
- **Focused functionality check:** 53 readback assertions PASS against minimally transpiled, *actual committed* `records.ts` export functions and UI source guards; foreign-zone mail-host A/AAAA owner absent, external MX retained for all three recorded domains on IPv4/IPv6, in-zone owner retained, SPF/DMARC/DKIM TXT and DKIM 255-octet segments preserved. This standalone check is **not** an independent live DNS test or the Node r03 test runner. The newly added `tests/dns/r03-advisory-contract.test.ts` cases were committed and typechecked but were **not separately executed** by the R06 workflow; do not mislabel them as a CLI Node test PASS.
- **Diff/security audit:** compare previous head..source commit gave exactly 5/5 allowlisted paths. Independent source blob readback shows `src/core/dns/domain-automation.ts`, `src/app/(workspace)/vcon/domains/actions.ts`, DKIM API route, DNS download panel and R2 agent-client **unchanged**. Private DKIM keys remain escrow-gated. No Prisma migration or new provider API.
- **Mirror closure BLOCKED:** dedicated `backup/dns-final-primary-20261119` refs in `JILLU-Games/ReadBox` and `MdNurnobi-Dev/ReadBox` were read at `6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f`, **not** `55ea7dbc97ff78e8c537bfecf3975923639a854b`. Primary connector can write only Primary; alternate account can write JILLU-Games but **neither connected account has push permission to MdNurnobi-Dev**. These independent repositories also lack the newer Primary commit objects. Therefore **zero of two backup refs have verified exact latest SHA parity**. No attempt to force-push, rewrite backup history, claim parity, or create misleading unequal-SHA mirror commits. Finish exact **non-force fast-forward git object transfer** with authorized backup credentials and reread both refs; until then status is **SOURCE VERIFIED / EXACT MIRROR SYNC BLOCKED**, not fully closed.
- **Live environment:** no VPS, no real-domain DNS write, no live R2 operation, no deployment, no tag/release. The three preexisting domain successes are still **operator/chat-recorded**, not re-run or independently revalidated by this Phase-01. Original production 7 OPEN findings / 17 independent gates are unchanged; release remains **NO-GO**.

---

## 2026-11-20 — NEXT-03 current actual-working classification (authorization preflight)

- **Source snapshot:** `b4265e8fb6d8d32ebf08a12e4857bb6f10e536c9`, tree `120c6b99fbcd2cbd7fe299aeff87893d678b80a6`. Static code inspection only. Managed Cloudflare zone validation, guarded MX/A/SPF/DKIM/DMARC publishing/readback, encrypted R2 DKIM escrow receipt gate, source-origin checks and SMTP loopback-only default are **CODE PRESENT**. This does not establish live Cloudflare, R2 encryption/custody, DNS propagation, trusted certificate or public port 25.
- **Prior source/CI evidence remains historical:** [R06 #44576640402](https://github.com/vibtoolshq/ReadBox/actions/runs/44576640402) SUCCESS on the previously tested Manual Mode source tree; it is not a new NEXT-03 live run. Operator-recorded receipt for `mailiq.shop`, `softlo.com`, `mailvib.com` and the previous Gmail inbound example remain **OPERATOR OBSERVED**, not an independently authorized disposable NEXT-03 test. No existing domain was reused or modified.
- **NEXT-03 status:** **BLOCKED AFTER READ-ONLY PREFLIGHT**. No named disposable domain, Cloudflare zone/record list, staging host, authorized public IP or root-only R2 custodian; therefore no live DNS/DKIM/R2/TLS/provider action and no runtime acceptance results. Source edits **0**, UI/auth/Prisma/production files unchanged.
- **Global truth unchanged:** R-01 through R-06 source/CI 6/6 implemented, Manual Mode MM-01 source and exact two-backup notes sync previously closed, NEXT-01/02 2/4 work packages completed, NEXT-03 and NEXT-04 not completed. Seven original production findings OPEN; 17 formal release gates pending; **PRODUCTION NO-GO**.
- **Next safe work:** same NEXT-03 bounded controlled acceptance only after a separately named disposable environment and live-operation permissions. No speculative bugfix phase.
---

## 2026-11-20 — Current real deployed working features (operator evidence)

| Feature | Live observed status | Limit |
|---|---|---|
| Controlled ReadBox update | Source SHA `9c3d99d4...`; clean VPS worktree; 6/6 Docker healthy; encrypted pre-update backup emitted | PuTTY operator output |
| Manual external-account domain add | `vibmail.my` and `pypal.pl` Active / routing verified | UI screenshots, not an independently audited provider write log |
| Manual DKIM key generation | `vibmail.my`: copyable public TXT; `DKIM key: ready` | Public TXT authoritative verification and external R2 DKIM receipt not independently evidenced |
| Inbox creation and external Gmail receipt | One displayed inbound email each for `vibmail.my`, `pypal.pl` | Basic inbound only; attachments/MIME/digests not re-tested |
| Offsite backup and recovery | Agent automatic R2 schedule ON; three historical remote-verified receipts; encrypted escrow privately recoverable and matching VPS identity | No fresh remote GET or isolated restore of current snapshot |
| Universal production release | Original 7 OPEN items and 17 formal release gates remain independently unsigned | **NO-GO** |

**MM-01 implementation/deployment/live basic inbound: CLOSED for this feature's operator-approved use.** Other NEXT-03/NEXT-04 and R-06 acceptance remains open. Inbound-only product does not perform outbound DKIM signing. No application changes made in this documentation step.

## AU-PARITY-01 — actual feature/status addendum (2026-11-20)

| Capability | Source result | Reality limit |
|---|---|---|
| Primary main + two dedicated backups exact immutable SHA check | CI-VERIFIED, web + host + pinned shell | No production updater invocation performed |
| Invalid/missing/inaccessible/mismatched ref fail-closed | CI-VERIFIED (mocked) | Real GitHub outage/rate limit not deliberately induced |
| Existing web auth, host HMAC/UID, encrypted pre-update snapshot and guarded rollback | SOURCE UNCHANGED + focused static contracts | No live deployment, backup, restore, or update |
| Full ReadBox release | Still R-06 NO-GO | Seven historic OPEN and incomplete RG-01..17 remain |

Only the verified fixed-ref contract was changed. Existing mail/domain/manual-mode/SEO features were not retested by this scoped workflow. Dedicated backup ref sync is an independent required publication gate.

## AU-R2-UPDATE-01 — feature truth (2026-11-20)

| Capability | Current evidence |
|---|---|
| One-command fixed-SHA VPS preflight → managed backup → verified R2 receipt → legacy safe FF → health | Implemented on source branch only; candidate unverified; not on Primary |
| Root HMAC broker backup/verify/R2, locally verified age ciphertext and remote streamed SHA receipt | Existing tested backup agent reused, new helper mocked 1st and 2nd CI; no real host/R2 operation |
| Mandatory opt-in receipt re-attestation before Git mutation | New approved shell patch; final candidate not CI tested |
| App readiness + Prisma migrate status + existing Compose service health and backup agent | Source code only; no live health evidence |
| Scope closure, Primary+dedicated backup refs | Pending; do not sync failing candidate |
| Full ReadBox production release | R-06 NO-GO; production restore not approved |

Minimal test fixture and preflight ordering corrections staged as `3f377dd6836c9726492eaaade451895c9595b9b4`; separate approval required for one final focused CI. Source work is not live acceptance.

## AU-R2-UPDATE-01 — Tested implementation status addendum (2026-11-20)

| Capability | Verified evidence | Remaining |
|---|---|---|
| Guarded single command, fixed 3/3 refs, root path and private preflight | Source audit, disposable CI #44827143074 | Host staging and live permission checks NOT RUN |
| HMAC broker fresh V2, local SHA256, existing managed R2 streamed GET receipt | Mocked positive and error paths, 10/10 combined tests PASS | Live backup/R2 receipt NOT RUN |
| Pre-merge R2 attest, independent encrypted local rollback and non-force update | Source + shell gate negative contracts PASS | Live Compose/migration NOT RUN |
| Post-update app/live/ready, migrate status, Compose and backup-agent | Source code, syntax/type regression PASS | Live health/manual acceptance NOT RUN |
| Full ReadBox release | R-06 NO-GO unchanged | 17 independent gates and separate release approval |

The unverified `3f377dd` note above is superseded by successful final focused CI [#44827143074](https://github.com/vibtoolshq/ReadBox/actions/runs/44827143074). Final source SHA sync is separate and pending.

## AU-R2-BOOTSTRAP-01 — feature truth on BLOCKED source branch (2026-11-20)

| Item | Source status | Verified limit |
|---|---|---|
| Canonical pinned fetch instead of mirror origin/main | CODE PRESENT in implementation branch | Not published to Primary; complete CI not PASS |
| External root-only immutable Git object staging for old checkout | CODE PRESENT | Host/VPS installation and live execution NOT RUN |
| Existing HMAC agent / verified R2 upload / encrypted R05 rollback | SOURCE UNCHANGED | Live offsite backup NOT RUN |
| Disposable old-checkout, fixed refs and stage tamper contracts | 13 of 14 combined tests PASS on CI #44831164135 | One stale R2 fixture FAIL |
| Release and live operational acceptance | NO-GO | All 17 full-production gates remain independent |

Do not call AU-R2-BOOTSTRAP-01 CLOSED until a separately approved recheck is green and final exact 3/3 SHA parity is verified.

## AU-R2-BOOTSTRAP-01 F-TEST-01 — actual source working truth (2026-11-20)

| Item | Verified source/CI status | Operational evidence |
|---|---|---|
| Canonical pinned fetch despite stale mirror `main` | CI VERIFIED at `f6fceeaf...` | Live VPS origin uninspected |
| Root-only immutable, external Git object stage for clean old checkout | CI VERIFIED by disposable old-checkout, ref negative, stage/missing/tamper contracts | No host bootstrap performed |
| Existing managed V2 encrypted backup → R2 receipt → R05 rollback → post-update health | Source contracts retained; combined 14/14 tests PASS | No real R2/backup/migration/health acceptance |
| Approved code/test closure | **SUCCESS** [CI #44832329196](https://github.com/vibtoolshq/ReadBox/actions/runs/44832329196) | Final 3/3 Git SHA parity required separately |
| Formal ReadBox production release | NO-GO | RG-01..RG-17 independent |

Earlier historical BLOCKED snapshot was accurately reported before approval; final verification now supersedes it for source-only CI.

## OPS-CMD-FIX-01 — actual implementation truth (2026-11-20)

| Item | Evidence | Boundary |
|---|---|---|
| Correct published one-command quoting | Source doc narrow patch + mock 5-argument regression | Not executed on VPS |
| EXIT trap cleanup | Local disposable success/failure test PASS, including spaced path | Does not prove host/run permissions |
| Existing updater/agent/R2/DB/mailserver | Exact unchanged runtime paths | Host live backup/R2/health NOT RUN |
| Focused verification | [Actions #44836416395](https://github.com/vibtoolshq/ReadBox/actions/runs/44836416395), 15/15 PASS at `0c38a51ff65d5461fb5020d943863586ed8ffc18` | Final publication and backup SHA readback still required |
| Production release | R-06 NO-GO | RG-01..17 independently pending |

The source operator-document defect is fixed and CI-verified; this is not a claim of production update or live acceptance.

## AU-PRISMA-CLI-01 — actual implementation vs unverified operations (2026-11-21 UTC)
| Check | Evidence | Limit |
|---|---|---|
| Post-update Prisma `migrate status` now gets DB URL | Guarded shell invokes immutable existing `./readbox-start.sh`; mocked argv PASS | Not executed on VPS |
| `SKIP_MIGRATIONS=true` prevents implicit deploy in status call | Existing `entrypoint.sh` branch + focused regression | No production database write/test |
| Failure retains explicit STOP | `POST_UPDATE_MIGRATION_STATUS_FAILED` tested in negative mock | Actual host not verified |
| Focused source CI | [run #44844643775](https://github.com/vibtoolshq/ReadBox/actions/runs/44844643775), tested SHA `9e0b4a9e8463d3a86a83b156f079e9ffb3296447`, 16/16 PASS | Notes-only closure and 3/3 final sync pending |
| LIVE-VPS-UPDATE-01 | Operator preflight R2 configured/agent idle and services/readiness PASS before defect | Fresh managed V2/R2 upload, guarded update, post-update Prisma/manual acceptance NOT RUN |
Formal release RG-01..17 remains NO-GO.

## LIVE-VPS-UPDATE-01 — actual observed operational status (2026-11-21 UTC)
| Item | Operator evidence | Outcome |
|---|---|---|
| Pinned host update | `9c3d99d...` → `54e15dd...` via `git merge --ff-only`; worktree clean after | PASS |
| Fresh managed V2 encrypted local archive | `AU_R2_MANAGED_LOCAL_AND_REMOTE_SHA256_PASS` followed gated agent create/verify/remote receipt | PASS by logged authenticated gate; independent restore NOT RUN |
| Independent R05 rollback snapshot | `R05_ENCRYPTED_BACKUP_PASS` and `QIS01_ENCRYPTED_PRE_UPDATE_BACKUP_READY` | PASS |
| Compose | `QIS01_SAFE_COMPOSE_UPDATE_COMPLETED`; six services healthy at later snapshot | PASS |
| Final Prisma | Separate `SKIP_MIGRATIONS=true` status at `postgres:5432`; eight migrations; exit 0 | PASS (read-only recovery, not original automatic marker) |
| App and host agent | `POST_UPDATE_HEALTH_CHECK_PASS`, both readiness endpoints PASS, agent active | PASS |
| User manual acceptance | Login, inbox, existing mail/attachment, test send/receive, logout/re-login | 5/5 USER-CONFIRMED PASS |
| Destructive restore / independent external DR exercise | Not conducted | NOT RUN |
Notes-only successor Git commit documents evidence and should not change VPS deployed SHA. Full R-06 release NO-GO.

## AU-CLI-JOBCTRL-01 — implemented vs evidence boundary (2026-11-27 UTC)
| Item | Evidence | Result |
|---|---|---|
| Disabled Compose interactive stdin for final read-only Prisma check | `exec -T --interactive=false` + `</dev/null` in guarded shell | SOURCE IMPLEMENTED |
| Preserved existing runtime database and safety wrapper | `SKIP_MIGRATIONS=true`, `./readbox-start.sh`, `migrate status` | SOURCE/TEST PASS |
| Bounded timeout and nonzero exit | Unchanged `timeout 60`; fake timeout 124 and Docker failure exercised | MOCK REGRESSION PASS |
| Focused disposable verification | GitHub Actions [#46011011706](https://github.com/vibtoolshq/ReadBox/actions/runs/46011011706), tested `f26809ae93b65eba6a8d816fb464ed673b596627`, 16/16 | CI PASS, unchanged workflow |
| Exact signal reproduction and real host behavior | No new PTY/signal probe, Docker host run or VPS operation | UNVERIFIED |
| Production release | 7 original findings OPEN, RG-01..17 not signed | NO-GO |
Final notes-only and source publication are gated on exact six-path diff audit and 3/3 non-force ref readback. Previously approved operational LIVE-VPS-UPDATE-01 remains closed on user evidence, not a new live acceptance.


## EMAIL-API-01 — 2026-11-27 source/CI acceptance checkpoint

Frozen plan 86d2a2acdb0b16ead96ddd95254708da97c316d0 / tree 046ddbc58f5df4e61e0486bb2c50a15a31674708. Tested source e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec / tree 585d80410f70d9399fb1cf2356358ac749b2ae06, branch implementation/readbox-email-api-01. Exact combined 23/23 approved changed paths; 8/8 historical migrations unchanged; 1 additive migration, 935→951 file entries; no unauthorized file. No original web UI/auth implementation, packages, DNS/mailserver implementation, installer or recovery changes. Shared user self-create lock, strict API policy options, provisioning transaction hook and API audit redaction are intended narrow shared-service changes. First source commit 4fe18fdbdcbf4326d67b1733f1612ec18e602e87 (tree a0f3aea90c962fa38ce05e122e85be57ac0edc9a). Prior run [#46044738621](https://github.com/vibtoolshq/ReadBox/actions/runs/46044738621), job 140661048470, attempt 1 terminal FAILURE: TS2540 on direct readonly NODE_ENV assignment in tests/email-api/postgres.test.ts:15. Prisma generate/validate, npm ci, lint and route type generation passed; tests skipped. Corrected one test line only (Object.assign process.env); no assertion, app or workflow change in correction. One necessary recheck [#46045019936](https://github.com/vibtoolshq/ReadBox/actions/runs/46045019936), job 140661992388, attempt 1, terminal SUCCESS 2026-11-27T17:53:03Z. New focused tests 10/10, existing unit 170/170, UI 89/89 (22 files), guarded PostgreSQL integration 5/5 including 1 new combined API scenario, Prisma validate/migrate twice, lint (two exact historical R04 violations remain OPEN), TS, production build, npm audit 0 vulnerabilities. Markers EMAIL_API_01_EXACT_SCOPE_PASS, EMAIL_API_01_SOURCE_REGRESSION_PASS, EMAIL_API_01_GUARDED_POSTGRES_PASS, EMAIL_API_01_DISPOSABLE_PASS_PRODUCTION_NO_GO. Artifact 15221797235 email-api-01-sanitized.zip SHA-256 88c87d948b4b87627731aa1ff57ca9ddbffab543c3d816594a0846857443e9eb independently downloaded, digest matched, only status.txt extracted: candidate exact SHA, source=PASS, postgres=PASS, production=NO-GO. No manual rerun, one failed run plus one authorized correction/recheck. No post-CI source edits.

Acceptance status: SOURCE_IMPLEMENTED / EXECUTED_CI_PASS / FULL_PLANNED_EDGE_EVIDENCE_AND_PUBLICATION_PENDING. Exact matrix was audited against actual tests, not only job conclusion. Some originally required edge-case scenarios were not directly executed; no reproduced production defect from these gaps. Do not mark entire matrix complete. Phase01 source/CI verified; full formal phase acceptance pending, 0/2 fully closed, Phase02 NOT STARTED. Published main and both dedicated backup refs independently remain 501e03a759eec428fd59c0a46c0755673bbde6fd / 3ebd3111ce66b8296290c87f8b4afb421e3e0f2c (3/3). Earlier R06 combined closure and backup access unresolved; no main/backup publication. Evidence commit is deliberately on a separate audit branch descended from tested SHA, retaining implementation ref for any separately approved acceptance-only recheck (CI exact allowlist rejects notes diff). No VPS, live data, DNS, production migration/restore, credentials, tags/releases or force push. Original seven findings OPEN, 17 formal gates pending, R06 NO-GO. Windows remote/local Next docs unavailable; locked v16.4.5 upstream route guide substituted; no local builds/tests.

### Actual source/CI working vs unverified
| Capability | Exact evidence | State |
|---|---|---|
| Access request/grant/key lifecycle | [src/core/email-api/access.ts:90–207](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/src/core/email-api/access.ts#L90-L207), [tests/email-api/postgres.test.ts:48–57](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/tests/email-api/postgres.test.ts#L48-L57) and 104–119 | Implemented / executed CI PASS |
| Verified API domain selection | [src/core/email-api/access.ts:31–63](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/src/core/email-api/access.ts#L31-L63), [tests/email-api/postgres.test.ts:60–64](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/tests/email-api/postgres.test.ts#L60-L64) and 110–111 | Implemented / executed grant and verification checks PASS; dynamic effective-policy change negative pending |
| HTTP mailbox create and daily quota | [src/core/email-api/usage.ts:29–77](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/src/core/email-api/usage.ts#L29-L77), [tests/email-api/postgres.test.ts:65–74](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/tests/email-api/postgres.test.ts#L65-L74) | Real two-key HTTP route handler race: 201 + 429, idempotent 200, mismatch 409, one membership, successful=1 reserved=0 |
| Shared UI/API cap | [src/core/messages/service.ts:866–963](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/src/core/messages/service.ts#L866-L963), [tests/email-api/postgres.test.ts:92–96](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/tests/email-api/postgres.test.ts#L92-L96) | Real guarded PG race PASS, supported single-host lock only |
| Message list/detail | [src/core/messages/service.ts:1461–1485](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/src/core/messages/service.ts#L1461-L1485), [tests/email-api/postgres.test.ts:75–91](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/tests/email-api/postgres.test.ts#L75-L91) | Synthetic received DB message, cross-user 404, retention and read-only vs original auto-read PASS; no new SMTP ingestion or external HTTPS server test |
| Rate limiting and uncertain reservation | [tests/email-api/postgres.test.ts:97–103](https://github.com/vibtoolshq/ReadBox/blob/e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec/tests/email-api/postgres.test.ts#L97-L103) | DB bucket window and reservation state transition PASS; full injected fault/crash and multi-key rate race not run |
| User/admin UI, docs, backup restoration | Phase02 only | NOT IMPLEMENTED / NOT RUN |

New API source is isolated candidate only; no deployed availability, no user-facing API key creation UI or real public HTTPS acceptance. Remaining full matrix gates and publication are distinct from executed CI PASS.



## EMAIL-API-01-A01 — 2026-11-27 acceptance evidence (BLOCKED)

Approved baseline e2526bdbd4f4fa9c5ea0ea3a4080cd4cf5f49fec / 585d80410f70d9399fb1cf2356358ac749b2ae06. Candidate ca573098738be68b37392ad9480b789bc03c0325 / cd33e8a6e0209546e6bc3a888c7383370be1de38, branch implementation/readbox-email-api-01. Exact tree audit: 951/951 entries, exactly five allowed test/harness files changed (304 additions, 5 deletions), combined original Phase01 scope 23 paths unchanged in membership. All application, migration SQL (9/9), dependencies and workflow blobs unchanged. Existing Phase01 successful CI #46045019936 preserved.

One existing workflow run [#46048195856](https://github.com/vibtoolshq/ReadBox/actions/runs/46048195856), job 140672621787, attempt 1, terminal FAILURE at 2026-11-27T18:17:59Z. Exact scope, locked npm, Prisma generation/validation, historical lint exception unchanged, typecheck, 14/14 API focused tests, 170/170 original unit, 89/89 UI (22 files), build, production dependency audit (0 vulnerabilities) PASS. Guarded PostgreSQL 16.14 populated upgrade PASS (eight historical migrations staged in temporary copy, populated user/domain/mailbox/membership/message exact snapshot preserved, default deny, ninth migration and repeat deploy). Actual marker EMAIL_API_A01_POPULATED_UPGRADE_PASS. Original guarded PG scenarios 4/4 PASS; combined new API scenario FAIL (total 4/5). No final no-deployment gate/artifact generated; artifact list empty. No rerun.

Exact blocker: [tests/email-api/postgres.test.ts:227](https://github.com/vibtoolshq/ReadBox/blob/ca573098738be68b37392ad9480b789bc03c0325/tests/email-api/postgres.test.ts#L225-L228), synthetic CREATE FUNCTION trigger body serialized as AS $ BEGIN ... END $ (single-dollar delimiter). Job log reports Prisma.$executeRawUnsafe SQLSTATE 42601 syntax error at or near "$", stack points to 227:3. This is an agent-introduced fixture SQL syntax error, not a reproduced production application defect. Sequential assertions through line 224 completed before exception (inferred from executed test control flow and exact failing stack, not separately emitted success markers). Lines 228–302 NOT RUN. No test assertion or application code changed after CI. Proposed minimal correction: one fixed SQL string using a valid tagged dollar quote (or single-quoted SQL function body with escaped single quotes) and END; terminator. Re-fetch resulting blob before any push, verify exact delimiter; no other source/migration/dependency/workflow edits. Separate approval required for one bounded recheck because A01 authorized one run only.

Published Primary and JILLU-Games and MdNurnobi-Dev dedicated backups independently still 501e03a759eec428fd59c0a46c0755673bbde6fd / 3ebd3111ce66b8296290c87f8b4afb421e3e0f2c (3/3). Primary and JILLU push=true; both connected accounts MdNurnobi-Dev push=false; authorized Windows device offline. No partial publication. R06 closure remains pending separately. No production operations, no tag/release/force push. Phase01 not formally closed; Phase02 NOT STARTED. Original R06 NO-GO, seven original findings OPEN and 17 independent gates unsigned.

Actual working: previous Phase01 source acceptance remains unchanged; new API-focused 14/14 and existing regression passed. Populated historical database upgrade independently passed. A01 SQL constraint, promoted admin/dynamic domain restriction, deleted/mismatch/counter, duplicate/filesystem/owner/lost remote reply assertions reached completion by control-flow inference before line 227. Remaining later integration tests unexecuted. No new product capability or UI change in A01.


## EMAIL-API-01-A01-R01 — 2026-11-27 acceptance recheck SUCCESS / publication blocked

Approved baseline ca573098738be68b37392ad9480b789bc03c0325 / cd33e8a6e0209546e6bc3a888c7383370be1de38. Tested candidate 67428240c5aca714e689eb692b5f02371529f1c6 / 126feff197992aedbfd2577223b76b70d9de7b9f. Only tests/email-api/postgres.test.ts:227 changed (+1/-1): replace invalid AS $ ... END $ with AS $fixture$ ... END; $fixture$. Exact entire stored file readback matches intended replacement; 951/951 tree entries, only one changed blob, all assertions preserved, original combined 23-file scope unchanged. No app/migration/dependency/workflow modifications. Preserve prior failed A01 run #46048195856 as historical fixture defect evidence.

One authorized existing CI [#46048889531](https://github.com/vibtoolshq/ReadBox/actions/runs/46048889531), job 140674963778, attempt 1, terminal SUCCESS 2026-11-27T18:23:34Z. Every job step completed successfully. API focused 14/14, existing unit 170/170, UI 89/89 (22 files), guarded PostgreSQL 5/5 (four original and one combined Email API scenario), total 278/278. Prisma generation/validation, populated eight-migration upgrade to ninth migration and repeat deploy, exact scope, typecheck, lint (unchanged historical R04 exception), build, production dependency audit 0 vulnerabilities PASS. Actual A01 log markers: EMAIL_API_A01_POPULATED_UPGRADE_PASS, EMAIL_API_A01_SQL_CONSTRAINTS_PASS, EMAIL_API_A01_DYNAMIC_PERMISSIONS_PASS, EMAIL_API_A01_MESSAGE_NEGATIVES_PASS, EMAIL_API_A01_PROVISION_FAULTS_PASS, EMAIL_API_A01_DURABLE_QUOTA_CRASH_PASS, EMAIL_API_A01_RATE_BOUNDARY_PASS. Original EMAIL_API_01_EXACT_SCOPE_PASS, EMAIL_API_01_SOURCE_REGRESSION_PASS, EMAIL_API_01_GUARDED_POSTGRES_PASS, EMAIL_API_01_DISPOSABLE_PASS_PRODUCTION_NO_GO. Artifact ID 15222819131, independently downloaded SHA-256 48f5115cfdcece61c80d44e8613550653a3846eda8efcbc1755b614d6576dad3 matches GitHub digest; archive contains only status.txt (candidate exact SHA, phase=EMAIL-API-01, source=PASS, postgres=PASS, production=NO-GO). No rerun or further patch.

Technical Phase01 scoped acceptance EA01–EA08 PASS; no live or external HTTPS end-to-end claim. Formal phase closure/publication remains blocked: primary and two dedicated backups still independently match 501e03a759eec428fd59c0a46c0755673bbde6fd / 3ebd3111ce66b8296290c87f8b4afb421e3e0f2c. Primary and JILLU-Games writable, both available connected accounts lack MdNurnobi-Dev/ReadBox push permission, Windows device offline. No partial publication. Prior R06 combined closure separately unresolved. Phase02 NOT STARTED; EA09–EA12 excluded. Original formal production NO-GO, seven open findings and 17 unsigned gates unchanged. No live operations, tag/release or force push.

Source implementation unchanged from prior accepted code; new evidence confirms historical populated migration, direct constraints, permission narrowing, read-only/mismatch/deletion, rollback and fail-closed uncertain reservation, replay, day accounting, crash and rate boundary. No new product functionality in R01. Technical Phase01 acceptance complete; UI/API management and recovery integration remain Phase02 only.


## R06 + EMAIL-API-01 — Combined publication reconciliation (prepared 2026-11-27)

Technical acceptance COMPLETE, publication pending operator execution and independent ref readback. Approved frozen publication evidence checkpoint d16f7b670b4ea963e372225f9f1fcfc370ca5481 / 6b8ce3a8700d1085fdb43ac81f08a30b89b34dce. Accepted R06 source 95831b8eede7a33b5d22e1686403b6d91c82cac2 / 4000a0986c5dadfa2536a7877f7f946bccdf430c, [CI #46015857461](https://github.com/vibtoolshq/ReadBox/actions/runs/46015857461), job 140562663909, terminal SUCCESS. R06 three-path correction from published 501e03a759eec428fd59c0a46c0755673bbde6fd: scoped @prisma/config effect 3.22.1 override in package.json and package-lock.json, additive migration history compatibility in tests/schema/postgres-schema.test.mjs. Original R06 failed dependency audit and compatibility evidence preserved; accepted logs independently re-read: R06_DEPENDENCY_AUDIT_PASS, R06_ISOLATED_PRODUCTION_IMAGES_SMTP_LMTP_PASS, R06_ENCRYPTED_BACKUP_RESTORE_ROLLBACK_PASS, R06_PRODUCTION_NO_GO, R06_LIVE_GATE_PASS_CLAIMS=0/17, R06_ALL_CI_CONTRACTS_PASS_PRODUCTION_NO_GO. No new R06 run.

Accepted EMAIL-API-01 source 67428240c5aca714e689eb692b5f02371529f1c6 / 126feff197992aedbfd2577223b76b70d9de7b9f, [CI #46048889531](https://github.com/vibtoolshq/ReadBox/actions/runs/46048889531), job 140674963778, terminal SUCCESS, 278/278 (14 API, 170 existing unit, 89 UI, 5 guarded PG); EA01–EA08 scoped technical acceptance PASS. Historical failures and corrected fixture retained. EA09–EA12 Phase02 NOT STARTED. Both accepted sources are ancestors of this notes-only publication candidate. Published baseline to R06 ahead 2/behind 0; R06 to API source ahead 6/behind 0; API source to checkpoint ahead 1/behind 0 and exactly eight approved notes paths. This final reconciliation changes only those eight notes, no product or test code, migration, dependency or workflow.

Prior publication access blocker: connector accounts report push=false on MdNurnobi-Dev/ReadBox and Windows remote agent offline. Operator supplied Desktop CMD transcript showing gh active MdNurnobi-Dev, exact checkpoint fetch and successful non-force push --dry-run from 501e03a to d16f7b6 on dedicated backup ref. This is evidence of successful local credential preflight for that earlier target, not an actual push or proof of new final candidate parity. Require final SHA/tree and all three refs/credentials revalidated by dry-run before actual non-force publication. Publication target is this reconciliation commit: vibtoolshq/ReadBox main; JILLU-Games/ReadBox and MdNurnobi-Dev/ReadBox backup/dns-final-primary-20261119. All three must independently read back same final SHA/tree before formal closure. Separate repositories do not support a single atomic cross-repository push; stop immediately on any failure, never force-push or roll back by rewriting history. The final notes-only commit uses [skip ci] for push-triggered workflows, to preserve the approved no-new-CI boundary; do not modify workflow files or dispatch CI. No release/tag/deploy/live operations. Do not conflate technical acceptance or dry-run with completed publication. The actual ref readback and closure status are to be recorded in the external handoff/Drive after successful sync, avoiding an endless additional notes commit for its own SHA.

Original seven findings OPEN, 17 independent formal production gates unsigned; R06 production NO-GO. Email API management UI and restore integration remain excluded. Explicit Phase02 approval required after publication closure.


## EMAIL-API-02 — 2026-11-27 implementation candidate / CI BLOCKED

Approved baseline and published 3/3: 27de6207170be0564c31b2399236c9316039d715 / 3ac20a82afb00889209acffc42994cf014721123. Source candidate 5ad260e76377aa593d780cd3849d882d0e7f2dfb / 33ba3f502e161f3bab0996144b6bb7b1a05502bc, implementation/readbox-email-api-02. Exact baseline diff 15/15 approved paths (4 modified, 11 added; recursive blob/mode audit 951 to 962 entries, no mode changes in existing paths, no unexpected changes). Existing Prisma schema and nine migrations, package/lock, auth, Phase01 core, mailserver and unrelated UI unchanged. Existing navigation adds two entries only. Added server session-bound user/admin actions using existing grant/key services, safe metadata views, request/approval/deny, quota/domain controls, one-time key reveal/rotate/revoke and usage UI, REST documentation. Recovery candidate adds exact seven API table/TOC compatibility without CASCADE, intentional successful target invalidation before resume, encrypted pre-state rollback without re-invalidation and fail-closed service restart if API rollback is unproven. Original R05 assertions retained. These are implementation/source-review statements, not verified runtime claims. The legacy archive rehearsal uses a minimal historical schema/ledger fixture and the real ninth migration SQL; full historical Prisma migration replay is covered by the existing guarded Phase01 test, not by a real restored full historical application image. External HTTP test planned for standalone Next process with loopback trusted proxy HTTPS marker, not public TLS. Installed Next workspace docs unavailable; matching tagged upstream v16.4.5 mutating-data and server/client components documentation read.

Exactly one authorized [CI run #46055218375](https://github.com/vibtoolshq/ReadBox/actions/runs/46055218375), job 140695948983, attempt 1 terminal FAILURE 2026-11-27T19:14:34Z; Phase01 job 140695950834 intentionally skipped. Exact scope gate actual EMAIL_API_02_EXACT_SCOPE_PASS; locked npm ci (589 packages), Prisma generate v7.10.1, Prisma schema validation PASS. Lint FAIL: seven jsx-a11y/label-has-associated-control errors, zero warnings. Exact paths/lines: src/components/users/email-api-console.tsx:82,83,84,99; src/components/vcon/email-api-management-console.tsx:74,75,76. Custom Input children inside labels are not recognized by the configured rule; source shows no explicit htmlFor/id pairs on those seven labels/inputs. This is a new agent-introduced accessibility-lint defect in the Phase02 consoles. Proposed exact correction only: distinct stable htmlFor and matching Input id pairs for those seven controls, no suppression, no styling/layout, logic or assertion changes. No post-CI patch and no additional run. Typecheck, API/unit/UI tests, build, dependency audit, guarded Phase01 PostgreSQL, new management/standalone HTTP, encrypted recovery/rollback, final gate all NOT RUN because source stage stopped at lint; no sanitized artifact (artifact list empty). Runtime/security acceptance EA09–EA12 remains unverified; preserve EA01–EA08 accepted prior evidence #46048889531 (278/278), not a new regression PASS.

All published refs independently re-read after failure, unchanged 3/3 exact prior SHA/tree; no main/backup mutation or partial publication. Phase02 implementation candidate recorded, technical acceptance BLOCKED, formal closure NOT COMPLETE (1/2 Email API phases formally closed). Original seven findings OPEN, 17 gates unsigned, production NO-GO. No VPS, live data/restore, DNS, secrets, deployment, tag, release or force-push. Next: separately approved EMAIL-API-02-A01 exact seven accessibility associations and one bounded existing CI recheck; stop on further failure, no scope expansion. Publication only after accepted terminal evidence, with authorized desktop backup access if needed.


## EMAIL-API-02-A01 — 2026-11-27 bounded recheck / TYPECHECK BLOCKED

Approved input 5ad260e76377aa593d780cd3849d882d0e7f2dfb / 33ba3f502e161f3bab0996144b6bb7b1a05502bc. Exact corrected source 83b9377c7b6e1e38a098ed65fbf45d1c39548d00 / 058c959dc3ed09e37739b854559ca0dfb5aceb7d. Seven unique stable htmlFor/Input id pairs only: user console lines 82,83,84,99; admin console lines 74,75,76. Stored blobs independently matched expected text; exact 2 paths +7/-7, 962/962 entries, combined Phase02 15 paths unchanged. No logic/style/assertion, workflow, schema, dependency, auth or other source change. Historical CI and note checkpoint bdd0bba1271e3bc080c9c81685d13ca7847eb35c retained.

Exactly one approved [CI #46055901793](https://github.com/vibtoolshq/ReadBox/actions/runs/46055901793), job 140698199605, attempt 1 terminal FAILURE at 2026-11-27T19:20:32Z. Phase01 job 140698201258 skipped intentionally. Exact scope PASS; locked npm ci 589 packages, Prisma generate 7.10.1 and validate PASS; configured lint PASS, historical R04 two lint findings unchanged (R06_PREEXISTING_R04_LINT_2_OPEN_NO_SOURCE_EXCEPTION). All seven previous accessibility lint errors cleared. Next route types generated PASS, tsc FAIL exit 2. Three diagnostics: src/app/(workspace)/vcon/api/actions.ts:22:12 TS2737 BigInt literal 9223372036854775807n unsupported by unchanged ES2017 target; tests/ui/email-api-admin.test.tsx:22:13 TS2322 decideAction mock status widened to string vs approved|denied (definition line 19); tests/ui/email-api-user.test.tsx:23:13 TS2322 issueAction mock id widened to string vs UUID template literal type (definition line 20). These are defects introduced in original Phase02, not in A01 associations; no runtime conclusions. Proposed minimal next scope: admin actions line22 use BigInt("9223372036854775807") preserving exact bound; admin UI test line19 status "approved" as const; user UI test line20 preserve literal UUID inference via const assertion on returned data.id (or keyId definition line8 explicit const literal typing if needed; prefer line20 targeted type-safe literal/typed return). No assertion weakening, no tsconfig target change, no as any. Need independently verify correct type-safe mock shape before edit. No post-CI source patch or further run in A01.

API/unit/UI regression, build, npm audit, guarded Phase01 PostgreSQL, management/standalone HTTP, encrypted recovery, final gate NOT RUN; sanitized artifact absent. EA09–EA12 acceptance remains unverified; Phase01 previously accepted #46048889531 (278/278), no new regression claim. Three published refs independently re-read unchanged 27de6207170be0564c31b2399236c9316039d715 / 3ac20a82afb00889209acffc42994cf014721123. Primary and JILLU connector push true; MdNurnobi connector push false; operator desktop publication path previously proven, not re-executed. No partial publication. A01 specific lint correction verified PASS, overall Phase02 BLOCKED, 1/2 phases formally closed. Production NO-GO, seven original findings and 17 gates unchanged. No VPS, deployment, live data, DNS, secrets, live restore, tag, release or force-push. Next separately approved EMAIL-API-02-A02 three compiler diagnostics only, one bounded CI recheck, notes/Drive evidence, publication only if terminal acceptance and exact backup synchronization available.


## EMAIL-API-02-A02 — 2026-11-27 bounded recheck / MANAGEMENT_FIXTURE_BLOCKED

Approved input 83b9377c7b6e1e38a098ed65fbf45d1c39548d00 / 058c959dc3ed09e37739b854559ca0dfb5aceb7d. Corrected source ad31b6b8bd314b66e1553c57452fd17336a90318 / a67cebb7b483748653649459685086b9ec285178. Exact three paths +3/-3: admin API actions line22 uses BigInt("9223372036854775807") preserving the signed 64-bit bound; admin UI fixture line19 status narrowed with as const; user UI fixture line8 UUID declaration narrowed with as const. Three stored blobs match expected text, 962/962 recursive entries, original Phase02 combined scope 15 paths, previous seven accessibility corrections retained. No runtime logic, test assertions, schema, dependency, auth, tsconfig or workflow changes. Historical checkpoint 7efb15d1b10eeac12ff4814cf711d4954af66d95 preserved.

One approved [CI #46056845745](https://github.com/vibtoolshq/ReadBox/actions/runs/46056845745), job 140701314449, attempt 1 terminal FAILURE 2026-11-27T19:29:57Z; Phase01 job 140701316190 skipped intentionally. Exact scope, locked npm ci, Prisma generate/validate, configured ESLint (historical R04 two findings unchanged), TypeScript, production build, npm audit 0 vulnerabilities PASS. Focused API 14/14, static recovery contract 2/2, existing unit 170/170, UI 93/93 (24 files), guarded Phase01 PG 5/5 (populated upgrade/repeated migration, SQL constraints, dynamic permissions, message negatives, provision faults, durable quota/crash and rate boundary markers). 284 passed; management test 0/1, total executed 285; overall not accepted. Actual EMAIL_API_02_SOURCE_REGRESSION_PASS and EMAIL_API_02_PHASE01_POSTGRES_PASS.

New blocker: tests/email-api/management.test.ts:57:14 TypeError ERR_TEST_FAILURE "Cannot assign to read only property 'devAuthMode' of object '#<Object>'". Disposable PG container healthy, migrations and test execution reached guarded management stage. Source lines34,55–59 import real env and Object.assign(env, setting) then attempt restoration. src/config/env.ts:4 exports parseEnvironment(process.env), src/config/env-schema.ts:324 returns Object.freeze. Existing production configuration immutability is intentional; original Phase02 test harness incorrectly mutates it. Anonymous/ordinary-user denial assertions preceding line57 were reached without failure; complete management/key lifecycle and real standalone HTTP assertions NOT RUN, no full management pass. Recovery runtime and final gate NOT RUN, sanitized artifact absent. Proposed separately approved A03 test-only correction in management.test.ts: create a mutable test-local copy from real parseEnvironment(process.env) after guarded disposable env setup; register exact env module mock before importing app modules, ensure shared fixture seen by actions, real database/access services and real standalone child env unchanged; retain four negative env cases and restore fixture in finally, all assertions and guards intact. Do not unfreeze or modify production env modules. No post-CI source patch or extra run.

Published main and dedicated backup refs independently re-read at prior accepted SHA 27de6207170be0564c31b2399236c9316039d715 / 3ac20a82afb00889209acffc42994cf014721123, 3/3 exact parity; Primary/JILLU connector push true, MdNurnobi push false. No partial publication. Phase02 source regression PASS, guarded Phase01 regression PASS, overall Phase02 BLOCKED and formal closure pending (1/2 phases closed). Seven original findings OPEN, 17 unsigned gates, production NO-GO. No VPS, live data, DNS, secrets, deployment, live restore, tag, release or force-push. Next separate EMAIL-API-02-A03 approval for confirmed management fixture boundary only and one bounded existing CI recheck; stop on another failure.


## EMAIL-API-02-A03 — 2026-11-27 bounded recheck / ENV_MOCK_NOT_EFFECTIVE

Approved input ad31b6b8bd314b66e1553c57452fd17336a90318 / a67cebb7b483748653649459685086b9ec285178. Candidate 1225f8ba5f24a57ad0f113c66b26b20cd204bfbf / 118a899b5416dd57eb8be34a897cf03eafcb449a. Exact test-only patch tests/email-api/management.test.ts +9/-2 (net 7): spread existing parseEnvironment(process.env) into mutable fixture after guarded disposable environment setup and register node:test mock.module with exact src/config/env.ts file URL before application imports. Replaced explanatory comments only otherwise. Full file readback matches intended patch; inverse patch recovers original text; 962/962 recursive entries, one changed path, original combined Phase02 15 paths preserved. Four negative cases, restoration, assertions, real DB/access services and standalone child env unchanged; production env remains immutable. Prior checkpoint e802ecade3f761ff23b7b6448183ddb91ddd3aa9 retained.

Exactly one approved [CI #46058028234](https://github.com/vibtoolshq/ReadBox/actions/runs/46058028234), job 140705177264, attempt 1 terminal FAILURE 2026-11-27T19:39:53Z. Phase01 job 140705179631 intentionally skipped. Actual EMAIL_API_02_EXACT_SCOPE_PASS, EMAIL_API_02_SOURCE_REGRESSION_PASS, EMAIL_API_02_PHASE01_POSTGRES_PASS; locked install, Prisma, configured lint, typecheck, build and runtime dependency audit 0 vulnerabilities PASS. Focused API 14/14, static restore contract 2/2, existing unit 170/170, UI 93/93 (24 files), guarded Phase01 PG 5/5 with all A01 markers. Management 0/1 FAIL; 284/285 executed tests passed. No additional CI or post-CI source patch.

A03 did NOT resolve A02 frozen-env failure. Actual test error tests/email-api/management.test.ts:64:14 TypeError ERR_TEST_FAILURE "Cannot assign to read only property 'devAuthMode' of object '#<Object>'", at unchanged Object.assign(env, setting) shifted from line57. The imported env binding remained readonly despite registering a mutable fixture through mock.module. Exact module resolution/cache/loader mechanism not established by this log. Do not claim module-mock effectiveness, complete management authorization, key lifecycle or standalone HTTP acceptance. Prior real env parser returns Object.freeze (src/config/env-schema.ts:324), intended production boundary remains intact. Candidate fixture approach is insufficient in the existing Node/tsx harness; assigning the local fixture alone without proving actions observe it risks false-positive negative tests. Next proposed A04 is test-only RCA of actual module identity/import path and deterministic correction, preferably exercising genuine parsed configuration in isolated child processes for all four negative cases or a proven shared mutable mock with explicit identity/negative-case evidence. Preserve assertions, real DB guards and standalone HTTP process. No production unfreeze, no weakening or skipping tests. Further corrective scope requires separate approval; stop on another failure, one bounded CI only.

Runtime encrypted recovery rehearsal, complete management/external HTTP and final acceptance NOT RUN; sanitized artifact absent. Published main and both dedicated backup refs verified unchanged at 27de6207170be0564c31b2399236c9316039d715 / 3ac20a82afb00889209acffc42994cf014721123 (3/3 parity). Primary/JILLU connector push true, MdNurnobi connector push false; desktop path previously proven but not used. Phase02 BLOCKED, 1/2 formally closed; no partial publication. Seven findings OPEN, 17 unsigned gates, production NO-GO. No VPS, production data, DNS, secrets, live restore, deployment, tag, release or force-push.


## EMAIL-API-02-A04 — 2026-11-27 terminal acceptance PASS / publication BLOCKED

Approved input 1225f8ba5f24a57ad0f113c66b26b20cd204bfbf / 118a899b5416dd57eb8be34a897cf03eafcb449a. Corrected candidate 649522bbd9eff5e989c14363a052acf00559ec50 / 926f371ab54a7f988382454ee5776952528d3925, implementation/readbox-email-api-02. Only tests/email-api/management.test.ts (+75/-14); exact readback, 962/962 file blob/mode entries and original 15-path allowlist verified. Removed ineffective A03 environment mock and mutation; four fresh bounded Node/tsx child processes use genuine immutable parser and exact alias/relative module identity, assert parsed configuration, verified disposable PostgreSQL target, synthetic session-call count, original denial assertion and explicit unavailable code; parent env and process.env unchanged. Existing management, real access services, guarded migration, standalone HTTP, recovery and all other source untouched. Exact original loader/cache cause of A03 remains unproven; fresh-process isolation avoids dependence on env mocking. Prior A03 failure/evidence preserved (6edc4e63293cb5c053f3967401c2b7a82f435660).

Exactly one approved [CI #46067977842](https://github.com/vibtoolshq/ReadBox/actions/runs/46067977842), job 140737801431, attempt 1 terminal SUCCESS at 2026-11-27T21:10:13Z. Phase01 separate job 140737803192 intentionally skipped; Phase01 integration regression executed inside Phase02. Scope, locked npm, Prisma generation/validation, configured lint (R06_PREEXISTING_R04_LINT_2_OPEN_NO_SOURCE_EXCEPTION), TypeScript, production build, runtime npm audit 0 vulnerabilities PASS. Focused API 14/14, static recovery 2/2, existing unit 170/170, UI 93/93 (24 files), guarded Phase01 PostgreSQL 5/5 with all prior A01 markers, combined management/HTTP test 1/1, total 285/285. Four real EMAIL_API_02_ENV_NEGATIVE_PASS markers: demo, bypass, missing-db, auth-disabled. EMAIL_API_02_MANAGEMENT_AUTHORIZATION_PASS and EMAIL_API_02_EXTERNAL_HTTP_KEY_LIFECYCLE_PASS. Original R05 encrypted private backup, DB/Maildir/queue/UID/ACL restore, post-database apply rollback, rollback integrity, tamper rejection and one-shot rehearsal PASS. EMAIL_API_02_NEW_ARCHIVE_RESTORE_PASS, EMAIL_API_02_INVALIDATION_FAILURE_ROLLBACK_PASS, EMAIL_API_02_LEGACY_ROLLBACK_EXACT_PASS, EMAIL_API_02_LEGACY_ARCHIVE_ADDITIVE_REPLAY_PASS, EMAIL_API_02_UNPROVEN_ROLLBACK_FAIL_CLOSED_PASS, EMAIL_API_02_RECOVERY_PASS, EMAIL_API_02_DISPOSABLE_PASS_PRODUCTION_NO_GO. Artifact 15231413679 email-api-02-sanitized ZIP independently downloaded, SHA-256 f74e8ad5dd91bc4b2f0dfcbd2a360df0d3db642e44ab126f68765ea789eb0c8d matched GitHub digest; only status.txt, candidate exact SHA, source/postgres/management/restore PASS, production NO-GO. No rerun/post-CI source patch. Scoped technical acceptance PASS. Loopback synthetic trusted-proxy HTTP, not public TLS. Legacy rehearsal uses minimal historical schema plus exact migration SQL, not full historical image restore.

Publication preflight: Primary main and both dedicated backup refs independently re-read unchanged 27de6207170be0564c31b2399236c9316039d715 / 3ac20a82afb00889209acffc42994cf014721123 (3/3 exact). Primary/JILLU connectors writable with respective accounts, Personal MdNurnobi-Dev backup connector push=false. Available authorized Windows backup device online; active GitHub CLI account technicelnurnobi reports push=false on Personal backup. No account switch, credentials or push attempted. Do not partially publish. A04 technical PASS; Phase02 formal closure pending authorized fast-forward same-object publication of this notes-only successor to all three refs. 1/2 formally closed; 2/2 scoped technical acceptance. Next: publication-only reconciliation with verified Personal write path, three-ref dry-run/ancestry preflight and exact SHA/tree readback; no source patch or CI rerun. Original seven findings OPEN, 17 unsigned release gates, production NO-GO. No VPS, deployment, production data, DNS, secrets, live restore, tag, release or force-push.


## EMAIL-API-DOCS-01 — 2026-11-27

Approved frozen baseline: 9c3358b8880375e499b4572e0194ba0500bbde94, tree 744432597a01315536d471ec93e1ce7e5a446a68. Documentation-only scope: 10 new and seven reconciled docs, plus eight existing closure trackers. Source contract audit covers all six operations/five scopes, exact request and response projections, limits, key lifecycle, and error/replay semantics. Corrected message-list nullable receivedAt versus detail timestamp fallback, and stale internal-only API reference. User/developer navigation retains existing frozen .vibtools configuration.

One focused static contract verification and readback: 6/6 operations, 5/5 scopes, eight synthetic JSON examples structurally checked against 11 schema definitions, 47 local OpenAPI schema references resolved, Postman v2.1 six request mappings and empty credential variable verified, 150 relative file links resolved in candidate tree, new frontmatter and credential pattern checks PASS. Minimal in-scope correction on readback: nullable list receivedAt and empty-subject fallback documented. OpenAPI 3.0.3 uses JSON-compatible YAML; structural checks are not a full external OpenAPI/Postman validator, rendered docs-portal verification or actual Postman import. No live request or application CI run. Existing runtime CI #46067977842 (285/285 and recovery PASS) remains historical accepted evidence; operator VPS update and browser acceptance 8/8 at frozen baseline were reported separately. Full live authenticated API lifecycle remains unverified. Seven open findings, 17 unsigned formal gates, two historical lint issues remain; production release NO-GO.

Final publication path: canonical connector non-force update; operator CMD sync of two dedicated backups; independently verify 3/3 exact SHA/tree, record final evidence in Google Drive. No source, UI, dependencies, auth, Prisma, mailserver, runtime data, VPS or release change. Exact final commit identity and closure recorded externally after synchronization.


## SDK-PY-01 — scoped CI acceptance (2026-11-28 UTC)

Approved planning input: `e9c84e64979ccc0f619ebbad94ddfd20d5724462`, tree `118fd6c0cca516870bb18bd93f7a5788c066fb25`; all three dedicated refs verified matching before implementation. Tested candidate `a4638ffdb38649d7ca96542d7e1c042e39b0787c`, tree `22fd161d6cce9ce4e5e5fdb5f53d66a8adc09bc3`, branch `sdk/py-01`. [CI #46088531157](https://github.com/vibtoolshq/ReadBox/actions/runs/46088531157), job 140803717710, attempt 1, terminal SUCCESS, Ubuntu/Python 3.12; actual log: 9 config + 15 engine = 24/24 test methods PASS, zero failures/skips, SDK_PY_01_SCOPE_METADATA_PASS. A01–A04 scoped PASS; A05–A20 NOT RUN. No rerun or application CI. Exact candidate tree: ten approved additions, no existing blob edits/deletions; closure permitted only eight trackers, no executable changes after CI. Canonical publication/mirror synchronization and Drive readback must be recorded externally (no self-referential commit SHA). Status VERIFIED, closure pending until exact 3/3 sync and Drive receipt. Formal application production release NO-GO; seven findings, 17 unsigned gates and two historical lint issues unchanged.

Foundation version 0.1.0.dev0, distribution name readbox-sdk, declared Python >=3.10, zero runtime dependencies (setuptools is build tooling). Config/client/engine/base Response and exception classes present, mock-tested on Python 3.12 only; independent clients, no eager network, public client lifecycle, internal transport. Six public resource wrappers remain NOT IMPLEMENTED; no live API acceptance; packaging install/copy distribution, Windows and Python version matrix NOT RUN. Do not equate foundation with a usable full Email API SDK.


## SDK-PY-02 + B01 — scoped CI acceptance (2026-11-28 UTC)

Approved input `0b86a28d43bbc7da99a886f33d8f04ac09b7b894`, tree `1c0cbb8ab595531480237198f588d7dac005ade9`; exact SHA/tree parity 3/3 before work. SDK-PY-01 formally closed per Drive receipt. Tested candidate `93000788a4cf523c9fc4fb8e67ecf6537ad18ccd`, tree `6b27c2d2a5e78b44d8f7d1ecc06bdd4f96ffc676`, branch `sdk/py-02`. [CI #46091881451](https://github.com/vibtoolshq/ReadBox/actions/runs/46091881451), job 140814431585, attempt 1, terminal SUCCESS at 2026-11-28T01:12:09Z, Ubuntu/Python 3.12. Actual log 36/36 tests PASS (9 config, 15 transport, 12 endpoint), zero failures or unittest skips, 0 reruns. Phase01-specific workflow scope step conditionally skipped as designed; external exact Git-tree audit for Phase02. A05–A08 scoped PASS; A01–A04 historical acceptance retained and 24 foundation regressions PASS with the authorized B01 assertion evolution. A09–A20 NOT RUN. Ten candidate paths (five new, five modified); eight tracker-only closure edits; no post-CI executable changes. Canonical publication, mirror parity and Drive closure receipts recorded externally, not predicted self-hash. State VERIFIED pending sync. Application production NO-GO; seven original findings, 17 unsigned gates and two historical lint issues unchanged.

Six wrappers operational in offline mocked transport: Domains.list, Mailboxes.list/create, Messages.list/get, Usage.get. Frozen typed models Domain/Mailbox/CreatedMailbox/MessageSummary/MessageDetail/UsageSnapshot/Page/CreateResult/CreateRecovery; snake_case attributes, wire-name to_dict, tuple page items/address arrays, explicit MessageDetail.raw_dict copy for later format helper. Required fields checked, extra fields ignored by typed projections and preserved in detail raw copy; empty strings and list nullable receivedAt supported, detail non-null string and sizeBytes decimal string. No automatic pagination, polling, filtering, OTP/link extraction or format convenience methods yet. All six scopes mappings are five distinct scopes (6 operations, 5 scopes). No real API, no Windows matrix, no installed wheel or portable acceptance. Version 0.1.0.dev0 unchanged.


## SDK-PY-03 — scoped CI acceptance (2026-11-28 UTC)

Approved input `d1e3f3f744c26902538d708f12d469920139dab1`, tree `f8403acf1d4661c12e0c7999d8c0223e8300d8ef`; verified 3/3 SHA/tree before implementation. SDK-PY-01/02 formally closed. Initial candidate `f8c4b8f70a43e8aa964cdb2033ebc7e96e1fa43c`, tree `6994df554919029add7bed9387ff3cd94f222b27`; [CI #46092774269](https://github.com/vibtoolshq/ReadBox/actions/runs/46092774269), job 140817258074, attempt 1, FAILURE: four test modules failed import due to class list method shadowing built-in list in new annotations (domains.py line 28). Four loader errors, not four executed test methods. Minimal in-scope repair quotes five newly introduced annotations in domains.py, mailboxes.py, messages.py; no test changes after initial CI. Final tested candidate `8ce359b5ec0e7277292b361fc3f61ea241791486`, tree `466c54c3d65c1eb90f820944eee3ed0005d500ab`, branch sdk/py-03. [CI #46092834739](https://github.com/vibtoolshq/ReadBox/actions/runs/46092834739), job 140817452069, attempt 1, terminal SUCCESS 2026-11-28T01:23:17Z, Ubuntu/Python 3.12. Actual logs 54/54 tests PASS: 9 config + 15 engine + 12 endpoints + 18 helpers, zero unittest skips/failures. One original CI plus one necessary defect recheck under AGENTS.md; no rerun of unchanged SHA. Phase01-only scope step skipped by branch condition; exact external tree audit. A09–A12 scoped PASS, prior A01–A08 retained; A13–A20 NOT RUN. Eight candidate paths (3 additions, 5 edits), eight tracker-only closure changes. No executable changes after final CI. Canonical publication, mirror parity and Drive receipt recorded externally. State VERIFIED pending synchronization. Formal application release NO-GO; seven findings, 17 unsigned gates, two historical lint issues unchanged.

Working in synthetic CI: Domains.get/find/exists/names; Mailboxes.iter_all/list_all/get/find/exists/count/create_random; Messages.iter_all/list_all/latest/get_html/get_text/get_json/find_by_sender/find_by_subject/wait_for_email; Usage.daily_limit/remaining/used/reserved/is_exhausted/can_create/reset_at/rate_limit; extract_otp/extract_links exports. HTML and text exact server fields; JSON explicit raw authorized copy; no extra fetch per format beyond detail. Usage used means successful, reserved separate; remaining authoritative; can_create quota only, not permission/rate/cap authorization. Each usage helper fetches one snapshot. Server ordering used for latest. No new HTTP endpoint or global state. Version 0.1.0.dev0 unchanged. Real API, cross-platform matrix and installed distribution remain unverified.


## SDK-PY-04 + A01 — scoped security and compatibility acceptance (2026-11-28 UTC)

Approved canonical input `c17382fa31b25c92b4f976e9c591862d19546300`, tree `a9164e7518e6fb15fa287a149febf3c8510c2c5d`; exact 3/3 parity verified at A01 start. Phase01–03 formally closed. Initial candidate `342790579e6c38319ed484a8dbd5c59e89a2853e`, tree `ca91c1f14158ee3605c241ab7786d6359c08e196`: [CI #46094011455](https://github.com/vibtoolshq/ReadBox/actions/runs/46094011455) terminal FAILURE, 1/6 jobs PASS. F01 interpreter-dependent deep JSON rejection; F02 Python 3.14 deferred annotation collision in Domains.list; F03 Windows/Python 3.10 accepted malformed bracketed hostname. Necessary recheck candidate `5eccaa1d3a8af588bdd3574569e0197ec41d4a47`, tree `87be4885549cbaef930692612bb5bae8cb95eb71`: [CI #46094129038](https://github.com/vibtoolshq/ReadBox/actions/runs/46094129038) terminal FAILURE, 5/6 jobs PASS, 437/438 test executions PASS; F01/F02 resolved, Windows 3.10 job 140821498706 failed original test_bad_urls on https://[bad]/api/v1. F03 final initial job log was inspected after recheck candidate push, so was not included in that repair. Stop rule honored; separate A01 approval obtained for config._base and targeted test additions only. Final candidate `405bd9f0138f874d7033468b40b0e800f657c3a8`, tree `502b159e691627a51d3f098d9cf4807d99a8caea`, branch sdk/py-04: [CI #46094603407](https://github.com/vibtoolshq/ReadBox/actions/runs/46094603407) attempt 1, terminal SUCCESS 2026-11-28T01:45:24Z. Ubuntu Python 3.10 job 140822979918, 3.12 job 140822980102, 3.14 job 140822980193; Windows 3.10 job 140822980141, 3.12 job 140822980161, 3.14 job 140822980210: all 75/75 unittest methods PASS in actual logs, 450/450 executions, zero failures or unittest skips. 54 existing methods unchanged + 21 new methods (13 security, 4 regression, 4 contract). One final consolidated run under A01, no rerun. Phase01-only scope step conditionally skipped, Phase04 scope whitespace check and full test suite executed. A13–A16 scoped PASS, A01–A12 retained; A17–A20 NOT RUN. Seven candidate paths + eight tracker-only closure paths, no post-CI executable changes. State VERIFIED pending external publication/parity/Drive receipt. Formal ReadBox production NO-GO; seven findings, 17 unsigned gates, two historical lint issues unchanged.

All six API wrappers and Phase03 helpers retained, offline-tested on all six target environments. No external runtime dependencies; version 0.1.0.dev0 unchanged. Read-only source route/scopes/projection/error mapping and OpenAPI structural parity checks pass, not full server integration nor full external OpenAPI schema validation. Windows/Python3.10 prior malformed hostname failure resolved with explicit guard; 3.10 compatibility is not a vendor support guarantee. No package install/portable distribution or real API requests; Phase05 pending.


## SDK-PY-05 + B01 — distribution acceptance (2026-11-28 UTC)

Approved input `914a4833482536ead4e5598891727bded55fb679`, tree `d1ae51c921e7ba10ed22b09985df98da13df08ad`; exact canonical main and two dedicated backup refs SHA/tree parity 3/3 at start. SDK-PY-01–04 formally closed per prior Drive receipt. Tested candidate `d460a93a176f17d6a77829d76ece83d4f68a6ee5`, tree `4ec0812da2d3897993d76c385fa485dd46495a19`, branch sdk/py-05. [CI #46096155541](https://github.com/vibtoolshq/ReadBox/actions/runs/46096155541), attempt 1, terminal SUCCESS 2026-11-28T02:04:45Z. Ubuntu Python 3.10/3.12/3.14 jobs 140827840094/140827840053/140827839722; Windows jobs 140827840217/140827839983/140827840028. Actual logs: 79/79 unittest methods per job (75 existing + four distribution), 474/474 matrix executions, no failures or unittest skips; six SDK_PY_05_PORTABLE_PASS and six SDK_PY_05_WHEEL_PASS markers. Each isolated probe also executed the unchanged six-operation fixture test (12 additional subprocess test executions, not counted in 474). One run, no rerun or corrective patch. Earlier Phase04 failed runs #46094011455 and #46094129038 preserved. Prior phase conditional workflow steps skipped as designed; no test skips. Exact external recursive tree/blob audit: 10 additions, five modifications, 15 candidate paths, zero deletions/mode changes or unrelated paths; 1,003 → 1,013 blobs. Three B01 files matched byte-for-byte except single version literal replacement per file. Eight append-only trackers reserved for closure; maximum 23 paths; no post-CI executable edits. Before closure commit, moving refs rechecked: main and backups still at approved input, sdk/py-05 at tested SHA. Candidate accepted; canonical notes-only successor publication and operator backup/Drive receipt pending. No live API, real TLS handshake, VPS, PyPI publication, tag or release. Application release remains NO-GO (seven findings, 17 unsigned gates, two historical lint items unchanged).

Portable copy into isolated directory imports package with version 1.0.0, package README/MANIFEST included. Local wheel readbox_sdk-1.0.0-py3-none-any.whl built from temporary source, installed --no-index --no-deps into fresh venv; import verified outside checkout, metadata version matches runtime, zero Requires-Dist. Wheel package inventory exactly 12 Python modules and two documentation files; source examples/tests not installed. Public callable parameter names/order and operation/scope documentation checked; examples inert by default with explicit opt-in, no body/key output. Existing six operations, typed models, helpers and security retained; no new endpoints. All six jobs accepted offline; live API and external redistribution not accepted. 1.0.0 candidate only, not published. No application/VPS redeployment required.


## SDK-DFSE-01 — documentation synchronization acceptance (2026-11-30 UTC)

- Approved baseline `988dc594d41db46f0b09cd576c594104be5dc100` / `b57239eabfe2f18c703a21a586cd04510ee412aa`; tested documentation candidate `8327c8da3ebabf6b4a40db7cbeba5cbe9d823d97` / `597538432f1c2b9a822283b78528e74e057966bb`. Exact eight staged Markdown blobs reproduced, all other source blobs/modes unchanged. SDK inventory correction: 30 tracked paths (12 modules, 7 Markdown docs, 8 tests, 2 examples, 1 metadata); portable package still 14 files. No new SDK development phase, version or behavior change.
- [CI #46407055729](https://github.com/vibtoolshq/ReadBox/actions/runs/46407055729) attempt 1 completed SUCCESS at 2026-11-30T11:13:01Z; all six Ubuntu/Windows × Python 3.10/3.12/3.14 job logs show 79/79 tests, 474/474 executions, zero failures or unittest skips, six additional nested portable six-operation fixture executions not counted in 474. Public callable-name/order and six operation/five scope checks, configuration and negative regressions, 14-file portable inventory, package README/MANIFEST presence and inert/invalid example paths PASS. Branch-conditioned Phase05 wheel step SKIPPED (not PASS); prior #46096155541 historical wheel acceptance retained, package-data metadata unchanged. No fresh wheel/sdist build or live API/TLS test.
- Eight documents parsed/rendered with local Markdown parser, five Python fences AST parsed, 49 relative link occurrences / 38 distinct paths verified against exact candidate tree. No full Markdown lint, external link probe, rendered portal, live example, legal clearance or new release signoff. Source-derived configuration defaults/ranges and error behavior reconciled. No secret material or generated artifact in repository.
- Portable consumer README now self-contained for copied or installed package; repository guide owns source installation and testing; raw HTTP examples distinct from SDK environment names; stale planning index corrected. Exact public/runtime source, examples, tests, package metadata, workflow, application/DB/mailserver unchanged. All documented behavior is source-backed or explicitly labeled historical/unverified.
