# 005 — Actual working versus planned tracker

Evidence input: [000](000-BASELINE-FREEZE.md). 0/5 SDK phases implemented. Distinguish backend capability from Python SDK readiness.

| Capability | Backend source/CI state | SDK state | Owner |
|---|---|---|---|
| Bearer HTTPS, user eligibility, five scopes | SOURCE/CI ACCEPTED | NOT IMPLEMENTED | 01/02 |
| Global config, per-client isolation, stdlib engine | N/A | NOT IMPLEMENTED | 01 |
| GET domains | SOURCE/CI ACCEPTED | NOT IMPLEMENTED | 02 |
| GET mailboxes | SOURCE/CI ACCEPTED | NOT IMPLEMENTED | 02 |
| POST mailboxes + idempotent replay | SOURCE/CI ACCEPTED | NOT IMPLEMENTED | 02 |
| GET messages list | SOURCE/CI ACCEPTED | NOT IMPLEMENTED | 02 |
| GET message detail | SOURCE/CI ACCEPTED | NOT IMPLEMENTED | 02 |
| GET usage | SOURCE/CI ACCEPTED | NOT IMPLEMENTED | 02 |
| Pagination iteration, domain lookup, random address | list/create source exists | NOT IMPLEMENTED | 03 |
| HTML/PlainText/JSON | detail has sanitizedHtmlBody/textBody/JSON | NOT IMPLEMENTED | 03 |
| Sender/subject/date filters, latest, wait | SDK-local only | NOT IMPLEMENTED | 03 |
| OTP/link extraction | SDK-local only, never submit/open | NOT IMPLEMENTED | 03 |
| Quota/rate helpers | usage fields and 429 source exist | NOT IMPLEMENTED | 03 |
| Security/platform and packaging | N/A | NOT RUN | 04/05 |
| SDK v1.0.0 | target only | NOT RELEASED | 05 |
| Live authenticated integration | NOT INDEPENDENTLY VERIFIED | NOT RUN | separate approval |

API request/approval/key issue operator screenshot historical; no live authenticated endpoint response proven. No sending, delete, raw MIME, attachment download, mark-read, domain creation or admin RPC in external API. Do not claim those implemented in SDK.

Per phase append: capability ID, implementation file/function, tested SHA, run/job/assertion, actual outcome, limitation, publication/parity. Only mark VERIFIED after actual test proof, DONE after closure. No mock claim of live acceptance.


## SDK-PY-01 — scoped CI acceptance (2026-11-28 UTC)

Approved planning input: `e9c84e64979ccc0f619ebbad94ddfd20d5724462`, tree `118fd6c0cca516870bb18bd93f7a5788c066fb25`; all three dedicated refs verified matching before implementation. Tested candidate `a4638ffdb38649d7ca96542d7e1c042e39b0787c`, tree `22fd161d6cce9ce4e5e5fdb5f53d66a8adc09bc3`, branch `sdk/py-01`. [CI #46088531157](https://github.com/vibtoolshq/ReadBox/actions/runs/46088531157), job 140803717710, attempt 1, terminal SUCCESS, Ubuntu/Python 3.12; actual log: 9 config + 15 engine = 24/24 test methods PASS, zero failures/skips, SDK_PY_01_SCOPE_METADATA_PASS. A01–A04 scoped PASS; A05–A20 NOT RUN. No rerun or application CI. Exact candidate tree: ten approved additions, no existing blob edits/deletions; closure permitted only eight trackers, no executable changes after CI. Canonical publication/mirror synchronization and Drive readback must be recorded externally (no self-referential commit SHA). Status VERIFIED, closure pending until exact 3/3 sync and Drive receipt. Formal application production release NO-GO; seven findings, 17 unsigned gates and two historical lint issues unchanged.

Foundation version 0.1.0.dev0, distribution name readbox-sdk, declared Python >=3.10, zero runtime dependencies (setuptools is build tooling). Config/client/engine/base Response and exception classes present, mock-tested on Python 3.12 only; independent clients, no eager network, public client lifecycle, internal transport. Six public resource wrappers remain NOT IMPLEMENTED; no live API acceptance; packaging install/copy distribution, Windows and Python version matrix NOT RUN. Do not equate foundation with a usable full Email API SDK.
