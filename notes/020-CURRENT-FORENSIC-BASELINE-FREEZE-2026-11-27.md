# ReadBox — authoritative current forensic baseline freeze

**Evidence cutoff:** 2026-11-27 UTC, after EMAIL-API-DOCS-01 synchronization.
**Decision:** scoped implementation/update accepted; formal R-06 stable production release NO-GO.
**Purpose:** immutable inspected source input and evidence-bounded developer/AI handoff. This document supersedes older current-state statements, not historical evidence or governance. No next implementation or live action is authorized.

## 1. Exact source, tested and deployed identities

| Layer | Commit SHA | Git tree |
|---|---|---|
| Frozen inspected source input | d18ce22dbecabc5288b70a51e1400322663999fa | 16f99c23481ad23f8f6ab5a9f27426d43c9e6487 |
| Last operator-observed VPS checkout | 9c3358b8880375e499b4572e0194ba0500bbde94 | 744432597a01315536d471ec93e1ce7e5a446a68 |
| Latest accepted application CI | 649522bbd9eff5e989c14363a052acf00559ec50 | 926f371ab54a7f988382454ee5776952528d3925 |

Fresh GitHub API reads: vibtoolshq/ReadBox refs/heads/main and JILLU-Games/ReadBox plus MdNurnobi-Dev/ReadBox each refs/heads/backup/dns-final-primary-20261119 matched the frozen source SHA/tree 3/3. Backup repositories' own main branches are not synchronization targets.

Git Compare: deployed SHA → frozen source = ahead 1, behind 0, 25 changed paths, exclusively docs/ and notes/. Accepted A04 CI SHA → frozen source = ahead 2, behind 0, 25 net changed paths, exclusively docs/ and notes/. Executable/configuration blobs are unchanged. Do not update VPS solely for documentation. This freeze publication will advance HEAD again through a notes-only commit. Record actual successor SHA/tree from post-publication API readback, never self-reference a guessed hash. Recheck current main and both fixed refs before a new phase.

### Evidence vocabulary and scope
- REMOTE-VERIFIED: fresh ref/commit/tree or file API read.
- SOURCE-INSPECTED: actual source/config inspected; not runtime proof.
- CI-VERIFIED: completed workflow at its own tested SHA, limited to its assertions.
- OPERATOR-OBSERVED: user-provided terminal/screenshot/acceptance; not independent assistant SSH/browser observation.
- HISTORICAL: prior ledger, not new evidence.
- OPEN / NOT RUN / NOT INDEPENDENTLY VERIFIED: do not assert PASS.

Audit used full recursive tree inventory, targeted source/config/CI inspection, governance and subsystem ledgers, previous freeze 019 and reopened exact VPS and docs closure reports. Not a line-by-line audit of every blob, fresh VPS/Cloudflare/R2 scan, dependency rescan, new build/test, independent live delivery/TLS/DNS or restore. No new application CI.

## 2. Repository architecture and inventory

Input tree: 1,261 entries including directories, 972 tracked blobs, untruncated. src 248; tests 89; scripts 26; deployment 37; prisma 13; docs 63; notes 55; reference 391; .github 16 including 13 workflow files. Counts are inventory, not test counts.

| Component | Source anchors and contract |
|---|---|
| Runtime | package.json, Dockerfile, entrypoint.sh, src/app, src/core, src/components; readbox 0.1.0; Node >=22.12.0, Next 16.4.5, React 19.3.0, Prisma ^7.10.1, next-auth ^5.0.0-beta.32 (declared source versions) |
| Database | prisma/schema.prisma, prisma/migrations; exactly one PostgreSQL database, public and mailserver schemas, Compose postgres:16.14-alpine |
| Mail | docker-compose.yml, deployment, scripts/mail/ingest.ts, src/core/mailboxes and messages; inbound SMTP/Postfix → Dovecot LMTP → Maildir → worker → inbox. No public outbound sending/submission, IMAP/POP3 or outbound DKIM signing claim |
| Storage | /var/vmail, domain/local/Maildir/{new,cur,tmp}, /var/lib/readbox/attachments and media; preserve UID/GID, volumes, existing data |
| Auth/setup | scripts/install, src/core/setup, src/core/auth; guarded first admin, session/role policies and forced reset |
| DNS/DKIM | src/core/dns, domain actions/DKIM route, isolated DKIM provisioner; per-domain zone selection, manual mode, encrypted root-only escrow before public key release |
| Backup/restore | deployment/backup-agent, deployment/operations/compose_recovery.py, src/core/backup; managed encrypted age V2, verified R2 receipt, guarded restore/rollback; no privileged web access |
| Update | scripts/install/readbox-update-bootstrap.sh, readbox-guarded-update.sh, readbox-update.sh, scripts/updater/backup_r2_gate.py; fixed three refs, clean fast-forward, verified blobs, V2/R2 and local rollback before Git/Compose |
| Email API | src/core/email-api/{access,contracts,http,service,usage}.ts; five route files under src/app/api/v1; /users/api and /vcon/api |
| Docs | docs/users, docs/dev, docs/dev/email-api, .vibtools/docs.config.json; frozen config and schema |
| License | Root MIT; historical reference/MailStack AGPL provenance previously inspected in 019; distribution/legal clearance remains OPEN |

Nine tracked migration.sql directories: 20261017000000_initial_application_schema; 20261017190000_local_auth_reset; 20261018120000_administrator_profiles; 20261115000000_mailserver_schema_and_roles; 20261116000000_phase1_admin_reset_and_security; 20261116010000_phase2_user_access_policy_inheritance; 20261117010000_postfix_login_identity; 20261120000000_seo01_site_seo_settings; 20261128000000_email_api_access. Ninth migration is applied on the observed VPS; directory timestamp is not a pending schedule. Never edit applied migrations. Current dependency overrides fast-uri 3.1.9 and @prisma/config effect 3.22.1.

## 3. Reconciled phase status

| Workstream | Evidence-bounded disposition |
|---|---|
| R-01…R-06 | 6/6 historical source/CI implementation; formal production release NOT accepted |
| NEXT-01/02 | 2/4 historical bounded source/readiness packages complete; NEXT-03 blocked on independent DNS/TLS/R2 evidence; NEXT-04 not run |
| QIS-01 | Source/CI and prior operator setup evidence; no new installer adversarial audit |
| DOMAIN-AUTO-01, DKIM | Implemented, prior operator domain results; not independent full public DNS/TLS or key recovery |
| MM-01 | Source/CI and prior operator basic manual-domain inbound accepted; full negative/attachment matrix not accepted |
| P-01/BR-03, P-02, P-03/BR-04, PA-01 | Historical source/disposable CI; independent real offsite restoration not run |
| AU-01, AU-PARITY-01, AU-R2-UPDATE-01, AU-R2-BOOTSTRAP-01, OPS-CMD-FIX-01, AU-PRISMA-CLI-01 | Historical scoped source acceptance; guarded host path subsequently exercised, not a new live admin panel auto-update E2E |
| AU-CLI-JOBCTRL-01 | CI success at its source; subsequent guarded updater terminal markers PASS; supplemental audit hang separately recorded |
| SEO-01/02 | 2/2 source/CI, migration present; independent live SEO settings/public indexing not verified |
| EMAIL-API-01 | CLOSED, scoped CI and publication |
| EMAIL-API-02 | CLOSED, scoped CI and publication; no A05 needed |
| VPS-UPDATE-01 | CLOSED, operator browser 8/8 and runtime evidence |
| EMAIL-API-DOCS-01 | CLOSED, static docs checks and 3/3 publication |
| Current baseline freeze | Audit-only; final publication successor requires actual three-ref readback |

Separate workstreams have distinct denominators; no invented global completion percent. Earlier failed attempts remain historical; superseded BLOCKED entries do not restart accepted phases.

## 4. CI evidence and release boundary

Fresh API metadata: all below terminal SUCCESS, attempt 1. Counts and assertion details from accepted ledgers; no new CI executed.

| Run | Tested SHA | Evidence |
|---|---|---|
| [46011011706](https://github.com/vibtoolshq/ReadBox/actions/runs/46011011706) | f26809ae93b65eba6a8d816fb464ed673b596627 | AU-CLI-JOBCTRL-01 16/16, syntax/typecheck/no-live |
| [46015857461](https://github.com/vibtoolshq/ReadBox/actions/runs/46015857461) | 95831b8eede7a33b5d22e1686403b6d91c82cac2 | R06 disposable production images/SMTP-LMTP, dependency audit, encrypted restore/rollback, formal NO-GO |
| [46048889531](https://github.com/vibtoolshq/ReadBox/actions/runs/46048889531) | 67428240c5aca714e689eb692b5f02371529f1c6 | 14 API + 170 unit + 89 UI + 5 PG = 278/278 |
| [46067977842](https://github.com/vibtoolshq/ReadBox/actions/runs/46067977842) | 649522bbd9eff5e989c14363a052acf00559ec50 | 14 API + 2 restore + 170 unit + 93 UI + 5 PG + 1 management/HTTP = 285/285; recovery/build/typecheck/configured lint/audit PASS |

Latest recent run #46067977842 completed 21:10:13 UTC. Separate Phase01 job intentionally skipped; Phase01 regression executed within Phase02. Demo/bypass/missing-db/auth-disabled negatives, management authorization, external HTTP key lifecycle, new/legacy archive and fail-closed rollback passed in isolated CI. Loopback trusted-proxy test not public TLS; legacy fixture not complete historical image. Previously verified sanitized artifact 15231413679, SHA256 f74e8ad5dd91bc4b2f0dfcbd2a360df0d3db642e44ab126f68765ea789eb0c8d. R06 tested source → current input adds Email API and tests; no full current-release R06 rerun.

Actual lint gate scripts/testing/r06-verify-lint-baseline.mjs verifies exactly two historical unused catch err findings in src/core/setup/trusted-operations.ts lines 366 and 386, @typescript-eslint/no-unused-vars. Configured lint PASS is not zero lint findings. Runtime npm audit 0 at accepted CI only. Release API: one published prerelease v0.1.0-rc.1; no stable release in returned list. Main branch metadata protected=false; mandatory protection not established. No new release or tag.

## 5. Last observed VPS (not a fresh host check)

Reopened [VPS-UPDATE-01 closure](https://drive.google.com/file/d/1rgRK3t3664cko5FSHQYyJUPHC7MDrbK1/view). Host vmi3585287, Ubuntu 24.04.5 LTS, /opt/readbox main clean. Previous SHA 54e15ddfce5fd824fab89fdb1e2b3100d0b70dde → deployed 9c3358b8880375e499b4572e0194ba0500bbde94, 19 commits FF. Preflight 22:04:45 UTC: Docker 29.1.3, Compose 2.40.3, 75 GB free, 6.4 GiB available RAM, agent/R2/locks/recovery-image prerequisites PASS. Guarded updater printed AU_R2_UPDATE_HEALTH_PASS and AU_BOOTSTRAP_HEALTH_PASS_MANUAL_ACCEPTANCE_PENDING (unlike November 21 attempt).

Final audit six healthy services postgres/web/worker/postfix/dovecot/dkim-provisioner, live/ready HTTP 200, nine migrations up to date, agent active, 71 GB free. Actual configured HTTPS domains/mailboxes/usage all 401 without key. Operator browser 8/8: admin/user login, Backup/R2 status, both API panels, existing domains/mailboxes/inbox, test inbound. Subsequent screenshot supported API request/approval/key issuance; no authenticated API endpoint response observed.

Managed V2 encrypted backup 1,229,288 bytes created 22:06:14 UTC and remotely verified 22:06:20 UTC; original gate remote streamed SHA256 proof, final receipt re-attestation plus local digest/size. Independent local R05 rollback at 22:06:22 UTC root mode 0600 preserved. Exact private receipt/digest retained in Drive report, not copied to repository. No new remote read, live restore or fresh independent recovery key/master-key custody proof.

Supplemental read-only Prisma status printed up-to-date then CLI/Compose stopped Tl; Ctrl+C failed. New SSH session completed bounded remaining audit. Stuck process cleanup not independently confirmed. Do not confuse supplemental audit with successful bootstrap or reopen old updater automatically. Current source has --interactive=false and stdin /dev/null for guarded Prisma check; supplemental invocation differed. Ubuntu pending security updates/reboot notice and zombies outside scope. No new VPS operation here.

## 6. Email API current contract and docs

| Method and path under /api/v1 | Scope |
|---|---|
| GET /domains | domains:read |
| GET /mailboxes | mailboxes:read |
| POST /mailboxes | mailboxes:create |
| GET /mailboxes/{mailboxUuid}/messages | messages:read |
| GET /mailboxes/{mailboxUuid}/messages/{messageUuid} | messages:read |
| GET /usage | usage:read |

HTTPS full Bearer key; active eligible user, grant, scope, domain intersection, membership and retention. No cookie/query fallback, no admin API. Expiry 1–365 days, max ten active keys, rotation/revocation. Per-user rate/UTC daily quotas and reservation-aware idempotency; 201 create/200 confirmed replay, max JSON 16 KiB. Message list receivedAt nullable, detail timestamp fallback and sizeBytes decimal string. Read does not mark read or mutate counters. No send/delete/raw MIME/attachment download. Intentional successful restore invalidates restored keys and suspends active grants before restart; proven rollback preserves original API state; unproven rollback fails closed.

[Developer guide](../docs/dev/email-api/index.md), [user guide](../docs/users/features/email-api.md), [OpenAPI](../docs/dev/email-api/openapi.yaml), [Postman](../docs/dev/email-api/postman-collection.json). Static checks 6/6 operations, 5/5 scopes, 11 schemas, eight examples, 47 references, 150 links and six Postman mappings. Full external validator, actual import and rendered docs portal NOT RUN. In-app endpoint/test console not implemented by docs phase. Full authenticated live API lifecycle remains unverified. [Docs closure](https://drive.google.com/file/d/1gOP8e5KCdETKgd1LNffEeW4O0ha1jZZL/view).

## 7. Original production readiness blockers (not closed by this freeze)

32 original findings in [001](001-PRODUCTION-RELEASE-BLOCKERS.md); 25 CI-contract verified, seven formally OPEN according to governing ledger.

| ID | Outstanding independent evidence |
|---|---|
| RB-P0-06 | External SMTP→LMTP→Maildir→ingestion→inbox, attachment digest, negative/recovery matrix |
| RB-P1-09 | Trusted web/mail TLS and renewal, applicable DNS/DKIM |
| RB-P1-10 | External MX/A/AAAA/PTR, firewall/provider TCP25 and IPv6 |
| RB-P1-16 | Exact-release CI, staging restart/failure/persistence |
| RB-P2-01 | Actual generated host Nginx config and permissions; source template correction historical |
| RB-P2-07 | Independent custody, retention, offsite restore/rollback and confidentiality |
| RB-P2-08 | Qualified MIT/AGPL provenance/distribution/legal review |

[006](006-VERIFICATION-AND-RELEASE-GATES.md) defines RG-01 through RG-17: RG-01 reconciliation OPEN; RG-02 immutable artifact; RG-03 exact release CI; RG-04 secure env; RG-05 runtime/restart; RG-06 DB least privilege; RG-07 SMTP/LMTP/Maildir; RG-08 public DNS/firewall; RG-09 TLS/DKIM; RG-10 external inbound/attachment; RG-11 negatives/MIME; RG-12 auth/bootstrap; RG-13 failure recovery; RG-14 independent restore; RG-15 observability; RG-16 provenance/advisories; RG-17 human signoff. Original gate definitions unchanged; all 17 unsigned. Scoped operator evidence is not formal release signoff.

## 8. Developer/AI resume instructions

1. Read this freeze, AGENTS.md, AI_INSTRUCTIONS.md, [001](001-PRODUCTION-RELEASE-BLOCKERS.md), [002](002-PRODUCTION-PHASE-ROADMAP.md), [003](003-PHASE-PROGRESS-AND-CHANGE-LOG.md), [004](004-ERROR-HANDLING-INVENTORY.md), [005](005-ACTUAL-IMPLEMENTATION-TRACKER.md), [006](006-VERIFICATION-AND-RELEASE-GATES.md), [018](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md); then relevant subsystem source/tests. Treat 019 and old plans as historical.
2. Re-read all three fixed refs, actual publication SHA/tree, ancestry and scope. Stop on mismatch. Keep deployed vs tested vs published identities separate.
3. Choose only user-requested next work, reproduce named defect/confirm requirement, exact file/section allowlist and acceptance criteria, explicit approval. No repeated closed phase. Potential separate scopes: authenticated live API acceptance, in-app API guide/test UI, docs validator/portal, historical lint cleanup, NEXT-03/04. None authorized here.
4. Preserve UI/UX, auth, one PostgreSQL, applied migrations, volumes, mail, secrets, DNS. One focused bounded verification, one exact diff/security audit, minimal correction and necessary recheck only. No unrelated improvements, repeated builds or unapproved live operations.
5. Record tested SHA/run/results, failures, limitations and final publication separately in approved notes. Canonical via GitHub connector; both backups via one compact single-line Windows CMD; non-force only, independently verify parity. Keep [Drive memory](https://drive.google.com/drive/folders/1GhdnyNxxZn2feB7SYRJ8S_ddhafsLHGn) current. No complete closure claim before actual readback.
6. If explicitly approved for VPS: one consolidated PuTTY stage at a time, single-line, bounded noninteractive execution, verify backup/R2 before update; no repeat/restart/destructive restore merely for verification.

**Exact freeze write scope:** new 020 Markdown; root notes README; email-api README; append pointer to 000. Preserve all historical ledgers, source, tests, migration/config, dependencies and existing deployment. No tag/release or additional CI. This file is a frozen source input, not a moving ref or future authorization.
