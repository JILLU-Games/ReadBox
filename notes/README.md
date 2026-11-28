# ReadBox — active audit notes

## Current authoritative freeze

Read [020 — current forensic baseline](020-CURRENT-FORENSIC-BASELINE-FREEZE-2026-11-27.md) before any new work. Immutable inspected input d18ce22dbecabc5288b70a51e1400322663999fa, tree 16f99c23481ad23f8f6ab5a9f27426d43c9e6487; 3/3 exact parity at input. Freeze publication advances HEAD through notes only; verify successor SHA/tree and fixed backup refs before next phase. VPS last observed at 9c3358b8880375e499b4572e0194ba0500bbde94; no redeployment for docs.

EMAIL-API-01/02 2/2 CLOSED, VPS-UPDATE-01 and EMAIL-API-DOCS-01 CLOSED. [Email API evidence index](email-api/README.md). Formal production NO-GO, seven OPEN findings and 17 unsigned gates. No next phase authorized.

## Audit discipline
Audit only the user-named feature/module, pin actual source SHA, inspect real source blocks and provide exact paths/line links. Distinguish observed behavior, missing capability, proposed requirement and unverified runtime risk. Do not write implementation plans prematurely or implement without approval. Preserve existing features, auth, schema and live data.

## Protected governance and evidence
[000 baseline](000-BASELINE-FREEZE.md), [001 release findings](001-PRODUCTION-RELEASE-BLOCKERS.md), [002 historical release roadmap](002-PRODUCTION-PHASE-ROADMAP.md), [003 progress](003-PHASE-PROGRESS-AND-CHANGE-LOG.md), [004 errors](004-ERROR-HANDLING-INVENTORY.md), [005 tracker](005-ACTUAL-IMPLEMENTATION-TRACKER.md), [006 release gates](006-VERIFICATION-AND-RELEASE-GATES.md), [007 contracts](007-VPS-MAILSERVER-CONTRACTS.md), [016 operator evidence](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md), [018 execution rules](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md), [019 historical freeze](019-CURRENT-FORENSIC-BASELINE-FREEZE-2026-11-27.md). These are required by AGENTS.md, release tests and/or historical acceptance; do not delete. The previous R-phase roadmap is not authorization for new feature work.

## Historical cleanup
Prior standalone audits, plans and obsolete feature indexes have been reduced to link-compatible archive pointers. Their original content is available in the [immutable pre-cleanup tree](https://github.com/vibtoolshq/ReadBox/tree/95831b8eede7a33b5d22e1686403b6d91c82cac2/notes). Historical progress, security/acceptance evidence, existing archive pointers and release governance remain intact. No source changes, live operations, or CI trigger intended for this notes-only audit branch.

## Python SDK planning (not implementation)

[Python SDK planning entrypoint](python-sdk/README.md): five phases, 0/5 implemented, first phase awaits separate approval. Planning inspected input adfbaef4684ca751c6489179c5208132c351d2fd; verify actual planning publication SHA/tree and all three fixed refs before work. Existing application release NO-GO unchanged.
