# ReadBox — authoritative current forensic baseline freeze

**Snapshot date:** 2026-11-27 (Asia/Dhaka)  
**Document role:** immutable, evidence-bounded development handoff. The frozen *input* commit/tree below remains an immutable reference after this Markdown file is committed.  
**Source authority:** `vibtoolshq/ReadBox:main`; backups are the two named `backup/dns-final-primary-20261119` branches, **not** backup repositories' `main`.  
**Operational decision:** LIVE-VPS-UPDATE-01 accepted for its approved update; **formal R-06 stable production release: NO-GO**.

> **Read this before any new implementation.** Historical `notes/000–018`, subsystem notes and older docs contain dated statements, including old source/mirror identities, statuses and SHA values. Preserve them as evidence for their own dates; do not promote an old sentence marked “CURRENT” to the 2026-11-27 baseline. This freeze does not retroactively mark an original RB finding or formal RG gate PASS.

## 1. Evidence language and audit boundary

| Code | Evidence type | What may be asserted |
|---|---|---|
| `REMOTE-VERIFIED` | Fresh authorized GitHub API readback of concrete ref/commit/tree/file at this snapshot | Exact remote ref and source file content when read |
| `SOURCE-INSPECTED` | File/blob examined at the immutable input SHA | Implementation/path/contract exists; not necessarily exercised in production |
| `CI-VERIFIED` | Completed workflow at its **own** tested commit | Only its tested scenarios; not a test of later notes-only heads or live host |
| `OPERATOR-OBSERVED` | User-supplied PuTTY output, screenshots and explicit acceptance in this project | That observed host/test at the recorded date; not fresh direct host inspection |
| `DOCUMENTED-HISTORICAL` | Older phase or gate notes | Phase-scoped record, not automatically current implementation state |
| `NOT-INDEPENDENTLY-VERIFIED` | Missing external verification | Must not be represented as PASS or production release approval |

This audit used the complete current GitHub Git-tree inventory and targeted inspection of governing notes, current source/config, workflow, package, source licensing, updater and deployment contracts, plus the prior operator transcript. **It is not a line-by-line re-review of every tracked file, a fresh VPS SSH check, current network/DNS/TLS scan, R2 console inspection, new source build, or independent restore.** All such unperformed activity remains explicitly unverified.

## 2. Immutable Git freeze: what was actually verified

### 2.1 Frozen inspected source input — `REMOTE-VERIFIED`

| Exact ref | SHA at audit |
|---|---|
| Primary `vibtoolshq/ReadBox:refs/heads/main` | `acad87d05768f4b61b06d91d904ec6a9f595d073` |
| JILLU `JILLU-Games/ReadBox:refs/heads/backup/dns-final-primary-20261119` | `acad87d05768f4b61b06d91d904ec6a9f595d073` |
| MdNurnobi `MdNurnobi-Dev/ReadBox:refs/heads/backup/dns-final-primary-20261119` | `acad87d05768f4b61b06d91d904ec6a9f595d073` |
| Exact Git tree, all 3 refs | `33c503a52ab1fff77335f541345b593048a7aab7` |

- Primary commit parent: `54e15ddfce5fd824fab89fdb1e2b3100d0b70dde`; parent tree `84691917689ffa7784e2d520963a9b39dabab86b`.
- `acad87d...` is LIVE-VPS-UPDATE-01 **notes-only** closure: exactly eight modified Markdown files under `notes/`, 64 insertions, zero deletions. Independent per-file diff and 3/3 remote SHA/tree readback were recorded at closure.
- Fresh GitHub recursive tree readback of the input returned **1,198 tree entries, not truncated** (entries include directories, not a claim of 1,198 audited source files), with 12 GitHub workflows and 8 tracked Prisma migration directories. The retained `reference/MailStack/` tree is historical/reference material and is not an additional active mailserver deployment.
- Remote `main` is a moving branch; **this input SHA is a frozen evidence anchor, not a claim that branch HEAD cannot advance**. This very document's publication creates a new, documentation-only commit. The **publication commit SHA/tree MUST be obtained from actual post-push GitHub readback**, not invented or embedded self-referentially here; a future coding phase must freeze that newer HEAD separately.
- Do not require or overwrite the two backup repositories' `main` refs. Non-force propagation applies only to the fixed dedicated backups, always after scope and ancestry checks.

### 2.2 Release, version and CI boundary

- Root `package.json`: `readbox` version `0.1.0`; Node engine `>=22.12.0`; Next.js `16.4.5`; React `19.3.0`; Prisma client declared `^7.10.1`. These are **source package contracts**, not a new measured production runtime inventory.
- Primary GitHub release API showed **one published prerelease** `v0.1.0-rc.1`. It is **not** a stable production certification; do not assume any newer stable release or create a tag from this freeze.
- Most recent GitHub Actions run returned by the repository's recent-run readback: [AU-PRISMA-CLI-01 #44844643775](https://github.com/vibtoolshq/ReadBox/actions/runs/44844643775), SUCCESS at `9e0b4a9e8463d3a86a83b156f079e9ffb3296447`: 16/16 focused tests, parser/typecheck/scope/no-live gates PASS. The exact code correction is the guarded updater's Prisma wrapper invocation; **the freeze SHA `acad87d...` was not itself shown as a new CI-tested workflow head**.
- Other useful recorded source-specific CI: [AU-R2 bootstrap #44832329196](https://github.com/vibtoolshq/ReadBox/actions/runs/44832329196) (14/14); [operator-doc fix #44836416395](https://github.com/vibtoolshq/ReadBox/actions/runs/44836416395) (15/15); [R2 updater #44827143074](https://github.com/vibtoolshq/ReadBox/actions/runs/44827143074) (10/10); [SEO-01 #44712027972](https://github.com/vibtoolshq/ReadBox/actions/runs/44712027972) and [SEO-02 #44718103147](https://github.com/vibtoolshq/ReadBox/actions/runs/44718103147) source PASS. Each is evidence **only at its respective SHA**, not a blanket PASS for a future release.
- Current `.github/workflows/r06-production-readiness.yml` explicitly guards `github.repository == 'vibtoolshq/ReadBox'` and uses read-only GitHub permissions; the older note that it still targets only JILLU is **stale for this source input**. A newly completed full R-06 run at the frozen input SHA was **not** observed in the recent-run snapshot. Do not call full R-06 current-HEAD CI PASS without such a run.

## 3. Last observed live operational baseline (separate from Git)

**Evidence date:** 2026-11-21 UTC, operator-provided PuTTY transcript, subsequently recorded in `notes/016` and `notes/003–006`. **No fresh 2026-11-27 VPS login or health probe was performed by this baseline audit.**

| Operational field | Last operator observation | Evidence status |
|---|---|---|
| Host | `vmi3585287` / `173.212.201.250`; Ubuntu 24.04.5 LTS | `OPERATOR-OBSERVED` |
| Checkout | `/opt/readbox`, branch `main`, clean worktree | `OPERATOR-OBSERVED` |
| Deployed application commit | `54e15ddfce5fd824fab89fdb1e2b3100d0b70dde` | `OPERATOR-OBSERVED`, **not** `acad87d` |
| Core services | `postgres`, `web`, `worker`, `postfix`, `dovecot`, `dkim-provisioner` — **6/6 healthy** at the final check | `OPERATOR-OBSERVED` |
| Backup agent | `readbox-backup-agent.service` `active` | `OPERATOR-OBSERVED` |
| Database | PostgreSQL at `postgres:5432`, database `readbox`; **8 migrations found, schema up to date**, `PRISMA_STATUS_EXIT=0` | `OPERATOR-OBSERVED`, read-only status |
| App | `/health/live` and `/health/ready` PASS; `POST_UPDATE_HEALTH_CHECK_PASS` | `OPERATOR-OBSERVED` |
| Manual functional tests | Admin login, dashboard/inbox, existing mail/attachment access, authorized send/receive, logout/re-login | **5/5 USER-CONFIRMED PASS**, not independently repeated here |

### 3.1 Precisely what happened in LIVE-VPS-UPDATE-01

- Root-only pinned bootstrap reported `AU_BOOTSTRAP_VERIFIED_TARGET_STAGED`, `AU_R2_PREFLIGHT_PASS` and `AU_R2_MANAGED_LOCAL_AND_REMOTE_SHA256_PASS`. The existing agent gate reported a fresh managed V2 encrypted archive create/verify/upload with remote-streamed SHA-256 readback and durable receipt; the private object identifier/recipient/key were intentionally not exposed. This is **logged success-marker evidence**, not a new independent R2 API audit.
- Existing R05 rollback snapshot reported `R05_ENCRYPTED_BACKUP_PASS` and `QIS01_ENCRYPTED_PRE_UPDATE_BACKUP_READY`; then non-force Git fast-forward `9c3d99d...` → `54e15dd...`, image build and `QIS01_SAFE_COMPOSE_UPDATE_COMPLETED` succeeded.
- The **original last automatic Prisma-status process did not finish normally**: `timeout`/Docker Compose CLI processes showed stopped `Tl` state, and markers `AU_R2_UPDATE_HEALTH_PASS` and `AU_BOOTSTRAP_HEALTH_PASS_MANUAL_ACCEPTANCE_PENDING` were **NOT printed**. Root cause is **not conclusively proven**. The user inspected exact PIDs/process group and stopped only the hung verification process, **not** application containers; no second updater/backup was run.
- Separate bounded read-only verification used `timeout --foreground`, `docker compose exec -T --interactive=false`, redirected stdin and `SKIP_MIGRATIONS=true` via `./readbox-start.sh`. Prisma returned **8 migrations up-to-date, exit 0**. Separate six-service, agent, repository cleanliness and private application readiness checks returned PASS. **These recover operational acceptance; they do not retroactively manufacture the missing original automatic markers.**
- The user explicitly accepted all five manual functional checks. Thus **LIVE-VPS-UPDATE-01 operationally CLOSED for the authorized update only**. No live destructive restore, isolated host-loss recovery, audited credential custody, DNS mutation, stable release or tag was part of this closure.
- A newer **notes-only** remote SHA is deliberately not a VPS application update. **Do not pull `acad87d` (or the freeze publication commit) onto the VPS merely to equalize documentation HEAD.**

## 4. Architecture and feature truth at the frozen source

### 4.1 Non-negotiable architecture

- **One** authoritative PostgreSQL database for ReadBox application and database-backed mailserver management; Prisma ORM; application `public` and mailserver `mailserver` schema boundaries. No new MariaDB/MySQL/SQLite or second production database. Message bodies/attachments and canonical Maildir are filesystem-backed.
- Current source has Docker Compose services for PostgreSQL, web, worker, Postfix, Dovecot and isolated DKIM provisioner. Production-facing SMTP is an **inbound-only** architecture; source and operator evidence do not authorize claims of outbound SMTP submission, active outbound DKIM signing, public IMAP/POP3, or multi-tenant open relay.
- Web container must never receive root, Docker socket or writable host root. Privileged backup/restore, updater and DKIM escrow actions remain delegated to guarded host agents, least-privilege Unix IPC and maintenance locks. Preserve UID/GID, Maildir and volume ownership contracts.

### 4.2 Implemented / evidenced subsystems (do not confuse evidence levels)

| Subsystem | Frozen source or previous CI | Actual live/evidence limit |
|---|---|---|
| Quick installer / browser first admin (QIS-01) | Existing protected installer, one-time activation and Admin account flow | Prior host installation/operator tests; no new adversarial bootstrap audit today |
| Accounts, Admin, Inbox and worker | Existing code/UI/routes and focused CI; user 5/5 operational tests | Full authorization/recipient/MIME/outage matrices not independently accepted |
| DOMAIN-AUTO-01 / DNS | Per-domain Cloudflare zone selection, guarded MX/A/SPF/DKIM/DMARC additive publish/readback, fail-closed conflicting owner, escrow gate in `src/core/dns/**` | Prior operator automatic-domain results, **not** universal live DNS/TLS/DKIM signer certification |
| Manual Mode / other Cloudflare account | Manual checkbox, no auto publishing when ON, in-zone-only A/AAAA export guard; source and UI tests | Two domain inbox deliveries operator-observed, but exported file/authoritative DKIM TXT not independently validated |
| DKIM escrow | Root-only encrypted age/R2 broker receipt required before public-key release; private key outside web | No signed independent key-recovery / remote-loss disaster-recovery acceptance |
| Backup/R2 and BR-04 | Hashed dependency packaging, verified encrypted managed V2 backup, R2 gate, guarded restore/test UI and encrypted rollback/source CI | **Actual fresh V2 and R2 receipt PASS in last operator update**, but real *restoration* on an independent host NOT RUN |
| System updates | Pinned 3-ref preflight, clean checkout, non-force FF, encrypted pre-update backup, Docker rebuild and service/app/Prisma check | Live update operationally accepted after *separate* CLI recovery verification; automatic Prisma job-control exception OPEN |
| SEO-01 / SEO-02 | Two implementation phases source+CI verified; SEO settings, optional page metadata, branded public copy, robots/sitemap/manifest | Production SEO migration status covered only by 8-migration Prisma status; actual Admin SEO save and external search-engine crawl **not separately verified** |
| Documentation | Vib Docs/`.vibtools/docs.config.json` and user/developer reference trees present | Documentation build/public indexing not newly tested here |

**Source reconciliation verified today:** `deployment/templates/nginx/app.conf.tpl` now contains `readbox_web`, `READBOXTLS` and `/var/log/readbox`. Some 2026-11-19 ledger text naming `vibmail_web`/`VIBMAILTLS`/`/var/log/vibmail` describes an **older SHA**, not the current template. This source correction alone does not close formal RB-P2-01 without generated-host configuration/permission acceptance.

## 5. Formal production readiness: immutable blocker and gate IDs

### 5.1 Original 32-finding register

The existing governance ledger reports **32 original findings = 25 CI-contract verified + 7 formally OPEN**. Keep those IDs and their evidence rules; do not silently mark them closed on the strength of one user-observed successful update.

| OPEN original ID | Outstanding independent acceptance / nuance |
|---|---|
| `RB-P0-06` | Full externally observed SMTP → LMTP → Maildir → ingestion → inbox, attachment digest, negative cases and recovery |
| `RB-P1-09` | Trusted web/mail TLS/renewal and DNS/DKIM applicability; inbound-only is **not** outbound signing |
| `RB-P1-10` | Independent provider/public MX/A/AAAA/PTR, firewall, port 25/IPv6 reachability |
| `RB-P1-16` | Fresh exact-release CI + controlled staging restart/failure recovery and persistence |
| `RB-P2-01` | Legacy/host-mode Nginx generated-config and ownership verification; *current template source names already corrected* |
| `RB-P2-07` | Independent key custody, encrypted offsite retention, recoverability, disposable restore/rollback of DB/Maildir/attachments/ACL |
| `RB-P2-08` | Qualified MIT/AGPL source/reference provenance, distribution/artifact inventory and legal review |

**License boundary — directly inspected:** root `LICENSE` = MIT; `reference/MailStack/LICENSE` = AGPL-3.0 text; `reference/MailStack/NOTICE.md` describes AGPL-3.0-or-later reference project. Reference inclusion, `.dockerignore` and package distribution are **not** a substitute for qualified provenance review.

### 5.2 Seventeen formal R-06 release gates

`RG-01..RG-17` are retained **without renaming or redefinition**. For handoff, group them only as an index: `01` finding reconciliation; `02–03` immutable artifact/current full CI; `04–07` secure runtime/DB/mailserver; `08–09` independent public DNS/TLS; `10–11` full inbound and rejection/MIME; `12–13` auth and failure recovery; `14` independent offsite restore; `15` observability; `16` provenance/advisories; `17` qualified human sign-off.

**No complete independently signed 17/17 release evidence set exists in the inspected ledger. Formal R-06 production release = NO-GO.** Previously observed individual operational PASS facts can be submitted to their respective gate later; they do not automatically become accepted formal RG statuses.

## 6. Roadmap reconciliation — keep phase families separate

- Original source-hardening `R-01…R-06`: **6/6 implementation phases CI-verified historically**; R-06 **formal live release acceptance NOT complete**.
- Backup/restore `P-01/BR-03`, `P-02/host packaging`, `P-03/BR-04` and `PA-01`: source/disposable CI work documented completed in `notes/backup-restore/003–007`. This must not be described as a completed **real disaster-recovery restore**.
- `QIS-01`, `DOMAIN-AUTO-01`, `MM-01` and `SEO-01/SEO-02` are separate scoped workstreams. Their source/live test scopes are **not** the original 17 formal release gates.
- `NEXT-01…NEXT-04` are the old four bounded release-readiness work packages in `notes/002`. Old dated rows contain changing counts (0/4, later 2/4) and some issues already corrected in source. **Do not use these dated counts as a newly audited four-package closure verdict.** Today 3/3 fixed-ref parity is verified, Primary R06's repo condition and Nginx template names are corrected, but provenance/actual Nginx host acceptance, independent NEXT-03 DNS/TLS/R2 custody, NEXT-04 staged restore/mailflow and formal 17-gate GO remain unverified/OPEN.
- **NEXT action is not automatically a live phase.** Choose one narrow issue, freeze the then-current SHA/tree and get explicit file/operation Scope Lock before editing or deploying.

## 7. Outstanding engineering issue and safe next-phase candidates

**AU-CLI-JOBCTRL-01 — unimplemented at this freeze (recommended first narrow fix before another guarded host update).**

- Operator reproduction: final Prisma check stopped Docker/Compose client group and withheld automatic success markers despite healthy services.
- **Exact currently observed source:** `scripts/install/readbox-guarded-update.sh:149–152` invokes `timeout 60 docker compose ... exec -T -e SKIP_MIGRATIONS=true web ./readbox-start.sh node ... migrate status >/dev/null`. It **does not** explicitly set `timeout --foreground`, `docker compose exec --interactive=false` or `</dev/null`. This is a **plausible terminal/job-control cause, not yet a proven exclusive RCA**.
- **Scope-discovery proposal only — NOT approval:** narrow migration-status process invocation in that shell script; focused mock regression in `tests/integration/au-r2-guarded-update.test.mjs`; CI trigger only if necessary; tightly scoped phase notes. Prefer one disposable positive/negative verification and exact diff/security audit; avoid change to DB migration code, backup/R2 agent, web/worker/Prisma configuration, mailserver, UI, secrets or live volumes. Never automatically rerun last production update to “test” this.
- Alternate work, only under its own approval: verify remaining release blockers `NEXT-03` and `NEXT-04` using separately named disposable domain/zone, authorized staging host, independent recovery key custody, test sender/recipient and signed gate evidence. Do not repurpose existing customer domains as test fixtures.

## 8. How a future developer or AI agent must resume

1. **Read in order:** this file → `AGENTS.md` and `AI_INSTRUCTIONS.md` → `notes/001`, `notes/002`, `notes/003–006`, `notes/016`, `notes/018` → only the relevant subsystem's `notes/**` and actual source/test/CI files. Treat dated older “CURRENT” headings as historical unless corroborated at the new SHA.
2. **Read-only freshness check:** independently fetch Primary `main` and both named dedicated backup refs, their full 40-hex commit SHA, tree and ancestry; stop at any mismatch. Confirm the baseline **publication successor SHA** externally; do not assume this immutable input SHA is still moving `main`.
3. **Separate source and host**: record (a) immutable *inspected source*, (b) *tested CI candidate* with run ID, (c) *Git publication HEAD*, (d) *last deployed VPS HEAD* with UTC timestamp, and (e) *manual acceptance observer*. Never conflate the five.
4. Compare input → new HEAD exact changed paths and executable blobs. If only documentation advanced, record it; if source changed, **do not reuse old code-line anchors or CI PASS as new verification**. Reopen actual files and perform a bounded fresh audit.
5. Before any patch: obtain a phase-specific **literal file allowlist and protected areas**, test/negative-case targets and explicit approval. No blanket authorization from this baseline file. One grouped minimal patch → one focused disposable CI → one exact scope/secret/security audit; at most one narrowly necessary failure recheck per `AGENTS.md`.
6. After verified source work, record tested SHA and status in the relevant phase notes; publish via **non-force** git and independently reread Primary and both dedicated backup exact SHA/tree. Do not touch backup repo `main`, force-push, rewrite history or silently resolve permissions.
7. Production actions (SSH, R2/DNS write, backup restore, live mail sending, update, deployment, tag/release) need separate explicit authorization, private key custody and reversible plan. **No default auto-rollout or second backup/upgrade cycle.**
8. At phase end return one concise ledger: `INPUT / TESTED / PUBLISHED / DEPLOYED` SHA, exact changed paths, CI PASS/FAIL, user/manual verification, remaining original RB and RG gates, safely rolled-back or untouched resources, next scoped approval. Failures remain OPEN/BLOCKED with honest provenance.

### Safe read-only reference commands for next operator (do not run write commands from this doc)

~~~bash
# On an authorized Git-capable machine:
git ls-remote https://github.com/vibtoolshq/ReadBox.git refs/heads/main
git ls-remote https://github.com/JILLU-Games/ReadBox.git refs/heads/backup/dns-final-primary-20261119
git ls-remote https://github.com/MdNurnobi-Dev/ReadBox.git refs/heads/backup/dns-final-primary-20261119
# If using an already authenticated, clean checkout:
git rev-parse HEAD
git status --porcelain
git diff --name-status <approved-input-sha>..<candidate-sha>
~~~

## 9. Sources of record and explicit limitations

- [Original findings](001-PRODUCTION-RELEASE-BLOCKERS.md); [remaining release roadmap](002-PRODUCTION-PHASE-ROADMAP.md); [phase progression](003-PHASE-PROGRESS-AND-CHANGE-LOG.md); [error ledger](004-ERROR-HANDLING-INVENTORY.md); [feature tracker](005-ACTUAL-IMPLEMENTATION-TRACKER.md); [17 RG ledger](006-VERIFICATION-AND-RELEASE-GATES.md).
- [Operator live evidence](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md); [phase execution rules](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md); [backup/restore evidence](backup-restore/007-VERIFICATION-AND-PRODUCTION-GATES.md); [Manual Mode](manual-mode/006-VERIFICATION-AND-ACCEPTANCE-GATES.md); [SEO phases](seo-discovery/003-PHASE-PROGRESS-AND-CHANGE-LOG.md).
- Source configuration and runtime paths at this document's inspected commit: `AGENTS.md`, `AI_INSTRUCTIONS.md`, `package.json`, `docker-compose.yml`, `prisma/migrations/**`, `.github/workflows/r06-production-readiness.yml`, `deployment/templates/nginx/app.conf.tpl`, `scripts/install/readbox-guarded-update.sh`, `docs/DOMAIN-AUTOMATION.md`, `docs/ADMIN-SYSTEM-UPDATE.md`, root and reference license files.
- Verified GitHub repository `main` + fixed backup branch refs are the source-of-truth for Git. User-supplied PuTTY transcript is the source-of-truth for last **observed** host results, not independent ongoing monitoring. The oldest notes and previously frozen SHA/trees remain intact and correctly historical.
- **Stop conditions:** source/backup mismatch; dirty or changed input; missing authorization; attempted production restore or DNS/R2 mutation under a docs-only plan; skipped/failed CI; secret disclosure; unsupported release claim; or new runtime evidence contradicting this snapshot. Record the discrepancy before action.

**Freeze verdict:** source/mirror Git input **3/3 MATCH**; live update **previously operator-accepted** at deployed `54e15dd...`; automated updater CLI suspension **OPEN**; original release finding set **7 OPEN**; complete formal **RG-01..17 NO-GO**. This is a professional handoff snapshot, **not a production certification or a guarantee about unobserved future state**.
