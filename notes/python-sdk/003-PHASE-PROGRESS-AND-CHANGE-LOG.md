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
