# 003 — Phase progress and append-only change log

Current: 0/5 implementation phases DONE; 5 remaining. Planning documents prepared; approval for SDK-PY-01 not yet granted. No SDK code/CI/tests exist at inspected input.

| Phase | State | Features / next | Evidence |
|---|---|---|---|
| Planning | DONE at document preparation; publication/parity external | forensic baseline, nine findings, five allowlists, contracts | 000/001/002/007 |
| SDK-PY-01 | PENDING APPROVAL | config/transport/client/metadata | NOT RUN |
| SDK-PY-02 | PENDING | six operations | NOT RUN |
| SDK-PY-03 | PENDING | formats/helpers/polling | NOT RUN |
| SDK-PY-04 | PENDING | security/platform matrix | NOT RUN |
| SDK-PY-05 | PENDING | docs/portable package | NOT RUN |

Only one active phase. State transitions: PENDING → APPROVED → IN_PROGRESS → VERIFIED → PUBLISHED → DONE after exact sync; FAILED/BLOCKED retains evidence; no fabricated counts.

## Append per attempt (template, not evidence)
- UTC timestamp; phase and explicit approval reference; frozen input SHA/tree and actual parity.
- Exact changed paths and sections; scope audit; new/changed behavior, protected unchanged features.
- Candidate/tested SHA/tree; CI URL/jobs/platforms, actual assertions, pass/fail/skips, fixture vs real; failure RCA and bounded correction, not hidden.
- Security checks/limits and risks; 004 error changes, 005 actual status, 006 gates; root notes 003–006 append.
- Published SHA/tree (external receipt if self-reference); 3/3 mirrors, Drive readback; closed count, remaining count, exact next phase approval.
- Formal application production NO-GO remains unless separate signed release gates.

No implementation approval implicit in this log.


## SDK-PY-01 — scoped CI acceptance (2026-11-28 UTC)

Approved planning input: `e9c84e64979ccc0f619ebbad94ddfd20d5724462`, tree `118fd6c0cca516870bb18bd93f7a5788c066fb25`; all three dedicated refs verified matching before implementation. Tested candidate `a4638ffdb38649d7ca96542d7e1c042e39b0787c`, tree `22fd161d6cce9ce4e5e5fdb5f53d66a8adc09bc3`, branch `sdk/py-01`. [CI #46088531157](https://github.com/vibtoolshq/ReadBox/actions/runs/46088531157), job 140803717710, attempt 1, terminal SUCCESS, Ubuntu/Python 3.12; actual log: 9 config + 15 engine = 24/24 test methods PASS, zero failures/skips, SDK_PY_01_SCOPE_METADATA_PASS. A01–A04 scoped PASS; A05–A20 NOT RUN. No rerun or application CI. Exact candidate tree: ten approved additions, no existing blob edits/deletions; closure permitted only eight trackers, no executable changes after CI. Canonical publication/mirror synchronization and Drive readback must be recorded externally (no self-referential commit SHA). Status VERIFIED, closure pending until exact 3/3 sync and Drive receipt. Formal application production release NO-GO; seven findings, 17 unsigned gates and two historical lint issues unchanged.

Foundation completed at source/CI level (1 of 5 implementation phases verified; 0 formally closed until receipt). New paths: SDK/python/ReadBox/{__init__,config,client,engine,exceptions,models}.py; SDK/python/pyproject.toml; SDK/python/tests/{test_config,test_engine}.py; .github/workflows/python-sdk-ci.yml. Existing 13 workflows unchanged. Next SDK-PY-02 requires fresh approval and publication parity, maximum 17 paths from 002; no Phase02–05 implementation here. The old planning snapshots above are historical, superseded for Phase01 only.


## SDK-PY-02 + B01 — scoped CI acceptance (2026-11-28 UTC)

Approved input `0b86a28d43bbc7da99a886f33d8f04ac09b7b894`, tree `1c0cbb8ab595531480237198f588d7dac005ade9`; exact SHA/tree parity 3/3 before work. SDK-PY-01 formally closed per Drive receipt. Tested candidate `93000788a4cf523c9fc4fb8e67ecf6537ad18ccd`, tree `6b27c2d2a5e78b44d8f7d1ecc06bdd4f96ffc676`, branch `sdk/py-02`. [CI #46091881451](https://github.com/vibtoolshq/ReadBox/actions/runs/46091881451), job 140814431585, attempt 1, terminal SUCCESS at 2026-11-28T01:12:09Z, Ubuntu/Python 3.12. Actual log 36/36 tests PASS (9 config, 15 transport, 12 endpoint), zero failures or unittest skips, 0 reruns. Phase01-specific workflow scope step conditionally skipped as designed; external exact Git-tree audit for Phase02. A05–A08 scoped PASS; A01–A04 historical acceptance retained and 24 foundation regressions PASS with the authorized B01 assertion evolution. A09–A20 NOT RUN. Ten candidate paths (five new, five modified); eight tracker-only closure edits; no post-CI executable changes. Canonical publication, mirror parity and Drive closure receipts recorded externally, not predicted self-hash. State VERIFIED pending sync. Application production NO-GO; seven original findings, 17 unsigned gates and two historical lint issues unchanged.

SDK-F03/F04 implementation complete in scope. Added SDK/python/ReadBox/{domains,mailboxes,messages,usage}.py and SDK/python/tests/test_endpoints.py; modified SDK/python/ReadBox/{__init__,client,engine,models}.py and SDK/python/tests/test_config.py. B01 explicit exception replaced only Phase01 resource-absence assertion with resource existence, stable instance and per-client independence assertions. Other test bytes preserved. No existing CI or config/exceptions changes. Revised maximum 18 paths (10 candidate + 8 trackers). 2/5 phases source/CI verified; 1/5 formally closed until Phase02 parity/Drive. Next SDK-PY-03 after closure and fresh approval (16-path maximum in 002), A09–A12; no helpers implemented here. Earlier planning status entries superseded only for Phase02.


## SDK-PY-03 — scoped CI acceptance (2026-11-28 UTC)

Approved input `d1e3f3f744c26902538d708f12d469920139dab1`, tree `f8403acf1d4661c12e0c7999d8c0223e8300d8ef`; verified 3/3 SHA/tree before implementation. SDK-PY-01/02 formally closed. Initial candidate `f8c4b8f70a43e8aa964cdb2033ebc7e96e1fa43c`, tree `6994df554919029add7bed9387ff3cd94f222b27`; [CI #46092774269](https://github.com/vibtoolshq/ReadBox/actions/runs/46092774269), job 140817258074, attempt 1, FAILURE: four test modules failed import due to class list method shadowing built-in list in new annotations (domains.py line 28). Four loader errors, not four executed test methods. Minimal in-scope repair quotes five newly introduced annotations in domains.py, mailboxes.py, messages.py; no test changes after initial CI. Final tested candidate `8ce359b5ec0e7277292b361fc3f61ea241791486`, tree `466c54c3d65c1eb90f820944eee3ed0005d500ab`, branch sdk/py-03. [CI #46092834739](https://github.com/vibtoolshq/ReadBox/actions/runs/46092834739), job 140817452069, attempt 1, terminal SUCCESS 2026-11-28T01:23:17Z, Ubuntu/Python 3.12. Actual logs 54/54 tests PASS: 9 config + 15 engine + 12 endpoints + 18 helpers, zero unittest skips/failures. One original CI plus one necessary defect recheck under AGENTS.md; no rerun of unchanged SHA. Phase01-only scope step skipped by branch condition; exact external tree audit. A09–A12 scoped PASS, prior A01–A08 retained; A13–A20 NOT RUN. Eight candidate paths (3 additions, 5 edits), eight tracker-only closure changes. No executable changes after final CI. Canonical publication, mirror parity and Drive receipt recorded externally. State VERIFIED pending synchronization. Formal application release NO-GO; seven findings, 17 unsigned gates, two historical lint issues unchanged.

SDK-F05–F07 implemented in approved scope. Added SDK/python/ReadBox/{pagination,helpers}.py and SDK/python/tests/test_helpers.py; modified SDK/python/ReadBox/{domains,mailboxes,messages,usage,__init__}.py (exports only for __init__). Existing 36 regression tests, engine/config/client/models/exceptions/CI workflow and all application files unchanged. 3/5 phases source/CI verified, 2/5 formally closed until Phase03 receipt. Next SDK-PY-04 after closure and fresh approval, 24-path maximum in 002, A13–A16. Earlier planning and initial failed attempt retained as historical evidence.
