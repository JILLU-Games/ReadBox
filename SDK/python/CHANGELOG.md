# Changelog

## 1.0.0 candidate — SDK-PY-05 + B01
- Local wheel and portable folder documentation, manifests, safe opt-in examples and distribution tests.
- Runtime and metadata version synchronized; no feature changes.
- Historical distribution acceptance: [CI #46096155541](https://github.com/vibtoolshq/ReadBox/actions/runs/46096155541), Ubuntu/Windows Python 3.10/3.12/3.14, 79 tests per job (474 executions), portable and wheel smoke 6/6 each. Source/CI and phase closure were accepted; this remains a local candidate. No PyPI publication or tag.

## 0.1.0.dev0 — development phases
- SDK-PY-01: immutable config, synchronous stdlib HTTPS transport and typed errors.
- SDK-PY-02: six v1 operations, five scopes, typed projections and idempotent creation.
- SDK-PY-03: bounded pagination, lookup, polling, OTP/link and quota helpers.
- SDK-PY-04 + A01: TLS keylog protection, JSON/framing/redirect/retry/deadline hardening, strict IPv6 validation and Python 3.10/3.12/3.14 compatibility. Historical failed CI retained; final run 46094603407 accepted 450/450 synthetic test executions.

See [SDK evidence index](../../notes/python-sdk/README.md) for evidence. No live API or production release claim. External redistribution requires provenance clearance.
