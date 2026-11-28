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
