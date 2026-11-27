# ReadBox — active audit notes

Current feature audit: [User Email API — source-only forensic audit](001-USER-EMAIL-API-SOURCE-AUDIT.md). [Two-phase exact development roadmap and evidence index](email-api/README.md). Planning only; no implementation authorized.

Inspected CI-accepted development SHA: `95831b8eede7a33b5d22e1686403b6d91c82cac2`; tree `4000a0986c5dadfa2536a7877f7f946bccdf430c`. Published main and two dedicated backups remain `501e03a759eec428fd59c0a46c0755673bbde6fd`; combined R06 closure pending. Formal production release NO-GO.

## User Email API planning

[000–008 evidence and exact phase Scope Locks](email-api/README.md). Current implementation 0/2; next EMAIL-API-01 awaiting explicit approval. Old source-only report remains historical evidence.

## Audit discipline
Audit only the user-named feature/module, pin actual source SHA, inspect real source blocks and provide exact paths/line links. Distinguish observed behavior, missing capability, proposed requirement and unverified runtime risk. Do not write implementation plans prematurely or implement without approval. Preserve existing features, auth, schema and live data.

## Protected governance and evidence
[000 baseline](000-BASELINE-FREEZE.md), [001 release findings](001-PRODUCTION-RELEASE-BLOCKERS.md), [002 historical release roadmap](002-PRODUCTION-PHASE-ROADMAP.md), [003 progress](003-PHASE-PROGRESS-AND-CHANGE-LOG.md), [004 errors](004-ERROR-HANDLING-INVENTORY.md), [005 tracker](005-ACTUAL-IMPLEMENTATION-TRACKER.md), [006 release gates](006-VERIFICATION-AND-RELEASE-GATES.md), [007 contracts](007-VPS-MAILSERVER-CONTRACTS.md), [016 operator evidence](016-LIVE-INBOUND-DEPLOYMENT-ACCEPTANCE.md), [018 execution rules](018-PHASE-EXECUTION-AND-CLOSURE-TEMPLATE.md), [019 historical freeze](019-CURRENT-FORENSIC-BASELINE-FREEZE-2026-11-27.md). These are required by AGENTS.md, release tests and/or historical acceptance; do not delete. The previous R-phase roadmap is not authorization for new feature work.

## Historical cleanup
Prior standalone audits, plans and obsolete feature indexes have been reduced to link-compatible archive pointers. Their original content is available in the [immutable pre-cleanup tree](https://github.com/vibtoolshq/ReadBox/tree/95831b8eede7a33b5d22e1686403b6d91c82cac2/notes). Historical progress, security/acceptance evidence, existing archive pointers and release governance remain intact. No source changes, live operations, or CI trigger intended for this notes-only audit branch.
