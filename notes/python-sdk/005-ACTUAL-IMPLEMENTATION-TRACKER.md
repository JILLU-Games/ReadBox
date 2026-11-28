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
