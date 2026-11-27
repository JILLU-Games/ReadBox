# 003 — Phase Progress & Immutable Change Log

> **Latest MM-01 backup status (2026-11-20):** Two dedicated backup refs matched Primary exactly at `405bb16e9d8e46f544d608d6754e84eb0700b309` (2/2 VERIFIED). This new notes-only successor must be synchronized separately before final exact-SHA closure. See the 2026-11-20 addendum at the end; earlier planning/BLOCKED entries are historical snapshots.

> **LATEST MANUAL MODE PLANNING (2026-11-19):** New one-feature Manual Mode Phase-01 is **PLANNED 0/1, remaining 1/1**, not implemented. Prior mailiq.shop / softlo.com / mailvib.com automatic Gmail receipt is user/operator-recorded, not freshly executed. Current source freeze 2f1d16b2cd373cd332e79ddae2ef771deaf52928. Phase ledger and future completion template: [manual-mode/003](manual-mode/003-PHASE-PROGRESS-AND-CHANGE-LOG.md). No live DNS/R2 or UI patch performed in documentation planning.


> **LATEST AUTHORITATIVE RECONCILIATION — 2026-11-19.** **Source freeze (2026-11-19 Asia/Dhaka):** authoritative `vibtoolshq/ReadBox/main` 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f; tree `f82b07b6e0770850edd3431f041d5162848d442a`. Last full disposable Primary R06 CI ran against executable code 4d0b124af57c8d407bf609540b8b8b7a69a479b5: [run #44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742), SUCCESS. Compare 4d0b124af57c8d407bf609540b8b8b7a69a479b5..6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f: **one documentation-only commit changing notes/003–006**, no executable change. At freeze time both dedicated backup refs `backup/dns-final-primary-20261119` matched 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f (2/2); backup repositories' separate `main` branches did not. **This new notes-only commit will advance Primary HEAD beyond the freeze; do not claim backup parity at that new HEAD without a new remote readback.** Historical source snapshots below are preserved and must not be mistaken for current source. Production remains **NO-GO**: 32 original findings, 25 CI-contract verified and 7 OPEN; 17 independently accepted production gates not evidenced. Historical R-01–R-06: 6/6 CI implemented. NEXT-01 and NEXT-02: 2/4 completed; NEXT-03 and NEXT-04: 2/4 pending. Detailed, immutable code excerpts and line links: [017](017-CURRENT-FORENSIC-PATCH-REFERENCES-2026-11-19.md); executable step/closure contract: [018](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md). Earlier dated statements are retained as history, not latest status.


> **CURRENT PRIORITY / 2026-11-19:** Primary `vibtoolshq/ReadBox` inspected SHA `3dfac11f46165c262c3dc5ddb7e82563a56f9a7f`. Historic R-01–R-06 **6/6 source implementation CI-verified**. Remaining **NEXT-01–NEXT-04 = 0/4 accepted**, 7 original release findings OPEN, formal production NO-GO. **NEXT-01 backup parity** is blocked by write authorization; not yet closed. Historical log/scoreboard below refers to its historical phase contract. See current progress ledger at the end.


**Frozen baseline:** `e28886e5e0f7a155cd64e23bc8ee8f6668d6699c` · **Log initialized:** 2026-11-17 · **R-01 through R-06 IMPLEMENTATION VERIFIED (CI); 6/6 implementation scopes done, final live acceptance BLOCKED.**

## Scoreboard

| Metric | Actual value |
|---|---|
| Total ordered phases | **6** |
| Completed / verified | **6/6 (CI implementation only)** |
| In progress | **0 implementation phases; live acceptance not authorized** |
| Remaining | **0/6 implementation phases; external acceptance gates OPEN** |
| Blocked | **R-06 live staging/release acceptance NOT RUN; production NO-GO** |
| Original forensic findings | **32** |
| Findings verified closed | **25 (CI contract; not live VPS)** |
| Findings OPEN | **7** |
| Next implementation phase | **None (exactly 6/6 implemented); separate staging approval and scope exceptions needed** |
| Final release | **NO-GO** |

## Ordered phase ledger — no results invented

| Phase | Findings | Next feature/bugfix scope | State | CI evidence URL | Source SHA | Mirror SHA |
|---|---:|---|---|---|---|---|
| R-01 | 7 | Production/dev Compose selection; standalone/Coolify secrets; URL-safe DB auth; reproducible image/deps and advisory audit; accurate quick-start documentation. | VERIFIED CLOSED (CI) | https://github.com/JILLU-Games/ReadBox/actions/runs/44093204590 | `113663cdabacf1460af5b06a334d99ab3db833c2` | mirror verification pending |
| R-02 | 4 | Single-DB virtual SQL routing with least privilege, migration parity, Maildir owner/UID/GID/ACL consistency. | VERIFIED CLOSED (CI; RB-P2-04 exception) | https://github.com/JILLU-Games/ReadBox/actions/runs/44102834169 | `b6ab76119a31f9bf4e81b3990a5fcc6d802a6892` | final ref equality to be verified on mirror |
| R-03 | 6 | Supported Postfix/Dovecot installation/integration, port and socket contract, documented DNS/TLS/DKIM boundaries; inbound-only vs other capabilities explicit. | CI IMPLEMENTATION VERIFIED CLOSED; public TLS/port gates OPEN | https://github.com/JILLU-Games/ReadBox/actions/runs/44107205810 | `d0f3272ea298de012da83c6f01b588fa0513d1da` | final mirror SHA to confirm |
| R-04 | 6 | First admin setup, consistent user/admin source, worker heartbeat and readiness gates, actionable errors for outages and recovery. | CI VERIFIED CLOSED | https://github.com/JILLU-Games/ReadBox/actions/runs/44112634511 | `88e57e2e81dc07a8f91b07f448df85e51d58e429` | final mirror SHA verification pending |
| R-05 | 6 | Container-aware and host-aware backup/restore, secret protection, downtime consistency, UID/ACL restore, updater repo correctness and rollback. | CI IMPLEMENTATION VERIFIED CLOSED; 2 owned findings OPEN | https://github.com/JILLU-Games/ReadBox/actions/runs/44121121316 | `a55ec82bb2f58804e910427c66ff6352cd5c14c6` | final mirror SHA pending |
| R-06 | 3 | Final GitHub CI and separately approved staging VPS evidence: real inbound mail, DNS/TLS, runtime integration, negative tests, backup/restore, licensing and formal GO/NO-GO. | CI IMPLEMENTATION VERIFIED; live acceptance BLOCKED, 3 owned findings OPEN | https://github.com/JILLU-Games/ReadBox/actions/runs/44127481624 | `807ca9f38adb02db2a8b73dc0901fce23ee5e63a` | final mirror SHA pending |

## Scope Lock enforcement on every phase

- Record original baseline/current HEAD and compare **all changed paths** with `002` allowlist; deny unrelated changes even if convenient.
- Keep **existing UI/UX, layout, pages, auth rules, business feature behavior, mail data, user accounts and previous migrations** unchanged outside approved findings.
- For shared files, list changed line/range and reason; avoid wide refactors.
- One focused CI run per phase on its actual candidate SHA; do not reuse a prior run or claim future validations passed.
- On an approved phase close: update this log, error handling inventory `004`, actual working features `005` and release gates `006`. Record exact tested/pushed SHA and matching mirror SHA.
- A blocked or failed phase stays OPEN, with blockers; do not automatically start the next.

## Append-only phase completion template

Copy this after a **separately authorized** R-XX implementation; never fill it before testing:

```markdown
### R-XX — [Title] — [YYYY-MM-DD HH:mm Asia/Dhaka]
- State: NOT STARTED / IN PROGRESS / BLOCKED / VERIFIED CLOSED
- Start baseline and current parent SHA:
- Finding IDs closed/remaining:
- Exact allowed paths and changed file list:
- Changed behavior (verified; not anticipated):
- Existing UI/UX/auth/features preserved (test/proof):
- Negative/error handling checks (004 IDs):
- Actual working feature delta (005 IDs):
- One focused CI run URL/job/tested SHA and pass/fail:
- Production/live evidence vs only CI:
- Data/migration compatibility and rollback evidence:
- Source commit/push SHA:
- Target fast-forward and identical tree SHA:
- Completed: N/6; remaining: 6-N; next phase:
- Release verdict and open blockers:
```

## Date-stamped record

**2026-11-17 — Planning/docs only:** the source/target baseline was reconciled, all 32 existing forensic issues assigned to exactly six phases, and this initial progress ledger created. **No bugfix, app behavior change, runtime test, live installation, commit for an implementation phase, or release GO has occurred.**

### R-01 — Deployment foundation — 2026-11-17

- **State:** VERIFIED CLOSED (CI); **completed:** 1/6; **remaining:** 5; **next:** R-02.
- **Code SHA:** `113663cdabacf1460af5b06a334d99ab3db833c2`. **Findings:** RB-P0-01, RB-P1-01, RB-P1-02, RB-P1-14, RB-P1-15, RB-P2-03, RB-P2-09.
- **Implemented:** production Compose made default by renaming dev file; safe DB password URL encoding including `%`, `@`, `#`; auth/database secret length guards; single lockfile Docker runtime and immutable Node base digest; Next.js 16.4.5, fast-uri 3.1.9; correct README and user-requested AGENTS.md workflow policy.
- **Proof:** https://github.com/JILLU-Games/ReadBox/actions/runs/44093204590 (focused corrected Docker/runtime, current production npm audit) and https://github.com/JILLU-Games/ReadBox/actions/runs/44092311120 (full original app regression pass). Last correction altered only Dockerfile encoding, its targeted contract test, temporary CI workflow.
- **Preserved:** all `src/`, application UI/UX/layout, user/business logic, existing migrations, Postfix/Dovecot files and data. **Live VPS and SMTP:** NOT RUN; production NO-GO.
- **Mirror:** final SHA equality verified separately after the documentation commit; no release/tag deployed.

### R-02 — Single PostgreSQL / Maildir identity — 2026-11-17

- **Status:** Implemented and focused CI PASS; formal phase closure BLOCKED by `RB-P2-04` because `src/core/health/snapshot.ts` is not R-02 allowlisted. Completed/closed phases remain **1/6**; **5 remain** including R-02.
- **Code commit:** `e1efdbd0b0380a94152947f7be47eb17c5c8d70c`. **Verified CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44099280332. Seven migrations applied twice (second no-op), virtual domain/mailbox/alias responses, invalid/disabled negatives, insufficient privilege negatives, unit/schema and Maildir POSIX checks.
- **Fixed/verified contract:** `RB-P0-03`, `RB-P0-04` and `RB-P1-08` at isolated CI level. Migration parity helper also verified, but the production readiness endpoint still does NOT enforce missing expected migrations (`RB-P2-04 OPEN`).
- **Unchanged:** existing `src/app/`, `src/components/`, auth, UI/UX, original Prisma migrations, mailbox data and unrelated app code. No VPS or external Postfix/Dovecot test.
- **Next decision:** authorize precise health-readiness scope exception or explicitly reassign `RB-P2-04` to R-04 before satisfying R-03 prerequisite. **Overall production NO-GO.**

### R-02 final closure — explicit readiness exception — 2026-11-17

- **Final status:** VERIFIED CLOSED (CI); **completed 2/6, remaining 4**; next phase **R-03** only after separate authorization.
- **Last code SHA:** `b6ab76119a31f9bf4e81b3990a5fcc6d802a6892`. **Focused CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44102834169. Existing R-02 SQL/database CI: https://github.com/JILLU-Games/ReadBox/actions/runs/44099280332.
- **New actual fix:** `src/core/health/snapshot.ts` now validates complete expected Prisma migration history using the existing R-02 helper; pinned seven existing migrations and auto-discovers later checked-in migrations. Missing, unfinished or query-error history returns `not_ready`.
- **Changes permitted by explicit user exception:** only health snapshot plus `tests/admin/phase6-settings-update-health.test.ts` and new `tests/admin/r02-readiness-parity.test.ts`; no UI, auth, app routes, other backend behavior or migration edits. Focused branch audit PASS.
- **Progress:** R-01 7 and R-02 4 findings CI verified = **11/32**; **21** other audit findings OPEN. Live VPS, SMTP/LMTP, DNS/TLS, backup/restore and release not tested. **Production NO-GO**.
- **Final exact mirror:** verify source and target `main` ref/tree SHAs after committing this note; CI run alone is not mirror proof.

### R-03 — Inbound Postfix SMTP → Dovecot LMTP → Maildir — 2026-11-17

- **State:** CI implementation VERIFIED CLOSED. **Completed phases:** 3/6; **remaining:** 3; **next:** R-04 only after separate approval. **Production release:** NO-GO.
- **Tested code commit:** `d0f3272ea298de012da83c6f01b588fa0513d1da`; **one completed focused CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44107205810. Previous run failed only new static test regex escaping and was corrected without app feature changes.
- **Proven in disposable CI:** fresh PostgreSQL+web/worker runtime, restricted SQL role provision, opt-in Postfix/Dovecot build/start, Postfix/Dovecot lint, SMTP STARTTLS, nonlocal relay reject, invalid local recipient reject, correct delivery to a Maildir file on UID/GID 1001, missing TLS material startup rejection, persisted Postfix queue and exact 13-branch-path audit.
- **R-03 findings:** `RB-P0-02`, `RB-P0-05`, `RB-P2-05`, `RB-P2-06` CI verified; `RB-P1-09`, `RB-P1-10` still OPEN for trusted public TLS, DNS/MX/PTR/port 25/provider/firewall/IPv6 real VPS validation in R-06. **Overall 15/32 CI verified; 17 OPEN.**
- **No out-of-scope changes:** no `src/**`, UI/UX/routes, auth/business logic, database schema/migration, mail data or public DNS mutations. No live VPS or production release. Temporary CI workflow excluded from published source main.
- **Mirror:** final exact source/target SHA and tree equality recorded by git ref verification after docs commit.

### R-04 — First admin/operator parity and fail-closed app/worker readiness — 2026-11-17

- **Status:** CI VERIFIED CLOSED. **Completed:** 4/6; **remaining:** 2 (R-05, R-06); **next:** R-05 only after user approval. **Production release:** NO-GO.
- **Tested code SHA:** `88e57e2e81dc07a8f91b07f448df85e51d58e429`. **Successful focused CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44112634511. Previous necessary retries addressed CI-only mock UI environment and a 1-ms future heartbeat fixture; the final CI reran successfully without any UI feature edits.
- **Implemented:** manual production-only one-time `admin_accounts` bootstrap with random unusable password and forced reset-token activation; duplicate/admin identity rejection; setup inspector counts the same active superuser source; initially failed ingestion records a degraded heartbeat before exit; app snapshot requires production heartbeat even when env toggles false; unavailable DB, missing/symlink storage, stale/degraded/unknown/future heartbeat fail closed; worker Docker healthcheck validates full application readiness; web liveness separated to avoid deadlock; mailTransport remains explicitly unverified.
- **Proof:** all schema/type/backend tests, UI **70/70**, Next build and real isolated PostgreSQL bootstrap-once/duplicate/inspection and 11-branch-path audit PASS. No production interactive operator CLI, actual SMTP/LMTP outage recovery, VPS or release executed.
- **Scope unchanged:** no login UI/layout/colors, auth credential policy, app routing, unrelated feature, Prisma migrations/schema, Postfix/Dovecot templates or user mail data modification. Temporary CI workflow excluded from published code.
- **Original findings:** R-04's six CI-closed => 21/32 CI verified; 11 other findings remain OPEN, including R-03 external TLS/DNS/VPS gates. Mirror target fast-forward exact final SHA/tree verification after notes commit.

### R-05 — encrypted Compose PostgreSQL/Maildir snapshot, restore, and automatic rollback — 2026-11-17

- **State:** CI IMPLEMENTATION VERIFIED CLOSED; **5/6 phases completed**, **1 remaining (R-06)**. **Production release:** NO-GO. **Code commit:** `a55ec82bb2f58804e910427c66ff6352cd5c14c6`; **focused CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44121121316.
- **Tested against disposable Compose containers:** PostgreSQL 16 (both `public` and `mailserver` schemas), web/worker and Postfix/Dovecot stand-ins sharing named Maildir/attachments/media/queue volumes. Age public-key encrypted artifact mode 0600, no plaintext config, snapshot manifest SHA-256, restoration of DB+Maildir+attachment+media+Postfix queued file and numeric UID/GID 1001 plus real POSIX ACL. Post-database-apply failure injection triggered **R05_PROVEN_POST_DATABASE_APPLY_AUTOMATIC_ROLLBACK_PASS** and confirmed DB+Maildir prestate; ciphertext tampering refused before mutation. Previously running services restarted; SMTP downtime during backup explicitly disclosed.
- **Existing regressions:** Prisma validation, TypeScript, backend/unit contracts, UI **70/70**, Next.js build, Bash/Python syntax, static operations tests PASS. Exact 14-path branch Scope Lock audit PASS; 13 published paths within R-05 allowlist, temporary CI workflow excluded.
- **CLI and user-facing UI:** no route, UI, auth, schema, Maildir data or Postfix/Dovecot runtime change; production update repo canonicalized while explicit dev test overrides preserved. Host/systemd rollback/upgrade logic was syntax/static verified only, not run on VPS.
- **Findings:** CI-verified `RB-P1-11`, `RB-P1-12`, `RB-P1-13`, `RB-P2-02`; **OPEN** `RB-P2-01` (legacy Nginx and template filenames outside scope), `RB-P2-07` (real offsite retention/rotation/key custody and live VPS/host restore). Project **25/32 verified, 7 OPEN**; public DNS/TLS/SMTP and real release still NO-GO.

### R-06 — Final consolidated read-only CI / production GO-NO-GO — 2026-11-17

- **State:** All **6/6 implementation scopes** are CI verified; R-06 mandatory **live staging acceptance remains BLOCKED/NOT RUN** pending independent user approval. **Original findings:** 25/32 CI verified, **7 OPEN** including R-06-owned `RB-P0-06`, `RB-P1-16`, `RB-P2-08`; **17/17 live staging release gate checks not accepted**, formal **NO-GO**.
- **Tested source SHA:** `807ca9f38adb02db2a8b73dc0901fce23ee5e63a`; **successful focused CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44127481624. Clean npm install, Prisma validate, full backend/70 UI regression, Next build, production npm audit, guarded ephemeral PostgreSQL 16 auth/migrations, disposable production web/worker/Postfix/Dovecot startup, loopback STARTTLS→LMTP→Maildir and reject tests, age encrypted backup/restored UID/ACL and post-DB-apply forced rollback, strict provenance/17-gate negatives and 11-path Scope Lock audit PASS. One bounded SMTP greet startup readiness wrapper was added in R-06 allowed scripts; R-03 mailserver source unmodified.
- **Lint debt:** exactly two pre-existing R-04 unused `catch (err)` violations at `src/core/setup/trusted-operations.ts:366,386`; source excluded **only** from final R-06 lint invocation and validated by strict baseline, no app source edit. **Full-tree lint is not clean.** A prior CI test attempt failed on newly added JS globals; new R-06 code fixed. Another attempt showed a disposable SMTP greeting startup race; bounded startup probe fixed without modifying R-03.
- **Documentation:** release governance, staged acceptance runbook, MIT-vs-AGPL provenance inventory, README/Security warnings, R-06 release gate/negative scripts. Workflow is **read-only with no deploy/tag/release**, and produced expected `R06_PRODUCTION_NO_GO`, `R06_FINDINGS_OPEN=7`, `R06_LIVE_GATE_PASS_CLAIMS=0/17` markers.
- **Preserved:** src UI/UX/auth, migrations, mailserver/SMTP engine, historic LICENSE/NOTICE, actual Maildir/DB data, public DNS/VPS untouched. **No production GO.** Next action is separate explicit authorization for staging acceptance, not an automatic seventh phase.

## QIS-01 — Auto Quick Installer & Browser-first Admin (2026-11-17)

- **Status:** CI IMPLEMENTATION VERIFIED, **not a seventh R-phase**, no live VPS install or production release. **Tested source SHA:** `2833f1f1e1be76d501cdd3fa2210d0c1084d9b47`; **focused disposable GitHub CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44139227363; **Scope Lock:** exact 16 allowed source/config/tests/docs paths. Repo original 6/6 implementation phases and their 32 findings remain unchanged.
- **Actually tested:** fresh private `.env` mode 0600 with independent strong PostgreSQL, auth and Postfix credentials; 256-bit owner code printed only to a private disposable operator output, verified 43 characters with only SHA-256 hash and one-hour expiry persisted. Repeat installer preserved secrets **byte-for-byte**. Real disposable Compose PostgreSQL 16, web and worker booted, Prisma migrations initialized and private Postfix SQL lookup role configured without starting the public SMTP/mailserver profile.
- **Actual disposable PostgreSQL:** two concurrent browser-helper admin bootstrap requests created **exactly one active privileged `AdminAccount`**, not a legacy `User` identity; wrong/expired code and unsafe origins denied. Existing 15-minute admin reset token hashed in DB, password activation completed once, replay rejected, no second privileged account. New browser form UI test passed, existing auth, UI and Next build remained green.
- **Update behavior:** `scripts/install/readbox-update.sh` adds approved-remote/fast-forward and encrypted-backup preflight plus no-destructive-migration-rollback policy. The update script was **syntax/source-contract tested only**; no live upgrades, external/offsite backups or real migration rollback were executed.
- **Existing source preserved:** `scripts/auth/operator.ts`, `src/core/auth/**`, Prisma schema/migrations, Postfix/Dovecot runtime, existing UI/UX/navigation, customer Maildir/DB data. The only existing Compose change is passing hashed setup token/expiry into the web container; no public SMTP, HTTPS, DNS or reverse-proxy provisioning.
- **Existing release position unchanged:** original **25/32 findings CI-verified, 7 OPEN**, R-04 historical two lint errors still recorded; `R06_PRODUCTION_NO_GO` verified in QIS CI. **No VPS access, Git tag/release or deployment performed.**

### R-06/QIS-01 CI compatibility reconciliation — 2026-11-18 (Asia/Dhaka)

- **State:** Focused source GitHub Actions CI VERIFIED; original **6/6 implementation phases** unchanged, QIS-01 remains a separately approved additive patch, **25/32 original findings CI verified, seven OPEN, 0/17 independent live staging gates PASS, production NO-GO**.
- **Starting main SHA:** `4467636a1300fd45b85b35cf556fdb106faa0ec9`. Earlier main CI https://github.com/JILLU-Games/ReadBox/actions/runs/44140465798 failed *only* the R-06 Scope Lock step: it compared the historical R-05 baseline with a moving HEAD and misclassified already-approved QIS-01 paths. Its prior app, PostgreSQL, Docker SMTP/LMTP and recovery stages passed.
- **Only executable patch:** `.github/workflows/r06-production-readiness.yml`; source test commit `c27b30f587f37bc590a483e0bea263f2ac08d0e7`. The workflow now verifies the fixed historical R-06 implementation (11 paths) and R-06 notes closure (8 paths) independently of the approved QIS-01 implementation (16 paths) and QIS-01 notes closure (3 paths). Exact path sets, immutable commit ancestry and `git diff --check` all remain enforced; the mutable cross-phase diff is removed, **not** the scope guards.
- **One focused successful source CI:** https://github.com/JILLU-Games/ReadBox/actions/runs/44147873597 on the test SHA above. Existing app/UI/auth/build, dependency audit, guarded PostgreSQL, loopback SMTP→LMTP→Maildir, encrypted backup/restore/rollback, four immutable path audits and release NO-GO gate all PASS. Exact markers: `R06_QIS01_IMMUTABLE_SCOPE_AUDITS_PASS`, `R06_ALL_CI_CONTRACTS_PASS_PRODUCTION_NO_GO`, `R06_FINDINGS_OPEN=7`, `R06_LIVE_GATE_PASS_CLAIMS=0/17`.
- **Scope preservation:** The tested code patch changed only the R-06 workflow. This dated closeout updates only notes/003 and notes/006. No UI/UX/auth/Prisma/database/mailserver/installer/updater, historical audit, user data, release/tag, DNS, VPS or public SMTP mutation. Two historical R-04 full-tree ESLint violations remain explicitly tracked and unchanged.
- **Sync requirement:** fast-forward source and mirror to the identical closeout commit SHA; verify both refs and the exact 3-file aggregate patch independently before claiming synchronization. CI evidence is on the executable patch parent; documentation-only closeout does not replace a live staging test.

## DKIM-01 — Secure Automatic DKIM DNS Provisioning (2026-11-18)

- **Separate approved feature Scope Lock** after the AU-02 frozen source/mirror/local baseline `ea14efa5b5571b0ed1e00e211e07a7862f2b6a0f`; this does not reopen the original R01–R06 historical scopes.
- Isolated RSA-2048 public DNS provisioner with private-only named volume, public read-only Web mount, authenticated Unix HMAC bridge, admin-only domain provisioning endpoint, optional Cloudflare zone-scoped DKIM TXT writer, manual fallback, and independent status display; signer remains inactive because mailserver is inbound-only.
- Exactly **13 approved implementation paths** changed. Source branch tip `016b28764351874261ed50aed34bff4faa111241` and mirror PR candidate `8c4fa678fdb6fa5bbb68ed91676dc3f22b4bf852` have identical tree `3f6dc44bc96a0fa595fba0362012e5214a7b53fe`.
- Corrected focused disposable [R06 run #44273197408](https://github.com/JILLU-Games/ReadBox/actions/runs/44273197408) **SUCCESS**: app/UI/build, dependency security, ephemeral PostgreSQL, existing default Docker/SMTP/LMTP, encrypted recovery/rollback and immutable NO-GO gates. Independent local DKIM Node negative tests **6/6 PASS**.
- Initial CI found and scoped corrections to legacy UI payload, extensionless test imports and opt-in Docker profile. Default Compose service topology is unchanged. DKIM agent Dockerfile includes disposable Python tests on profile-specific image build; the default R06 workflow does **not** exercise that optional image.
- **Live DKIM key generation, Cloudflare DNS, private-key escrow and VPS rollout all NOT RUN.** No user keys, mail database or volumes were mutated. Source-only success is not stable release approval; `v1.0.0` remains NO-GO.

## DKIM-02/FIX-01 — OpenSSL RSA header compatibility (2026-11-18)

- **Frozen main baseline:** `69b7f4c91100dd30c83ab56b24c29a4a0a9384b1`; existing production host was previously updated to this SHA by the approved guarded Admin Panel rollout; DKIM profile and live domain keys remained unactivated.
- Production-VPS **disposable image-build rehearsal** at baseline first revealed `INVALID_PRIVATE_KEY` in two of four embedded Python tests. OpenSSL 3.x emits `Private-Key: (2048 bit, 2 primes)` while the original parser accepted only `Private-Key: (2048 bit)`.
- **Exact approved fix:** `deployment/dkim/agent.py` modifies only the RSA key-size header regex; `deployment/dkim/test_agent.py` adds legacy/v3 header, weak-key (1024-bit), and malformed-header regressions. RSA minimum 2048 bits, no-replace keys, idempotency and conflicts remain unchanged.
- Source-only tested candidate `06c1460781b079794aa12c133a0171f601c33e99`, mirror candidate `5820255216293a7ad54b2ffe6e43c7dda8d62e37`, identical Git tree `c973d0db780939a5049d2366540b81e5f589738d`.
- [Read-only R06 run #44280725129](https://github.com/JILLU-Games/ReadBox/actions/runs/44280725129) **SUCCESS** at exact mirror candidate; app/UI, security advisories, PostgreSQL, default Docker SMTP/LMTP, recovery and release NO-GO gates passed.
- **Independent build-only proof:** operator cloned the exact candidate SHA/tree to a temporary `/tmp/readbox-dkim-fix01.*` checkout and ran `docker build --no-cache` for the opt-in provisioner image. Alpine OpenSSL `3.5.9-r0`, Python **6/6 tests PASS**, `DKIM02_FIX01_DISPOSABLE_BUILD_PASS`. The build's temporary Docker tag/source checkout were scheduled for trap cleanup. This was **not** an app deployment, production DKIM key generation or DNS operation.
- Closure documentation changes exactly `notes/003–007` after PASS. Final source/mirror/local `main` SHA/tree require exact non-force parity confirmation. No tag or release.

## DKIM-02/FIX-02 — Non-root agent script permission (2026-11-18)

- **Frozen source/mirror/local `main` baseline:** `ebb2e2bddd0ef26671b283a4f71bc4d35bb32dbd`. Under controlled DKIM-02 rollout, the operator stopped only the unhealthy DKIM provisioner container (`docker update --restart=no`; `docker stop`); no production domain key or Cloudflare DNS write occurred.
- **Observed runtime failure:** `readbox-dkim-provisioner-1` reported `restarting/unhealthy`, exit code `2`, and `python3: can't open file '/usr/local/bin/dkim-agent.py': [Errno 13] Permission denied`. Build-time root-run Python tests did not exercise non-root read access.
- **Exact approved Dockerfile-only code patch:** after `COPY`, set `/usr/local/bin/dkim-agent.py` to `0644` and run a build-time `USER 1001:1001` read/compile smoke check. Agent.py, Docker Compose, permissions of domain volumes, app, mailserver and backup logic are unchanged.
- **Source candidate:** `51276afba843a5e94377c2e794ec05ed677b4a9d`; **mirror candidate:** `3c25d0c308f5028c2eb4b8b93e0f563019618a8a`; **identical code tree:** `d34e6b539e7ba3aae3a2f03f8046a5f2821dcfcf`.
- **One focused disposable build-only test** on the VPS host using a temporary checkout verified exact source candidate SHA, `docker build --no-cache --progress=plain`, OpenSSL `3.5.9-r0`, **6/6 embedded Python tests PASS**, and the image-stage non-root read/compile command **PASS**. Output ended `DKIM02_FIX02_NONROOT_BUILD_PASS`; temporary checkout and test image cleanup were registered via shell EXIT trap.
- **Documentation closure:** notes `003–007` only, following successful focused test and one-file exact patch audit. Final non-force source/mirror/local main SHA/tree parity must be confirmed after publication. No Admin Panel update, DKIM activation, live key generation, Cloudflare DNS change, tag or release in FIX-02.


## DKIM-03 — Age/R2 private-key escrow and fail-closed provision gate (2026-11-18)

- **Frozen source/mirror/local main:** `d2faedcebd302f488c515daba57441f59ff3a687`; source implementation candidate `cca9543253f0f97292d824c56a90c35be10b6aae`, tested repair candidate `c6ee9fd183553cce6e0c6836b66ddbf209ca214d`. Mirror tested candidate `bac871825fee87dda6a3bf74915832bee6ca4c5a`; exact tested source/mirror Git tree `4cccc52ea7d92bdaf4a06b27fc15a8039aae8036`.
- Scope: only `deployment/dkim/{agent.py,escrow.py,test_agent.py,test_escrow.py}`, `scripts/testing/dkim03-escrow-rehearsal.sh`, `.github/workflows/dkim03-ci.yml`, `docs/DKIM-ESCROW.md`, and documentation-only `notes/003–007`. Existing R05/BR04/backup/R2 implementation, Docker Compose, app/UI/auth/Prisma and mailserver untouched.
- Offline provisioner now stages private keys but refuses public `mail.txt` while no valid root-issued per-domain `escrow.json` receipt exists. Existing private keys/public conflicts remain protected. Admin UI may report a sanitized unavailable status at the first staging request; a later authorized host escrow action must run before retry.
- Root-only host escrow helper uses existing age recipient/identity plus existing protected R2 adapter credentials; conditional-creates immutable domain-specific `readbox/dkim-escrow/v1/` objects. It decrypt-checks local ciphertext, checks complete remote readback and RSA fingerprints, safely resumes lost ACK/crash before receipt; no arbitrary key overwrite, object DELETE or production restore.
- Initial focused [CI #44293943849](https://github.com/JILLU-Games/ReadBox/actions/runs/44293943849) **FAILED** on receipt writer Python SyntaxError; a single scoped repair fixed nested `try` and added explicit readable receipt mode under restrictive host umask. **One necessary focused recheck** [CI #44294483799](https://github.com/JILLU-Games/ReadBox/actions/runs/44294483799) **SUCCESS**: 11 real-age/mock-R2 escrow cases, 8 Docker-embedded agent cases, non-root build smoke and exact Scope Lock PASS.
- **Not performed:** VPS update, live DKIM key generation, actual Cloudflare R2 object write, DNS publishing, host-loss production recovery, production restore, tag or release. Independent offsite custody/recovery of age identity and R2 credentials remains required before real key provisioning; formal stable release stays NO-GO.


## DOMAIN-AUTO-01 — Guarded automatic domain onboarding (2026-11-18)

- **Frozen source:** `952516a2cac27649824bf14329f511eae6ae9294`; clean local `main` at start.
- **Scoped source implementation:** dynamic Cloudflare per-domain zone lookup, strict existing DNS record preflight, additive MX/mail A or AAAA/SPF/DMARC/DKIM publishing, admin-only repair route and one-click default UI. Offline DKIM stage is followed by restricted root-only encrypted R2 escrow action, verified receipt and public-key release.
- **Fail closed:** no DNS overwrite/delete, key rotation or bypass; existing central mail host outside selected zone unchanged. Domain is saved disabled if external automation fails, with sanitized error and safe repair path. Activation only after routing verification; DNS propagation may remain pending.
- **Verification evidence:** see notes/006; focused disposable tests/CI required before code phase closure. No VPS deployment, live DNS writes, production key work, secret updates, migrations, tag or release.
- **Focused local recheck:** after the Windows checkout's missing generated Prisma Client was regenerated, `npm run typecheck` PASS and mocked Node DNS/DKIM tests **14/14 PASS**. Initial typecheck was blocked solely by absent local generated Prisma client; no Prisma schema/source edits. Host Python and GitHub CI acceptance remain unverified until CI.

- **GitHub source focused CI SUCCESS:** [DOMAIN-AUTO-01 #44345525274](https://github.com/vibtoolshq/ReadBox/actions/runs/44345525274), tested source commit `f7b5d7a97aa24274c70f74891e2adf39f2b17bad`. Scope check 17 paths PASS, Next/TypeScript PASS, Node DNS/DKIM 14/14 PASS, Python host-broker 3/3 PASS. No live calls. Source main published; **mirror exact SHA sync BLOCKED** because repositories have separate Git objects and the connected Windows host's GitHub HTTPS access failed. No force update or divergent mirror commit made.


## DNS-FINAL — Primary integration candidate (2026-11-19)

- **Primary authority:** `vibtoolshq/ReadBox`, frozen `main` `46936f7fa9c2fac2d254501ce955fab7c6b476a5`. Candidate source: `JILLU-Games/ReadBox` `ci/domain-auto01-merge` at `1fc33bed704569843a689e22f123a8560af3b049`. The 12 strictly allowlisted DNS-source/test/doc files are copied by exact file content, not by merging 20 candidate commits or 118 unrelated changed paths.
- Integration: explicit admin zone listing/selection, exact active Cloudflare zone validation, immutable domain binding in existing JSON, safe create/repair and idempotent DNS publishing, CAS-protected concurrent DNS verification; existing DKIM escrow/host agent, manual opt-out, application/UI/security contracts preserved.
- One isolated `ci/dns-final-primary` GitHub Linux CI verifies DNS/admin/UI/host-broker and audit. This initial candidate note **does not claim a CI result**. One scoped CI then exact patch/security audit required before any primary `main` update; backup same-SHA synchronization requires explicit remote object/fast-forward verification.
- No Prisma migration, live Cloudflare/R2, VPS, production keys, tag/release, MailStack reference or unrelated source.


- **DNS-FINAL Primary focused CI VERIFIED:** [GitHub Actions #44383278082](https://github.com/vibtoolshq/ReadBox/actions/runs/44383278082), `push` on `ci/dns-final-primary`, tested commit `2eccd8f21cf71261fdc0e0b7ab6199a2a19de4ce`, SUCCESS. `DNS_FINAL_PRIMARY_EXACT_SCOPE_PASS 17`, TypeScript PASS, Node 25/25, zone/domain UI 2 test files PASS, Python bridge PASS, production-only npm audit 0 vulnerabilities. Exact code and focused tests were copied by identical blob SHA from approved JILLU DNS candidate.
- **Final patch scope:** exactly 12 DNS source/test/doc paths, existing dedicated CI workflow and notes/003–006; no 118 other JILLU-changed paths, no historical reference material, release workflow or new auth/Prisma/mailserver code. This closure adds notes only, leaving verified application code unchanged.
- **Publish/sync:** Primary `main` and backup ref updates must be separately observed after this notes closure; never claim parity from this CI alone. Production Cloudflare/R2/DNS/VPS acceptance remains NOT RUN and NO-GO.

---

## 2026-11-19 — PRIMARY re-baseline and finite remaining work (current scoreboard)

| Dimension | Current verified disposition |
|---|---|
| Primary authoritative repository | `vibtoolshq/ReadBox` |
| Primary frozen source SHA / tree | `3dfac11f46165c262c3dc5ddb7e82563a56f9a7f` / `7a07c6d03588096f88d4aad1b1317f0aa3302bcf` |
| Historical R implementation progress | **6/6 source/CI implemented**, 0 old implementation phases remaining |
| New bounded pre-production work packages | **0/4 accepted** — NEXT-01, NEXT-02, NEXT-03, NEXT-04 |
| Original finding ledger | **32 total, 25 CI-contract verified, 7 OPEN** |
| DNS-FINAL source | Primary main contains zone-selection/immutable bind/CAS retry, [main CI #44384108878](https://github.com/vibtoolshq/ReadBox/actions/runs/44384108878) SUCCESS at exact frozen SHA |
| Original DNS-FINAL executable test | `2eccd8f21cf71261fdc0e0b7ab6199a2a19de4ce`; [CI #44383278082](https://github.com/vibtoolshq/ReadBox/actions/runs/44383278082) SUCCESS; closure changed notes only |
| Primary full R06 | [#44384109011](https://github.com/vibtoolshq/ReadBox/actions/runs/44384109011) **SKIPPED** due JILLU-only job condition, NOT a pass |
| Historical complete R06 | [JILLU #44374235430](https://github.com/JILLU-Games/ReadBox/actions/runs/44374235430) SUCCESS on different test-branch SHA; no substitution for Primary |
| Operator historical live evidence | [016](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md): one Gmail message and STARTTLS/local backup partially observed Nov 18; independent full acceptance still OPEN |
| Backup parity | **0/2** exact-SHA branches verified; JILLU main `952516a`, MdNurnobi-Dev main `511a773`, both unchanged; permission blocker |
| Production approval | **NO-GO**; no full independent RG-01–17 PASS |

### Required exact ordered next-step ledger

| Work package | Current state | What it will add or verify (NOT current live proof) | Prerequisite / exit evidence |
|---|---|---|---|
| **NEXT-01** Git backup + provenance inventory | **BLOCKED — incomplete 0/2** | Exact Primary SHA stored in both dedicated backup branches; historical AGPL inventory | Write-authorized Git identity, non-force transfer, 2/2 SHA readback; no legal GO |
| **NEXT-02** Primary R06 + Nginx legacy | **PLANNED 0/1** | Read-only R06 eligible on authoritative Primary and scoped Nginx host-template correction | Separately approved minimal source patch, one focused CI, sanitized evidence |
| **NEXT-03** Single-domain Cloudflare/R2 acceptance | **NOT RUN 0/1** | Controlled test-zone MX/A/SPF/DKIM/DMARC, encrypted escrow, public propagation, port/TLS observations | Explicit domain/zone/VPS/operator and additive-write approval; no other zone changes |
| **NEXT-04** End-to-end staging, offsite restore, manual gates | **NOT RUN 0/1** | Independently observed inbound attachment integrity, outages, disaster recovery, legal sign-off, RG-01..17 | Separate staging/live approval and source-SHA-matched evidence; NO-GO until all pass |

**Next approval target:** **NEXT-01 only**; don't conflate a blocked Git backup with lack of DNS source implementation. NEXT-02 or beyond requires new explicit approval, not automatic continuation.

### Documentation-first phase audit record (DOC-READY-20261119)

- **User-requested scope:** re-freeze current Primary source; reconcile 32 original findings, the 2026-11-18 operator observation and latest DNS/CI; produce complete 000–006/README Markdown truth tables, future exact path locks and progress/evidence schema. **No application/config/workflow/test edits**.
- **Current code unchanged:** `src/**`, `deployment/**`, `prisma/**`, `.github/workflows/**`, `scripts/**`, `reference/**`, LICENSE, Docker/Compose, auth and live mailbox volumes are out of scope.
- **Documentation validation required:** all 32 historic `### RB-Pxx-xx —` headings preserved, exactly 17 unique RG table definitions, 6 historical R phase records, 4 prospective NEXT work packages, every referenced current SHA and GitHub run verified; exact changed path list must be docs-only.
- **Evidence closure rule:** record generated documentation-only commit HEAD **separately** from the inspected immutable source SHA. If a branch/ref push fails, mark document phase BLOCKED, not synced/published. No CI job is labeled success unless it actually executed.

---

## NEXT-01 exact Git closure / NEXT-02 blocked attempt — 2026-11-19

**Current Primary main (unchanged):** `1393c48fdc821756213e9c0ca87dd166ee3f6b75`; tree `90b8ab4d7ec2b1965d3aa51fb83c474d6856cb58`. Original R-01..R-06 implementation 6/6 CI-verified; **new NEXT packages 1/4 completed (NEXT-01), NEXT-02 BLOCKED, NEXT-03/04 NOT RUN**. Original release findings 7 OPEN; formal production **NO-GO**.

- **NEXT-01 VERIFIED 2/2:** GitHub readbacks confirm `JILLU-Games/ReadBox` and `MdNurnobi-Dev/ReadBox` dedicated `backup/dns-final-primary-20261119` branches both at exact Primary SHA `1393c48fdc821756213e9c0ca87dd166ee3f6b75`. Their divergent `main` heads remain untouched. Read-only MIT vs AGPL/NOTICE provenance inventory completed; legal clearance `RB-P2-08` remains OPEN.
- **NEXT-02 code candidate:** isolated [Primary draft PR #1](https://github.com/vibtoolshq/ReadBox/pull/1), first commit `a3ce6ac1f2e7621e6a97b894917b535b5f24ac62`; one focused [CI #44505642726](https://github.com/vibtoolshq/ReadBox/actions/runs/44505642726) **FAILED**. The job executed (not SKIPPED), but lint reported four errors: two new scoped R06 test regex style and two in out-of-scope files.
- **One minimal in-scope fix:** corrected those two R06 test regex literal-space formats. Candidate `3adff246beec44c685d8885875a9d94f41dece4a`. Necessary [recheck CI #44505932658](https://github.com/vibtoolshq/ReadBox/actions/runs/44505932658) **FAILED** with exactly two unrelated/out-of-scope lint errors at `src/components/vcon/domain-form.tsx:185:5` (`react-hooks/set-state-in-effect`) and `tests/integration/admin-system-update.test.mjs:94:25` (`no-regex-spaces`). No suppression or unapproved edits applied.
- **NEXT-02 five code/docs candidate paths:** `.github/workflows/r06-production-readiness.yml`, `deployment/templates/nginx/app.conf.tpl`, `tests/integration/r06-release-gate.test.mjs`, new `tests/deployment/readbox-nginx-template-contract.test.mjs`, `docs/RELEASE-GOVERNANCE.md`; this record updates only notes/003–006.
- **Verified by CI:** runner checkout, dependency install, Prisma validate and actual lint invocation. **NOT executed/passed:** typecheck, new Nginx tests, remaining app/isolated SMTP/PostgreSQL/restore/full R06 release gates.
- **Source main publish and backup promotion WITHHELD:** mandatory CI failed; Primary and both backup refs remain at `1393c48...`; no VPS, secrets, DNS/R2, SMTP, release/tag or backup-main changes.
- **Required next authorization:** smallest NEXT-02/BLOCKER-LINT-01 exception covering ONLY the two failing files above, preserving domain UI behavior and update test semantics. One bounded recheck and scope audit then normal closure; do not silently start NEXT-03.

---

## NEXT-02 / BLOCKER-LINT-01 authorized fix and Primary R06 recheck — 2026-11-19

**Original Primary main stays** `1393c48fdc821756213e9c0ca87dd166ee3f6b75`. NEXT-01 exact backup synchronization **2/2 PASS** remains current. Original R-01–R-06 = 6/6 CI-implemented historically; remaining NEXT work packages: **NEXT-01 completed (1/4), NEXT-02 BLOCKED, NEXT-03/04 NOT RUN**. All 7 original release findings remain OPEN; production NO-GO.

- **User-approved exact two-file exception implemented** in isolated candidate `7ed2997d110ed30a6ec5dd901eff67bce1904c5f`: `src/components/vcon/domain-form.tsx` initializes `zoneLoading` from existing `databaseConfigured` and removes synchronous effect `setZoneLoading(true)` (Cloudflare fetch, error, completion and UI remain); `tests/integration/admin-system-update.test.mjs` replaces two regex spaces with `{2}`, no updater behavior change.
- **Focused Primary R06 CI [#44507511633](https://github.com/vibtoolshq/ReadBox/actions/runs/44507511633): FAILED overall at source SHA `7ed2997d...`.** Exact successful steps: complete app regression including lint, lint baseline, TypeScript, Node/UI tests, new Nginx negative contract tests and Next.js production build (`R06_APP_UI_AUTH_PROVENANCE_AND_NEGATIVE_GATES_PASS`); production `npm audit --omit=dev` found zero vulnerabilities (`R06_DEPENDENCY_AUDIT_PASS`).
- **New CI environment root cause:** `scripts/testing/r06-ephemeral-postgres.sh:5-8` explicitly requires `GITHUB_REPOSITORY=JILLU-Games/ReadBox` and `GITHUB_ACTIONS=true`; correct Primary context is `vibtoolshq/ReadBox`. PostgreSQL script emitted `R06: refusing non-CI PostgreSQL integration target`, exit 2 **before any ephemeral PostgreSQL start/migration**. `scripts/testing/r06-smtp-rehearsal.sh:6-9` has an identical old-JILLU allowlist; that step did **not** run after PostgreSQL failure. No database/SMTP failure observed.
- **NEXT-02/BLOCKER-R06-GUARD-02 (NEW, requires separate exact permission):** allow modifying **only** `scripts/testing/r06-ephemeral-postgres.sh` and `scripts/testing/r06-smtp-rehearsal.sh` guard predicates to accept the actual authoritative Primary (`vibtoolshq/ReadBox`) while preserving strict `GITHUB_ACTIONS=true`, fail-closed behavior, disposable target validation and every test body. **Do not** set a fake `GITHUB_REPOSITORY` environment variable; that would bypass the security boundary. One focused Primary R06 recheck after approval; if new failure, stop rather than unapproved changes.
- **Scope audit:** current candidate changes remain original NEXT-02 approved five source/test/docs paths plus user-approved two lint paths; this ledger update touches notes/003–006 only. No production-source promotion or backup sync on failed CI. Both dedicated backup branches remain exactly at original Primary `1393c48...`. No VPS, live DNS/R2/SMTP, secret, tag, release or force-push.

---

## 2026-11-19 — NEXT-02 FINAL CI-PASS closure (authoritative update after earlier BLOCKED attempts)

**ReadBox NEXT-02 Primary R06 + legacy Nginx — SOURCE/CI COMPLETE at code SHA `4d0b124af57c8d407bf609540b8b8b7a69a479b5` (Git tree `136c011b54687017aedaf35fd35397afaf1824b6`).** Focused disposable Primary R06 [run #44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742) finished **SUCCESS** and `consolidated-acceptance` job actually ran (not SKIPPED). This latest closure **supersedes the earlier NEXT-02 BLOCKED attempt status** in historical entries above. Release remains `NO_GO` because 7 original release findings remain OPEN; the 17 human staging gates are not independently accepted.

**Approved exact scope:** Original NEXT-02 allowlist plus separately approved lint-only files `src/components/vcon/domain-form.tsx` and `tests/integration/admin-system-update.test.mjs`, plus separately approved CI guard-only scripts `scripts/testing/r06-ephemeral-postgres.sh` and `scripts/testing/r06-smtp-rehearsal.sh`. Total **13 changed paths including notes/003–006**. No edit to `notes/002`, application auth, Prisma schema/migrations, Compose, mailserver, actual production services, DNS/DKIM/R2, `reference/MailStack`, `.github/workflows/readbox-first-release.yml`, release tags or secrets.

**Implemented and CI verified:** Primary `github.repository` R06 job guard; removal of four literal shell `\\n` sequences so lint/TypeScript commands run; matching `readbox_web` upstream/cache and `/var/log/readbox` host Nginx config; read-only negative security/static Nginx tests; behavior-preserving zone loading initial state and Admin Update regex format; both R06 wrappers now require `GITHUB_ACTIONS=true` **and** the actual `GITHUB_REPOSITORY=vibtoolshq/ReadBox` (other/non-CI identities exit 2); existing disposal/SMTP body unchanged.

**One approved guard-fix focused verification:** [R06 CI #44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742) **SUCCESS**: `R06_APP_UI_AUTH_PROVENANCE_AND_NEGATIVE_GATES_PASS`, `R06_DEPENDENCY_AUDIT_PASS`, `R06_EPHEMERAL_POSTGRES_TARGET_GUARDED_INTEGRATION_PASS`, `R06_ORIGINAL_R03_FULL_SMTP_LMTP_NEGATIVES_PASS`, `R06_ENCRYPTED_BACKUP_RESTORE_ROLLBACK_PASS`, `R06_QIS01_IMMUTABLE_SCOPE_AUDITS_PASS`, `R06_ALL_CI_CONTRACTS_PASS_PRODUCTION_NO_GO`. Source code, test and static host template passed in disposable GitHub runner; actual Nginx host config/TLS and offsite restore are **not independently live-tested**.

**Security/exact diff audit:** 13/13 approved paths; the two new CI script diffs are a **single literal repository-name replacement each**, preserving secure `GITHUB_ACTIONS` guard, `exit 2`, ephemeral local PostgreSQL target and SMTP negatives. Root 32 findings and 17 formal release-gate definitions preserved; added secret-pattern audit found no matches. The final documentation-only closure commit follows tested code SHA as a separate provenance step; no claim that a notes-only successor SHA was itself rerun through R06.

**Post-CI required ref verification:** After source-only non-force Primary fast-forward, update **only** `backup/dns-final-primary-20261119` on both backup repos to exact new Primary SHA without force. Their independent main branches must stay unchanged. For a credential/object-transfer failure record **BACKUP-SYNC BLOCKED**, never claim parity until both remote SHA reads match. NEXT-03 remains separately approval-gated; no production GO.

---

## Documentation-first current phase ledger — 2026-11-19 (pending notes-only commit)

**Source freeze (2026-11-19 Asia/Dhaka):** authoritative `vibtoolshq/ReadBox/main` 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f; tree `f82b07b6e0770850edd3431f041d5162848d442a`. Last full disposable Primary R06 CI ran against executable code 4d0b124af57c8d407bf609540b8b8b7a69a479b5: [run #44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742), SUCCESS. Compare 4d0b124af57c8d407bf609540b8b8b7a69a479b5..6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f: **one documentation-only commit changing notes/003–006**, no executable change. At freeze time both dedicated backup refs `backup/dns-final-primary-20261119` matched 6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f (2/2); backup repositories' separate `main` branches did not. **This new notes-only commit will advance Primary HEAD beyond the freeze; do not claim backup parity at that new HEAD without a new remote readback.** Historical source snapshots below are preserved and must not be mistaken for current source. Production remains **NO-GO**: 32 original findings, 25 CI-contract verified and 7 OPEN; 17 independently accepted production gates not evidenced. Historical R-01–R-06: 6/6 CI implemented. NEXT-01 and NEXT-02: 2/4 completed; NEXT-03 and NEXT-04: 2/4 pending.

| Track | Completed | Remaining | Current accepted outcome |
|---|---:|---:|---|
| Historic R source/CI implementation | 6/6 | 0 | Source CI completed; not a release GO |
| NEXT readiness work packages | 2/4 | 2/4 | NEXT-01 backup parity at input SHA; NEXT-02 source/CI closed at 4d0b124af57c8d407bf609540b8b8b7a69a479b5 |
| **Phase-01 = NEXT-03** | 0/1 | 1 | Test-domain Cloudflare/R2/DNS/TLS: NOT RUN / approval required |
| **Phase-02 = NEXT-04** | 0/1 | 1 | Independent staging delivery/restore/legal 17 gates: NOT RUN / approval required |
| Original release findings | 25/32 CI-contract verified | 7 OPEN | Production NO-GO |

**THIS DOCUMENTATION UPDATE:** only `notes/**`; no application code/CI workflow change; historical evidence preserved; no app tests or live probes executed here. Exact documentation commit SHA, changed-path readback and backup parity after publication must be appended/verified separately, not invented in advance. Future completion records must use [018](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md); next separately approved step is **Phase-01 / NEXT-03**.

---

## DOC-FREEZE-20261119 — Published documentation closure evidence

- **Immutable inspected Primary code baseline:** `6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f`; tree `f82b07b6e0770850edd3431f041d5162848d442a`.
- **Source application CI baseline:** `4d0b124af57c8d407bf609540b8b8b7a69a479b5`, Primary R06 [#44509947742](https://github.com/vibtoolshq/ReadBox/actions/runs/44509947742), **SUCCESS**. Exact comparison to inspected baseline showed **one notes-only commit**.
- **Documentation commit:** [`c03d13520797f583a57a4b83b48df1cbeaccc879`](https://github.com/vibtoolshq/ReadBox/commit/c03d13520797f583a57a4b83b48df1cbeaccc879), normal non-force Primary `main` fast-forward.
- **Exact committed paths 10/10:** `notes/000`–`notes/006` (seven named Markdown files), `notes/README.md`, new `notes/017-CURRENT-FORENSIC-PATCH-REFERENCES-2026-11-19.md`, new `notes/018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md`; **zero executable/config/test/source paths changed**.
- **One focused post-commit read-only audit:** `git compare` API shows only 10 `notes/**` paths, one fast-forward commit. `notes/001` still has exactly **32** original `### RB-P*-*` headings, `notes/006` exactly **17 distinct** formal gate table rows, and new documentation code fences are balanced. Source application tests were **not** rerun solely for docs; no live DNS/R2, TLS, SMTP, VPS or restore test was run in this documentation phase.
- **Backup snapshot at frozen input:** both `JILLU-Games/ReadBox` and `MdNurnobi-Dev/ReadBox` dedicated `backup/dns-final-primary-20261119` branches match `6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f`; the new documentation commit is **not yet mirrored**. No backup repository main or tag was touched.
- **Final planning state:** historical R 6/6 CI-implemented; NEXT 2/4 accepted, **2/4 remaining**; Phase-01 = NEXT-03 is PLANNED, Phase-02 = NEXT-04 is PLANNED; 7 original findings OPEN; release **NO-GO**. First actual implementation requires new exact environment and user approval, per [017](017-CURRENT-FORENSIC-PATCH-REFERENCES-2026-11-19.md) and [018](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md).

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

## 2026-11-20 — MM-01 dedicated backup synchronization verified (final notes successor sync pending)

**Verified state at this snapshot:** GitHub readback showed all three exact refs at `405bb16e9d8e46f544d608d6754e84eb0700b309`: Primary `vibtoolshq/ReadBox:main`, `JILLU-Games/ReadBox:backup/dns-final-primary-20261119`, `MdNurnobi-Dev/ReadBox:backup/dns-final-primary-20261119`. The user completed two **non-force**, same-object Git pushes from the authenticated Windows CMD (first `upstream` via Team Dark Devil SSH, then `origin` via the active `MdNurnobi-Dev` GitHub CLI credential helper). Both backup refs advanced from `6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f` to `405bb16e9d8e46f544d608d6754e84eb0700b309`; both backup `main` branches and all local working files stayed outside this push scope.

**Code/CI status:** Manual Mode Phase-01 source implemented at `55ea7dbc97ff78e8c537bfecf3975923639a854b`, successful read-only R06 CI [run #44576640402](https://github.com/vibtoolshq/ReadBox/actions/runs/44576640402), original source change exactly five approved files. No new code edit or CI replay in this backup-closure step. User/operator recorded prior three-domain inbound successes are historical; **no new live test or VPS/DNS/R2 interaction was executed**. Original seven OPEN product release findings and seventeen independent release gates remain **NO-GO**, unaffected by this one-feature closure.

**Final-notes publication parity rule:** This log itself will be added in a **documentation-only successor commit** to `405bb16e9d8e46f544d608d6754e84eb0700b309`. Therefore `2/2` backup parity is VERIFIED **only for the pre-note snapshot** `405bb16e9d8e46f544d608d6754e84eb0700b309`, **not** automatically for the new Primary HEAD. After publication, transfer that exact new commit (non-force) to the same two dedicated backup branches, read back all three SHA refs and only then call the complete MM-01 source+notes backup closure **DONE**. Do **not** create an additional notes commit solely to record the successor SHA, since that would again break parity; the GitHub readback and conversation record serve as final confirmation. Any auth failure, new remote divergence or withheld transfer must be reported as **FINAL NOTES SYNC PENDING**, not falsely closed.

---

## 2026-11-20 — NEXT-03 / GUARD-DNS-R2-TLS — authorized preflight BLOCKED

- **Authority:** User explicitly approved NEXT-03 with an immutable no-source-edit Scope Lock: if the independent environment details are absent, stop at read-only preflight and report **BLOCKED**; no use of an existing production domain as a substitute.
- **Frozen Primary baseline:** `b4265e8fb6d8d32ebf08a12e4857bb6f10e536c9`; Git tree `120c6b99fbcd2cbd7fe299aeff87893d678b80a6`. GitHub refs readback at the beginning of this attempt: Primary `main` and each backup repository's dedicated `backup/dns-final-primary-20261119` branch matched `b4265e8fb6d8d32ebf08a12e4857bb6f10e536c9` (3/3 at the **input snapshot**).
- **Root cause of block:** No specifically approved disposable test domain, exact selected Cloudflare zone ID/active delegation and additive DNS owners, designated test VPS/hostname/IP, and authorized root-only R2 escrow/key custodian are established for this NEXT-03 attempt. Existing operator-recorded production mail domains are not eligible substitute fixtures. These are missing **authorization/evidence**, **not reproduced code failures**.
- **Exact allowed paths:** documentation evidence only: `notes/003-PHASE-PROGRESS-AND-CHANGE-LOG.md`, `notes/004-ERROR-HANDLING-INVENTORY.md`, `notes/005-ACTUAL-IMPLEMENTATION-TRACKER.md`, `notes/006-VERIFICATION-AND-RELEASE-GATES.md`, `notes/017-CURRENT-FORENSIC-PATCH-REFERENCES-2026-11-19.md`. **No executable, test, CI, schema or deployment file edit** permitted. Source references below are read-only.
- **One bounded read-only focused preflight:** Inspected committed guards in `src/core/dns/domain-automation.ts:20-84`, `src/core/dns/cloudflare-auto.ts:148-216`, `src/app/api/vcon/domains/[uuid]/dkim/route.ts:21-38,85-138`, `src/core/backup/agent-client.ts:13-48`, DKIM agent escrow route, `src/core/dns/dkim-provision.ts:204-211`, `docker-compose.yml:264-265` and `deployment/templates/nginx/app.conf.tpl:15-16,40-55`. Existing source guards found for preflight, escrow receipt, wrong zone, conflict, readback, origin, error redaction and loopback SMTP. This is **static code presence**, not a runtime test or an independently verified storage/certificate policy.
- **Before/after real behavior:** No change. **Live Cloudflare selected-zone permission/conflict/additive publication, encrypted R2 object readback, same-key retry, delegated public MX/A/SPF/DKIM/DMARC, trusted TLS and outside-in port 25/PTR: NOT RUN / BLOCKED.** No secrets exposed, no key generated/rotated, no DNS/registrar/R2 write, no VPS/DB/mailbox/backup modification.
- **Focused verification outcome:** read-only GitHub source/ref inspection completed; **no new GitHub CI run** because this is a docs-only halted preflight with no permitted executable patch and no authorized test environment. Historical R06 [#44576640402](https://github.com/vibtoolshq/ReadBox/actions/runs/44576640402) remains a past source CI PASS and is not an acceptance result for NEXT-03.
- **Open ownership:** RB-P1-09, RB-P1-10 and RB-P2-07 not closed; all seven original findings remain OPEN, 25/32 CI-contract verified, 17 independent release gates not accepted; production **NO-GO**. NEXT package ledger remains **2/4 completed, 2/4 pending** (NEXT-03 blocked, NEXT-04 awaits separate approval).
- **Closure and parity rule:** This evidence-only commit advances Primary past the verified **input** SHA. Do not claim final backup SHA parity until the new immutable commit is transferred by **non-force** git push to both dedicated backup branches and all three remote refs are reread. The independent backup repositories' `main` refs are excluded. Until that readback, **FINAL DOCUMENTATION SYNC PENDING**; NEXT-03 live acceptance remains **BLOCKED** even after parity.
- **Unblock condition:** Obtain separately named disposable domain/zone/DNS owners, test VPS/hostname/public IP and delegated R2 key custody plus specific external operation authorization. Resume only this existing NEXT-03 acceptance gate, not a new phase. Any reproduced defect requires a separately approved one-defect patch exception.
---

## 2026-11-20 — MM-01 controlled VPS update and operator live acceptance (documentation closure)

**Frozen deployment input:** `/opt/readbox`, `root@vmi3585287`, `173.212.201.250`; prior SHA `6f3bc1e3aeb441956e1fd0f4d81558a6aba2945f`. The operator ran the existing guarded updater to exact GitHub target `9c3d99d4ec26707c2aec3a5c9ee959dea39dcbb5`. PuTTY output included `R05_ENCRYPTED_BACKUP_PASS`, `QIS01_ENCRYPTED_PRE_UPDATE_BACKUP_READY`, `QIS01_SAFE_COMPOSE_UPDATE_COMPLETED`. Final VPS `git rev-parse HEAD` matched target, working tree **CLEAN**, all six containers healthy (PostgreSQL, web, worker, Postfix, Dovecot, DKIM provisioner). An encrypted pre-update `*.age` file (164072 bytes, mode 0600) was visible; no destructive restore/volume removal performed.

**Recovery/offsite boundary:** operator verified 12/12 checksum entries from older local backup, agent running and internal scheduler + autoUpload enabled. Three existing R2 backup journal records showed `remoteVerifiedAt` with three completed upload jobs (historical agent receipts, **not** new independent remote readback). Encrypted Age escrow was copied to private Windows storage; operator successfully decrypted and derived the same public recipient as the current VPS agent identity. No secret, key, message body or credential was committed. The new *pre-update* snapshot was **not** individually verified in R2 or restored.

**Operator live UI screenshots and results:** manual external-account DNS setup for `vibmail.my` and `pypal.pl`; both displayed **Active / DNS routing verified**. One Gmail-sent test message per domain was present and readable in newly created ReadBox inboxes. `vibmail.my` initially showed missing DKIM public key and zone-required warning while **Publish DKIM TXT to configured Cloudflare zone** was checked without a bound zone. After using the manual `publish=false` provisioning path, screenshot showed `DKIM key: ready` and copyable public TXT; this snapshot still said DKIM `DNS: missing`. The later green domain DNS badge means **MX + mail-host A/AAAA routing**, not an independently verified all-five-record or DKIM TXT acceptance.

**Decision:** MM-01 source/CI implemented and **manual inbound live workflow operator-PASS / approved for the observed production use**, deployment source baseline clean. No new application patch or CI run. Automatic Cloudflare provider operations, external DKIM TXT authority, full TLS/PTR/IPv6, R2 object custody/isolated restore, full MIME attachments and all 17 R-06 human signoffs remain unaccepted; **full product release NO-GO**. This new commit is docs only. Input GitHub Primary and two dedicated backup refs matched `9c3d99d4...`; after this docs commit, exact non-force same-object transfer and remote ref readback are required for new 3/3 parity. Backup repositories' `main` refs are excluded.

## 2026-11-20 — AU-PARITY-01 blocker-only source implementation; CI PASS, mirror synchronization pending

- Approved frozen Primary SHA and verified 3/3 dedicated backup parity: `ddc3674ec1af0cccb2b4d93fc29edd3bffabbc4a`; backup repositories' `main` branches intentionally differ.
- Root cause: `src/core/updates/service.ts:263–283`, `scripts/updater/compose_host_worker.py:34–37,90–100`, `scripts/install/readbox-update.sh:62–69` compared JILLU `main`, not the approved dedicated backup refs. Current GitHub JILLU `main` was `952516a2...`, not Primary `ddc3674...`. This was a source-level mismatch, NOT a reproduced live update.
- Implementation branch `implementation/readbox-au-parity-01-20261120`. Source patch `fd0d04da6026fa60920b24133a4296c85b6593ca`; focused tests/workflow `d289016340a70686febe9e014f8bb0d554ba37f4`; minimal workflow guard notes/005 filename correction `8d61704595a67cb97ae53d794be99198c45a64a3`.
- [Focused CI #44723090499](https://github.com/vibtoolshq/ReadBox/actions/runs/44723090499) SUCCESS; closure audit found workflow notes/005 path typo (real file is `005-ACTUAL-IMPLEMENTATION-TRACKER.md`); corrected only workflow scope allowlist, with [necessary recheck #44723412617](https://github.com/vibtoolshq/ReadBox/actions/runs/44723412617) SUCCESS at exact executable SHA `8d61704595a67cb97ae53d794be99198c45a64a3`.
- Recheck: `AU_PARITY_EXACT_SCOPE_PASS 7`; 10/10 Node tests PASS (existing Admin updater + 3 host/shell parity regressions), Python compile, Bash syntax, scoped ESLint, TypeScript typecheck and CI-only no-deploy marker PASS. Mocked host and shell negative cases include all three mismatches/invalid/missing/inaccessible refs.
- Exactly 7 approved source/doc/test/workflow paths changed at tested SHA, zero Prisma/auth/DNS/mailserver/Compose/backup runtime/release changes. Host origin allowlist, HMAC, Unix credentials, maintenance lock, encrypted backup and no-destructive-rollback retained.
- **AU-PARITY-01 CODE + CI VERIFIED**. Formal phase closure remains **SYNC PENDING** until these docs-only notes are committed and Primary/main plus both dedicated backup refs independently read back exact final SHA. No VPS, update operation, production database migration, tag, release or live data operation was authorized or run. Historic R-06 formal 17-gate NO-GO remains unchanged.

## 2026-11-20 — AU-R2-UPDATE-01 guarded VPS updater source — BLOCKED (CI not green)

- User approval: one narrow source-only phase; freeze `vibtoolshq/ReadBox:main=4694d8cc20eec4392ebb5883b4c197e1bf6ee7da`, tree `891c6cccf5d6aa0935132122300f2d7bebdf1760`; Primary and two dedicated backup branches matched at entry.
- Root cause: existing `scripts/install/readbox-update.sh` captured encrypted local R05 then allowed Git FF without requiring the Admin Backup managed R2 remote streamed SHA256 receipt. Existing `deployment/backup-agent/r2.py:295–333` has verified V2 upload logic; a separate root-only HMAC client and guarded runner were added without changing backup-agent/R2 source or credentials.
- Scoped code candidate: `scripts/install/readbox-guarded-update.sh` (new), `scripts/updater/backup_r2_gate.py` (new), narrow `readbox-update.sh` receipt attestation, `compose_host_worker.py` guarded routing, new focused test, CI workflow and Admin operator docs. New host command requires fixed full pinned target SHA, 3/3 refs, agent verified fresh archive and offsite receipt before update; preserves existing independent encrypted local rollback, maintenance lock, non-force FF and no automatic restore.
- CI attempt [#44826716030](https://github.com/vibtoolshq/ReadBox/actions/runs/44826716030): exact 7-path scope PASS; Bash syntax FAIL due accidental duplicate shell tail. Minimal correction removed duplicated lines and fixed Markdown backticks.
- Necessary focused recheck [#44826908089](https://github.com/vibtoolshq/ReadBox/actions/runs/44826908089) at `247597dfb28f6e14f9bdeef60983ceb7bc061404`: scope 7 approved files PASS, Python+Bash syntax PASS, 9/10 Node tests PASS; isolated shell fixture `ROOT` variable uninitialized caused 1 failure; typecheck and final no-deploy step NOT RUN. This is a disposable test fixture failure, not a demonstrated live R2 or VPS issue.
- In-scope minimal candidate correction `3f377dd6836c9726492eaaade451895c9595b9b4`: initialize test ROOT, move private rollback directory check into initial preflight before fresh backup. **This final code SHA is NOT CI TESTED**. Approval allowed one focused run and one necessary recheck; that allowance is exhausted, so phase status **BLOCKED / FINAL CANDIDATE UNVERIFIED**. Requires separate approval for exactly one fresh CI verification, exact audit, then source+dedicated backup non-force sync. Never claim current source main advanced.
- No VPS access/action, real encrypted backup creation, R2 upload, Prisma migration, Compose update, DNS, mailserver, live restore, tag or release. Original R-06 17-gate decision remains NO-GO.

## AU-R2-UPDATE-01 — Final approved CI PASS; supersedes prior BLOCKED note (2026-11-20)

- Frozen Primary and dedicated backup source baseline: `4694d8cc20eec4392ebb5883b4c197e1bf6ee7da` (3/3 at entry).
- The user separately authorized exactly one final focused verification of the corrected executable `3f377dd6836c9726492eaaade451895c9595b9b4`.
- Independently retrieved GitHub CI [#44827143074](https://github.com/vibtoolshq/ReadBox/actions/runs/44827143074), event `push`, status **SUCCESS** at precisely `3f377dd6836c9726492eaaade451895c9595b9b4`. Job log confirms `AU_R2_EXACT_SCOPE_PASS 7`, `AU_R2_PYTHON_BASH_SYNTAX_PASS`, **10/10 tests PASS, 0 FAIL**, `npm run typecheck`, `AU_R2_MOCKED_REGRESSION_AND_TYPECHECK_PASS` and `AU_R2_DISPOSABLE_ONLY_NO_VPS_NO_R2_NO_RELEASE_PASS`.
- Prior Bash duplicate-tail and isolated ROOT shell fixture defects are both corrected and covered by the successful executable SHA. Subsequent documentation notes and a one-line CI trigger comment do not modify executable source.
- Scope: 7 implementation/test/workflow/docs files plus approved 8 notes. Existing backup agent/R2/Prisma/auth/UI/mailserver/Docker topology and live data unaffected.
- **SOURCE CODE + FOCUSED CI VERIFIED; publication and final exact-SHA backup parity pending as this documentation entry is authored.** Only non-force Primary + two dedicated backup refs sync and independent readback can close source phase. Do NOT infer VPS operational acceptance: actual age archive, R2 remote GET, migration, health and manual acceptance were not run. Full R-06 release stays NO-GO.

## 2026-11-20 — AU-R2-BOOTSTRAP-01 source amendment — BLOCKED after bounded CI

- User-approved frozen source/mirror SHA `72c139f4e96838ef0ed3476a8d4af91327b4fd42` and exact 14-file maximum Scope Lock. Root 1: pinned updater fetched stale allowed `origin/main` rather than Primary main. Root 2: old checkout cannot copy missing guarded scripts in-place without violating clean-worktree gate.
- Approved source candidate: `scripts/install/readbox-update.sh` now uses canonical Primary pinned fetch, preserving legacy unpinned origin behavior; `readbox-guarded-update.sh` permits root-only verified stage; new `readbox-update-bootstrap.sh` checks exact 3 refs, self Git blob, non-force ancestry, private temp stage, immutable stage blobs and clean checkout. Relevant disposable tests, CI and docs only. No backend, agent/R2, Docker, data, secrets, auth, Prisma, DNS or mailserver change.
- Focused disposable GitHub [#44831028239](https://github.com/vibtoolshq/ReadBox/actions/runs/44831028239) at `85c64c36bae86acbf28ebd197e0f307addb43073` FAILED after `AU_BOOTSTRAP_EXACT_SCOPE_PASS 7`: Bash parser at readbox-update.sh:128 (comparison broken across newline); later jobs SKIPPED.
- One permitted in-scope correction `18e507c68c1a807201bc92fc4e698701a666e755` repaired that line plus same Bash form in bootstrap file. Necessary recheck [#44831164135](https://github.com/vibtoolshq/ReadBox/actions/runs/44831164135) FAILED: exact Scope Lock 7 PASS; `bash -n` + Python compile PASS; combined Node 13/14 tests PASS, 1 test assertion FAIL because existing `tests/integration/au-r2-guarded-update.test.mjs:24` expects literal `backup_r2_gate.py" attest`, while staged updater now invokes `python3 "$receipt_helper" attest`. Typecheck and final no-deploy marker SKIPPED, not PASS.
- **STOP: one focused verification and one necessary recheck exhausted. AU-R2-BOOTSTRAP-01 BLOCKED, executable candidate NOT CI VERIFIED.** Do not make another source/test patch or CI run without new small blocker-only approval. Required follow-up: fix exact stale test assertion, one explicitly approved focused CI, exact audit and only then non-force Primary + 2 dedicated backup SHA sync. No live host commands, backup, R2, data migration, restore, release/tag. Production R-06 17-gate NO-GO unchanged.

## AU-R2-BOOTSTRAP-01 F-TEST-01 — separately approved final CI PASS (2026-11-20)

- This is a **superseding verification addendum**, preserving the earlier 1+1 failure chronology. Frozen source baseline: `72c139f4e96838ef0ed3476a8d4af91327b4fd42`. Current implementation branch: `implementation/readbox-au-r2-bootstrap01-20261120`.
- User-approved F-TEST-01 changed **only** `tests/integration/au-r2-guarded-update.test.mjs:24`: old assertion expected literal `backup_r2_gate.py" attest`, whereas guarded updater correctly invokes `python3 "$receipt_helper" attest` to support verified external staging. No executable runtime, bootstrap, R2/agent, auth, Prisma, mailserver or Docker configuration modified after candidate `18e507c68c1a807201bc92fc4e698701a666e755`.
- Git commit `f6fceeafc5933b1fdb8327e2589be825183bd5a9`; focused GitHub Actions [#44832329196](https://github.com/vibtoolshq/ReadBox/actions/runs/44832329196), **SUCCESS** at that exact SHA. Retrieved job log: `AU_BOOTSTRAP_EXACT_SCOPE_PASS 14`, `AU_BOOTSTRAP_SYNTAX_PASS`, **14 tests / 14 passed / 0 failed**, `AU_BOOTSTRAP_FOCUSED_VERIFY_PASS` (includes TypeScript typecheck), `AU_BOOTSTRAP_DISPOSABLE_NO_VPS_NO_R2_NO_RELEASE_PASS`.
- Approved final notes-only successor and final Primary + JILLU-Games/MdNurnobi-Dev dedicated backup **non-force, exact-SHA synchronization remain an independent closure gate**; do not claim the final SHA matched before readback. Local Windows repo synchronization, live VPS stage/backup/R2/update/health and manual acceptance are separate and NOT RUN in this source phase.
- Full ReadBox R-06 17-gate release decision remains NO-GO. No tag/release, live database migration or remote backups were touched.

## 2026-11-20 — AU-R2-BOOTSTRAP-01 / OPS-CMD-FIX-01 — CI-VERIFIED DOC BUG FIX

- Frozen baseline: `83513be70e70fdcfbdf5889b069db3d729e6f4ff`, 3/3 Primary and fixed JILLU-Games/MdNurnobi-Dev backup branches at phase entry. Exact root cause: documented outer `sudo bash -c '...'` had broken nested EXIT trap single-quote escaping; argument parsing split the one-command invocation. Existing audited runtime/updater paths were not edited.
- One narrow source commit `0c38a51ff65d5461fb5020d943863586ed8ffc18`: corrected **only** `docs/ADMIN-SYSTEM-UPDATE.md` trap quoting, appended mock-only argument and private temporary-file EXIT cleanup regression in `tests/operations/au-r2-bootstrap.test.mjs`, added solely new CI branch trigger in `.github/workflows/au-r2-bootstrap-ci.yml`. No VPS or real sudo invocation.
- One focused GitHub Actions [#44836416395](https://github.com/vibtoolshq/ReadBox/actions/runs/44836416395), SUCCESS at exact tested SHA: `AU_BOOTSTRAP_EXACT_SCOPE_PASS 14` (the existing baseline-to-phase allowed paths), `AU_BOOTSTRAP_SYNTAX_PASS`, **15 tests/15 pass/0 fail**, `AU_BOOTSTRAP_FOCUSED_VERIFY_PASS` (includes TypeScript), `AU_BOOTSTRAP_DISPOSABLE_NO_VPS_NO_R2_NO_RELEASE_PASS`. Mock test confirms five sudo arguments, correct inner Bash syntax and isolated cleanup on success/failure.
- After this **notes-only** addendum, final exact changed-path audit, Primary + two dedicated backup non-force SHA/tree sync and independent readback remain mandatory before fully closing source phase. Never infer sync from a successful CI or a local push.
- Live host staging, root-owned encrypted V2 backup, actual R2 remote receipt, migration, Compose/app health, operator/manual acceptance NOT RUN. Full R-06 release, NEXT-03/NEXT-04 live evidence and human 17-gate review remain NO-GO; separate host-specific authorization is mandatory.

## AU-PRISMA-CLI-01 — guarded updater read-only Prisma status correction (2026-11-21 UTC)
- User-approved frozen baseline: `84ca61c657e35b8f207d0ea1a4248834bb1f59db` (Primary and 2 fixed backup refs verified 3/3 at entry). Live VPS /opt/readbox still on `9c3d99d4ec26707c2aec3a5c9ee959dea39dcbb5`; operator's pre-update `/health/live` + `/health/ready` PASS but direct Prisma CLI `migrate status` failed `P1001` at `127.0.0.1:5432`. No live update attempted.
- Root cause: `Dockerfile:66–95` builds production `DATABASE_URL` via `./readbox-start.sh` wrapper, whereas direct `docker compose exec -T web node ... migrate status` bypasses that wrapper; `prisma.config.ts:7–10` defaults to local-development 127.0.0.1 when DATABASE_URL is unset.
- Exactly 3 source/test/CI trigger paths changed at tested commit `9e0b4a9e8463d3a86a83b156f079e9ffb3296447`: guarded updater's **post-update read-only status invocation only** now uses `exec -T -e SKIP_MIGRATIONS=true web ./readbox-start.sh node ... migrate status`; regression tests assert arguments, no implicit deploy and fail-closed handling; existing workflow adds only fix branch trigger.
- One focused disposable [CI #44844643775](https://github.com/vibtoolshq/ReadBox/actions/runs/44844643775) SUCCESS at tested commit: `AU_BOOTSTRAP_EXACT_SCOPE_PASS 14` (historical bootstrap-base diff), `AU_BOOTSTRAP_SYNTAX_PASS`, **16/16 Node tests PASS**, `AU_BOOTSTRAP_FOCUSED_VERIFY_PASS` (TypeScript included), `AU_BOOTSTRAP_DISPOSABLE_NO_VPS_NO_R2_NO_RELEASE_PASS`. Current-phase exact diff is 3 approved source/test/workflow paths; no Dockerfile, entrypoint, config, Prisma/schema or production files modified.
- Notes-only successor and non-force Primary/JILLU-Games/MdNurnobi-Dev dedicated backup final SHA/tree sync require independent readback before declaring phase fully CLOSED. **LIVE-VPS-UPDATE-01 remains BLOCKED** pending new pinned approved target and separate live host authorization; no production database operation, R2 upload, restore, Compose update, tag or release. Formal R-06 RG-01..17 NO-GO unchanged.

## LIVE-VPS-UPDATE-01 — guarded production update operational closure (2026-11-21 UTC)
- User-approved host: `vmi3585287` (`173.212.201.250`), installation `/opt/readbox`. Before update: clean `main` at `9c3d99d4ec26707c2aec3a5c9ee959dea39dcbb5`; frozen target `54e15ddfce5fd824fab89fdb1e2b3100d0b70dde` had three matching approved Git refs/tree.
- PuTTY guarded run emitted `AU_BOOTSTRAP_VERIFIED_TARGET_STAGED`, `AU_R2_PREFLIGHT_PASS`, `AU_R2_MANAGED_LOCAL_AND_REMOTE_SHA256_PASS`, `R05_ENCRYPTED_BACKUP_PASS`, `QIS01_ENCRYPTED_PRE_UPDATE_BACKUP_READY`, followed by non-force `9c3d99d..54e15dd` fast-forward and `QIS01_SAFE_COMPOSE_UPDATE_COMPLETED`. Fresh managed V2 age archive and remote verified receipt were attested within the existing authenticated gate; no secret, private key, backup ID or message contents copied into notes.
- **Automatic final completion markers were NOT seen:** a `timeout`/Docker Compose CLI process group remained stopped (`Tl`) after Prisma version notice. Operator inspected exact PID/PPID, verified no active updater lock, terminated only the isolated stopped verification process group, did NOT repeat backup, R2 upload or Git/Compose update. Reason for process stop is consistent with terminal job control, not conclusively proven.
- Recovery verification: `timeout --foreground 60s docker compose ... exec -T --interactive=false -e SKIP_MIGRATIONS=true web ./readbox-start.sh node ... migrate status </dev/null` reported PostgreSQL at `postgres:5432`, eight migrations, `Database schema is up to date!` and `PRISMA_STATUS_EXIT=0`. A separate read-only consolidated gate reported exact target HEAD, `WORKTREE_CLEAN`, all six Compose services healthy, backup agent `active`, application `/health/live` and `/health/ready` PASS, `POST_UPDATE_HEALTH_CHECK_PASS`.
- User confirmed **5/5 manual functional acceptance checks PASS**: admin login, dashboard/inbox, existing mail/attachment read-download, approved mailbox send/receive, logout/re-login. These five are user-observed, not independently re-run by this source-side Git closure.
- **Operational LIVE-VPS-UPDATE-01 PASS / manual acceptance complete**, subject to notes-only publication and exact three-repository post-sync readback. The VPS remains on deployed `54e15dd...`; notes-only closure Git SHA must **not** be interpreted as deployed/upgraded VPS code. No production restore, secrets/R2 deletion, source/UI/auth/Prisma/mailserver edit, tag or release. Full formal R-06 17-gate decision remains **NO-GO**.

## AU-CLI-JOBCTRL-01 — scoped source implementation and CI (2026-11-27 UTC)
- Frozen Primary `main` and two fixed dedicated backup refs: `d55c0ba300550f322928a56822b46e608216d3e0` / tree `ad259e75bc05b2eeeabe0ec6540f2b9642ca6010` (3/3 readback at phase entry). The validated 2026-11-21 deployed executable `54e15ddfce5fd824fab89fdb1e2b3100d0b70dde` differs from frozen main only in documentation; no application executable changes were introduced between the two before this patch.
- LIVE-VPS-UPDATE-01 original post-update Prisma CLI/timeout had Docker client state `Tl`, suppressed final `AU_R2_UPDATE_HEALTH_PASS` / bootstrap marker; separate `timeout --foreground`, `--interactive=false`, `</dev/null` read-only recovery PASS (8 migrations, exit 0). The exact signal and single causal flag remain unproven; this source fix addresses a defensible noninteractive stdin hazard without changing `timeout 60` process-group behavior.
- Exact source edit: only `scripts/install/readbox-guarded-update.sh` final read-only Prisma status command now adds Compose `--interactive=false` and `</dev/null`; keeps `exec -T`, `SKIP_MIGRATIONS=true`, `./readbox-start.sh`, `migrate status`, 60-second timeout and `POST_UPDATE_MIGRATION_STATUS_FAILED`. Existing `tests/integration/au-r2-guarded-update.test.mjs` now tests argv, deliberately supplied input being discarded, a failure and simulated timeout fail-closed, wrapper and no migrate deploy.
- **ONE CI:** Existing unchanged AU-R2 bootstrap workflow ran automatically from a push to the preexisting executable-equivalent `implementation/readbox-au-prisma-cli01-20261120` branch, candidate `f26809ae93b65eba6a8d816fb464ed673b596627`. [Run #46011011706](https://github.com/vibtoolshq/ReadBox/actions/runs/46011011706) **SUCCESS**; existing baseline scope audit 14 paths, syntax PASS, Node **16/16 PASS**, TypeScript PASS, no-VPS/no-R2/no-release gate PASS. This is **push-triggered, not workflow_dispatch**. Tested code/test blobs are copied unchanged into this main-based closure; doc updates alone follow.
- No VPS invocation, live Docker update, Prisma deploy, database mutation, backup/R2 operation, mailserver/DNS/auth/UI/Prisma schema change, tag or release. Current host still last operator-observed at `54e15dd...`; no live revalidation of future updater behavior. Notes+source publication and 3/3 non-force remote readback must be verified separately; formal R-06 17-gate decision remains **NO-GO**.
