# 002 — Five-phase implementation roadmap and exact path allowlists

Status: PROPOSED, not authorized to execute. Phase 01 starts only after separately approved exact publication SHA/tree and 3/3 parity. Phase order 01→02→03→04→05. A later phase may not pre-implement earlier/later scope.

## Shared closure path allowlist (each phase)
Only append/update its own phase evidence in these eight exact existing trackers: notes/003-PHASE-PROGRESS-AND-CHANGE-LOG.md; notes/004-ERROR-HANDLING-INVENTORY.md; notes/005-ACTUAL-IMPLEMENTATION-TRACKER.md; notes/006-VERIFICATION-AND-RELEASE-GATES.md; notes/python-sdk/003-PHASE-PROGRESS-AND-CHANGE-LOG.md; notes/python-sdk/004-ERROR-HANDLING-INVENTORY.md; notes/python-sdk/005-ACTUAL-IMPLEMENTATION-TRACKER.md; notes/python-sdk/006-VERIFICATION-AND-ACCEPTANCE-GATES.md. Never overwrite release verdicts or previous evidence. All other planning notes read-only unless separate approved correction. These eight paths are included in each phase below, not broad notes/** permission.

All paths below are repository-root relative. Add only designated new files; modify only specifically allowed file sections. No code outside SDK/python/ and the one named CI file. No .gitignore edits; prohibit committing caches, secrets, .env, .pyc, wheels, sdist, temporary build dirs. No app src/**, Prisma, existing tests/workflows, dependencies, .vibtools, docs/**, compose, deployment, auth, mailserver, live API/DNS/R2/VPS, tags or releases. No source mutation to address out-of-scope finding.

### SDK-PY-01 — Foundation & transport (F01–02)
Exact new paths (10, plus eight trackers = 18):
- SDK/python/ReadBox/__init__.py
- SDK/python/ReadBox/config.py
- SDK/python/ReadBox/client.py
- SDK/python/ReadBox/engine.py
- SDK/python/ReadBox/exceptions.py
- SDK/python/ReadBox/models.py
- SDK/python/pyproject.toml
- SDK/python/tests/test_config.py
- SDK/python/tests/test_engine.py
- .github/workflows/python-sdk-ci.yml
Config precedence, validated explicit HTTPS URL, secret repr redaction, no import/init network; client owns immutable per-instance config/transport, no resources until phase02; engine internal relative operation paths, no URL injection/redirect, TLS defaults, bounded response read, finite retry/deadline and internal shared request-budget hook for later helpers, sanitized structured errors. models.py base response metadata only. __init__ exports only implemented symbols. pyproject minimal package discovery, requires-python >=3.10, dependencies=[], 0.1.0.dev0, build-system tooling not runtime dependency. Workflow only SDK candidate branches sdk/py-* and SDK/ or dedicated workflow path changes (no main trigger; no production credentials, minimal contents:read, no artifact release), run stdlib unittest discovery on Ubuntu Python 3.12 in 01–03. Runner/action pins verified when implementing, no guessed digest. Test config/transport/no-network with injected fake opener/clock; no endpoint wrappers yet. Gates A01–A04.

### SDK-PY-02 — Exact API wrappers (F03–04)
Exact new paths (5):
- SDK/python/ReadBox/domains.py
- SDK/python/ReadBox/mailboxes.py
- SDK/python/ReadBox/messages.py
- SDK/python/ReadBox/usage.py
- SDK/python/tests/test_endpoints.py
Exact modify paths (4): SDK/python/ReadBox/client.py (resource wiring); SDK/python/ReadBox/__init__.py (public exports); SDK/python/ReadBox/models.py (typed response records/parse); SDK/python/ReadBox/engine.py (fixed route allowlist and operation-specific statuses, no general refactor). Plus eight trackers = 17 paths maximum. Implement six operations only, page parameters on lists, strict UUID and local-part validation, create with caller-provided durable idempotency key or once-generated returned key, same payload across retries; distinguish 201/200; no silent new-key retry; error includes recoverable key and normalized payload metadata without logging it; internal list request budget passthrough for Phase 03. Server schema details in 007. No polling or automatic page iteration yet. Mock contract tests including unknown fields tolerance and missing/type-invalid required fields. Gates A05–A08. If exceptions require change outside this allowlist, request a scope exception before editing.

### SDK-PY-03 — Reusable automation (F05–07)
Exact new paths (3): SDK/python/ReadBox/pagination.py; SDK/python/ReadBox/helpers.py; SDK/python/tests/test_helpers.py.
Exact modify paths (5): SDK/python/ReadBox/domains.py (get/find/names); SDK/python/ReadBox/mailboxes.py (iter/list_all/find/random); SDK/python/ReadBox/messages.py (iter/list_all/latest/filter/wait/formats); SDK/python/ReadBox/usage.py (quota helpers); SDK/python/ReadBox/__init__.py (exports only). Plus eight trackers = 16 paths maximum. Bounded pagination, dedup and clamp handling; finite poll monotonic deadline and max scans/requests; caller-supplied known UUID exclusions, sender/subject/date filters, optional OTP extraction and link extraction purely offline; no automatic navigation or submission. Random local part via secrets, one operation only; no loop on conflict. Server sanitized HTML is untrusted for app rendering; JSON preserves exact API fields. Gates A09–A12.

### SDK-PY-04 — Security and compatibility (F08)
Exact new paths (3): SDK/python/tests/test_security.py; SDK/python/tests/test_regression.py; SDK/python/tests/test_contract.py.
Exact modify paths (1 mandatory + 12 conditional): .github/workflows/python-sdk-ci.yml (Windows/Linux matrix Python 3.10, 3.12, 3.14, bounded jobs); SDK/python/ReadBox/config.py; engine.py; client.py; exceptions.py; models.py; domains.py; mailboxes.py; messages.py; usage.py; pagination.py; helpers.py; __init__.py (each under SDK/python/ReadBox/, only proven defect fix, no feature expansion). Plus eight trackers = 24 paths maximum. Existing test files read-only; add new targeted regressions. Contract parity read-only source and existing OpenAPI, do not change server if drift. If compatibility runner unsupported, record BLOCKED with exact platform; do not silently reduce matrix. One consolidated CI; prior success not rerun separately. Gates A13–A16.

### SDK-PY-05 — Docs, distribution and final acceptance (F09)
Exact new paths (10): SDK/README.md; SDK/MANIFEST.md; SDK/python/README.md; SDK/python/MANIFEST.md; SDK/python/CHANGELOG.md; SDK/python/ReadBox/README.md; SDK/python/ReadBox/MANIFEST.md; SDK/python/examples/quickstart.py; SDK/python/examples/inbound_workflow.py; SDK/python/tests/test_distribution.py.
Exact modify paths (2): SDK/python/pyproject.toml (metadata/package inclusion, final 1.0.0 candidate version); .github/workflows/python-sdk-ci.yml (add disposable install/wheel smoke to existing candidate matrix). Plus eight trackers = 20 paths maximum. Local portable copy and isolated wheel/local install, package docs inclusion, README/config/usage/API and complete examples (synthetic placeholders only, explicit opt-in for manual create; no code execution on import). No publish or tag. Build tooling for local wheel may be a build-only dependency; explicitly verify zero runtime dependencies. No wheel/sdist artifacts in repository. License provenance review required before external redistribution; internal readiness does not assert legal clearance. Gates A17–A20.

## Exact execution discipline
Read AGENTS.md, 000, 001, 007, 006 and latest 003/005. Verify main + mirrors and preceding commit; candidate branch sdk/py-01 etc. Use one bounded SDK CI at exact candidate SHA, one exact patch/security audit, at most necessary scoped failure recheck. If failure or runner missing, record FAILED/BLOCKED and stop. Update closure trackers with candidate SHA/tree, run/job IDs, assertions, evidence type, scope and limitations; actual publication successor may contain notes only. Non-force canonical publication only after accepted verification; operator single-line CMD for two fixed backup refs, verify parity 3/3; Drive memory closure. No separate app CI or VPS action. Never label a candidate accepted without proof.

## Phase 01 approval (proposal)
APPROVED — ReadBox SDK-PY-01 Foundation & Core Engine. Use the published SDK planning successor SHA/tree after fresh 3/3 verification. Follow exact 18-path maximum Phase 01 allowlist above (10 new + 8 tracker updates), 007 design, A01–A04 gates. Implement only config/client/transport/exceptions/base models/metadata and focused tests/workflow; no endpoint wrappers, helpers or packaging publication. One bounded disposable SDK CI, exact patch/security audit, tracker updates, accepted commit and non-force mirror parity/Drive closure. No app code/UI/auth/Prisma/mailserver, real API request or secret, VPS, release or tag. Stop on drift/failure. Formal ReadBox production NO-GO.
