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


## SDK-PY-02 + B01 — scoped CI acceptance (2026-11-28 UTC)

Approved input `0b86a28d43bbc7da99a886f33d8f04ac09b7b894`, tree `1c0cbb8ab595531480237198f588d7dac005ade9`; exact SHA/tree parity 3/3 before work. SDK-PY-01 formally closed per Drive receipt. Tested candidate `93000788a4cf523c9fc4fb8e67ecf6537ad18ccd`, tree `6b27c2d2a5e78b44d8f7d1ecc06bdd4f96ffc676`, branch `sdk/py-02`. [CI #46091881451](https://github.com/vibtoolshq/ReadBox/actions/runs/46091881451), job 140814431585, attempt 1, terminal SUCCESS at 2026-11-28T01:12:09Z, Ubuntu/Python 3.12. Actual log 36/36 tests PASS (9 config, 15 transport, 12 endpoint), zero failures or unittest skips, 0 reruns. Phase01-specific workflow scope step conditionally skipped as designed; external exact Git-tree audit for Phase02. A05–A08 scoped PASS; A01–A04 historical acceptance retained and 24 foundation regressions PASS with the authorized B01 assertion evolution. A09–A20 NOT RUN. Ten candidate paths (five new, five modified); eight tracker-only closure edits; no post-CI executable changes. Canonical publication, mirror parity and Drive closure receipts recorded externally, not predicted self-hash. State VERIFIED pending sync. Application production NO-GO; seven original findings, 17 unsigned gates and two historical lint issues unchanged.

Six wrappers operational in offline mocked transport: Domains.list, Mailboxes.list/create, Messages.list/get, Usage.get. Frozen typed models Domain/Mailbox/CreatedMailbox/MessageSummary/MessageDetail/UsageSnapshot/Page/CreateResult/CreateRecovery; snake_case attributes, wire-name to_dict, tuple page items/address arrays, explicit MessageDetail.raw_dict copy for later format helper. Required fields checked, extra fields ignored by typed projections and preserved in detail raw copy; empty strings and list nullable receivedAt supported, detail non-null string and sizeBytes decimal string. No automatic pagination, polling, filtering, OTP/link extraction or format convenience methods yet. All six scopes mappings are five distinct scopes (6 operations, 5 scopes). No real API, no Windows matrix, no installed wheel or portable acceptance. Version 0.1.0.dev0 unchanged.
