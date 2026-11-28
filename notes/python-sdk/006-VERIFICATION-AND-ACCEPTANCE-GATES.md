# 006 — SDK acceptance gates (all NOT RUN)

Use deterministic stdlib unittest + synthetic JSON, injectable transport/clock/random; no real secrets, DNS or internet requests in test execution. One SDK candidate CI per approved phase, minimal failure-only correction and necessary recheck. No application CI, deployment or release. Test commands proposed: from SDK/python, python -m unittest discover -s tests -p "test_*.py" -v; use CI timeouts and no persistent artifacts. Actual test counts recorded only after run. Do not assume commands executed in planning.

| Gate | Phase | Required actual proof |
|---|---|---|
| A01 | 01 | Import/config zero network; explicit per-client values > environment > defaults, missing key fail closed, per-client isolation; no secret repr |
| A02 | 01 | HTTPS exact /api/v1 path, reject credentials/query/fragment/HTTP/unsafe path, no redirects even same-origin, strict TLS, no env proxy |
| A03 | 01 | Fake opener verifies Bearer header, finite socket timeout, bounded bytes/JSON/attempts, safe exception fields, no automatic POST retries |
| A04 | 01 | stdlib-only runtime, foundation public imports, no resource wrappers before 02, workflow exact candidate branch scope; all existing app blobs unchanged |
| A05 | 02 | 6/6 method/path/status mappings, 5/5 scope documentation; exact request params/body, no query token |
| A06 | 02 | Source projection parity, nullable list timestamp/non-null detail, empty strings, decimal sizeBytes string, strict required type validation (bool not int), harmless extra fields handled |
| A07 | 02 | UUID variant/version, raw localPart length then normalization, reserved names, 16 KiB body and key syntax; invalid input zero transport |
| A08 | 02 | 201 vs 200 replay, same key+body on explicit replay, ambiguous outcome preserves key, 409 mismatch/pending stop; no write hidden behind constructor or GET |
| A09 | 03 | Page clamp and empty/duplicate/shrinking pages; bounded scans, dedup by UUID; no false full list or infinite loop |
| A10 | 03 | HTML/text/JSON exact fields, no body logging, no rendering/network, OTP configurable pattern and explicit no/multiple-match behavior, links never opened |
| A11 | 03 | Bounded poll with monotonic clock, known UUID exclusion, filters, timeout and error handling; no indefinite wait; no old-message false success |
| A12 | 03 | Usage reserved/remaining/zero cap; rate vs quota; random local part valid, no repeated create; multiple clients independent |
| A13 | 04 | Malicious redirect/path/header injection, TLS, secret leakage, malformed responses, large body, Retry-After bounds, HTTP 4xx/5xx and network failure matrix |
| A14 | 04 | Windows + Ubuntu Python 3.10, 3.12, 3.14 matrix all six jobs terminal PASS; no silent skips (3.10 compatibility not vendor support assertion) |
| A15 | 04 | Existing SDK tests and source/contract parity, no new server endpoints or unapproved code changes; preserve prior failures |
| A16 | 04 | No external runtime deps; fail-closed security audit, exact diff and zero real credential fixture |
| A17 | 05 | Copy ReadBox/ into clean temporary app; import and fake integration without package install, no network |
| A18 | 05 | Build local wheel in disposable CI, install --no-deps into fresh venv, import outside source tree, distribution metadata/version 1.0.0 and zero Requires-Dist; no repo artifacts |
| A19 | 05 | All docs/manifest/examples match public API signatures; six operation fake integration including explicit create, read formats, quota; no real account or unattended writes |
| A20 | 05 | Final full SDK matrix/packaging evidence, exact scope audit, root/subsystem trackers, canonical publication, backups 3/3 and Drive readback; no PyPI/tag/release |

All gate outcomes pending. A20 does not sign R-06 RG-01..17. Production/live SDK acceptance and distribution license approval separate. If a gate cannot be executed, report BLOCKED/NOT RUN; no inferred PASS.


## SDK-PY-01 — scoped CI acceptance (2026-11-28 UTC)

Approved planning input: `e9c84e64979ccc0f619ebbad94ddfd20d5724462`, tree `118fd6c0cca516870bb18bd93f7a5788c066fb25`; all three dedicated refs verified matching before implementation. Tested candidate `a4638ffdb38649d7ca96542d7e1c042e39b0787c`, tree `22fd161d6cce9ce4e5e5fdb5f53d66a8adc09bc3`, branch `sdk/py-01`. [CI #46088531157](https://github.com/vibtoolshq/ReadBox/actions/runs/46088531157), job 140803717710, attempt 1, terminal SUCCESS, Ubuntu/Python 3.12; actual log: 9 config + 15 engine = 24/24 test methods PASS, zero failures/skips, SDK_PY_01_SCOPE_METADATA_PASS. A01–A04 scoped PASS; A05–A20 NOT RUN. No rerun or application CI. Exact candidate tree: ten approved additions, no existing blob edits/deletions; closure permitted only eight trackers, no executable changes after CI. Canonical publication/mirror synchronization and Drive readback must be recorded externally (no self-referential commit SHA). Status VERIFIED, closure pending until exact 3/3 sync and Drive receipt. Formal application production release NO-GO; seven findings, 17 unsigned gates and two historical lint issues unchanged.

A01 PASS: fresh import/no network, config precedence/missing key, isolation and repr; A02 PASS: strict base and relative paths, redirect policy, TLS defaults and proxy disabled; A03 PASS: fake opener Bearer, finite timeout, response bounds, malformed/duplicate JSON, redaction, retry budget and no automatic POST retry; A04 PASS: pinned CI scope/metadata, public foundation/no resource wrappers, exact ten added paths. Tests are synthetic; not actual TLS handshake/live credentials or cross-platform/installation evidence. Residual Phase04 review: SSLKEYLOGFILE inheritance and exponent-overflow JSON numeric edge; not tested. A05–A20 remain NOT RUN, all R06 release gates unchanged.


## SDK-PY-02 + B01 — scoped CI acceptance (2026-11-28 UTC)

Approved input `0b86a28d43bbc7da99a886f33d8f04ac09b7b894`, tree `1c0cbb8ab595531480237198f588d7dac005ade9`; exact SHA/tree parity 3/3 before work. SDK-PY-01 formally closed per Drive receipt. Tested candidate `93000788a4cf523c9fc4fb8e67ecf6537ad18ccd`, tree `6b27c2d2a5e78b44d8f7d1ecc06bdd4f96ffc676`, branch `sdk/py-02`. [CI #46091881451](https://github.com/vibtoolshq/ReadBox/actions/runs/46091881451), job 140814431585, attempt 1, terminal SUCCESS at 2026-11-28T01:12:09Z, Ubuntu/Python 3.12. Actual log 36/36 tests PASS (9 config, 15 transport, 12 endpoint), zero failures or unittest skips, 0 reruns. Phase01-specific workflow scope step conditionally skipped as designed; external exact Git-tree audit for Phase02. A05–A08 scoped PASS; A01–A04 historical acceptance retained and 24 foundation regressions PASS with the authorized B01 assertion evolution. A09–A20 NOT RUN. Ten candidate paths (five new, five modified); eight tracker-only closure edits; no post-CI executable changes. Canonical publication, mirror parity and Drive closure receipts recorded externally, not predicted self-hash. State VERIFIED pending sync. Application production NO-GO; seven original findings, 17 unsigned gates and two historical lint issues unchanged.

A05 PASS: six operation URL/method/body/header/status and five distinct scope mappings, no query credentials; A06 PASS: typed projection and every required-field negative, nullable list/detail distinction, decimal big integer as string, empty strings, bool/int negatives, extra-field tolerance and raw copy; A07 PASS: UUID, raw local part, 13 reserved names, key syntax, pagination negatives, zero dispatch for invalid inputs, existing 16 KiB transport guard regression; A08 PASS: 200 replay versus 201 created, normalized original key/body retained through synthetic ambiguous failures, explicit replay, typed 409/429, zero auto POST retry, client setup no requests. Timestamp values validated by required type, not full date-time semantics; server usage/count authoritative. Scope verified by tree diff; tests synthetic not actual server authorization. No production application gate changes. A09–A20 pending.
