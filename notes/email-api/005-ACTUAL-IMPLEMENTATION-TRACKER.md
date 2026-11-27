# 005 — Actual implementation vs planned feature

| Capability | Current source evidence | Current state | Owner |
|---|---|---|---|
| Browser auth | src/auth.ts:43–119, current-user.ts:26–95 | EXISTS / existing CI | preserve |
| Domain discovery/eligibility | messages/service.ts:748–854; mailboxes/service.ts:367–439 | EXISTS / source | reuse |
| User self mailbox + membership | messages/service.ts:856–938; mailboxes/service.ts:503–660 | EXISTS / source | reuse |
| Inbound indexing | ingestion/service.ts:391–430 | EXISTS / source, R06 isolated CI | preserve |
| User inbox/retention | messages/service.ts:289–335,442–498,1056–1432 | EXISTS / source | reuse |
| Existing user/admin control | vcon/users/control/actions.ts:90–125,143–197 | EXISTS / source | preserve |
| API grant/request/key and atomic daily quota | no dedicated schema in full inventory | NOT IMPLEMENTED | 01 |
| API domain/mailbox/message/usage REST | no /api/v1 user email route in tree | NOT IMPLEMENTED | 01 |
| API read-only detail | current UI detail auto-read | NOT IMPLEMENTED | 01 |
| User API management and Admin API management | existing navigation only | NOT IMPLEMENTED | 02 |
| API recovery credential safety and legacy restore compatibility | full database restore existing, API state not yet present | NOT IMPLEMENTED / NOT RUN | 02 |
| End-to-end external API use and docs | new feature | NOT IMPLEMENTED | 02 |

No actual new feature accepted; 0/2 phases. Existing R06 candidate disposable CI success is not new API acceptance or fresh live verification. After each phase append exact tests/source and update only evidenced capabilities; production still NO-GO.
