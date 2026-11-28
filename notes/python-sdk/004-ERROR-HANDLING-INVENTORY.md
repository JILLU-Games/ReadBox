# 004 — Error contract and handling inventory

Observed server source: [src/core/email-api/contracts.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/contracts.ts#L8-L18), [src/core/email-api/http.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/http.ts#L14-L30), [src/core/email-api/service.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/service.ts#L56-L67), [src/core/email-api/usage.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/usage.ts#L13-L50). Existing SDK handling: NONE; proposed handling below.

```ts
const safe=error instanceof ApiError?error:unavailable();
return apiResponse({error:{code:safe.code,message:safe.message,requestId,...(safe.resetAt?{resetAt:safe.resetAt}:{})}},safe.status,requestId,safe.retryAfter?{"Retry-After":String(safe.retryAfter)}:{});
```
Actual safe envelope; X-Request-ID header, Retry-After seconds when supplied; no raw internal exception.

| Status / code | Proposed typed SDK error | Retry / action |
|---|---|---|
| 400 invalid_input, https_required | InvalidRequestError | no; validate config/arguments |
| 401 invalid_key | AuthenticationError | no; missing/expired/revoked indistinguishable |
| 403 forbidden | PermissionDeniedError | no; server scope/grant/policy |
| 404 not_found | NotFoundError | no; inaccessible indistinguishable |
| 405 method_not_allowed | MethodNotAllowedError | no; wrapper defect if supported path |
| 409 mailbox_conflict | MailboxConflictError | no automatic fresh address/key |
| 409 idempotency_mismatch | IdempotencyMismatchError | no; same key different normalized input |
| 409 operation_pending | OperationPendingError | stop/reconcile, keep original key |
| 413 body_too_large | PayloadTooLargeError | no |
| 415 unsupported_media_type | UnsupportedMediaTypeError | no |
| 429 rate_limited | RateLimitError | GET only bounded retry within budget and Retry-After; POST surface, caller may retry same key |
| 429 daily_limit | DailyLimitError | no; resetAt informational |
| 503 unavailable | ServiceUnavailableError | GET bounded retry; POST ambiguous, preserve key |
| other HTTP status/code | ApiError | no retry except explicitly allowlisted GET 502/504/503 |
| malformed/non-JSON/oversize response | ProtocolError | no raw body in exception; POST uncertain |
| connection/socket timeout | TransportError/TimeoutError | bounded GET retry; POST uncertain |
| TLS/cert failure, redirect, proxy misuse | SecurityError | no retry; no forwarded credentials |
| invalid client config/argument | ConfigurationError/ValidationError | no network |
| pagination/poll limit | PaginationLimitError/PollTimeoutError | stop; no hidden endless scan |
| unknown create outcome | AmbiguousCreateError | key retained, caller reconciles/reuses exact key and payload; never generate new key implicitly |

Error attributes: status optional, code optional, request_id sanitized and bounded, retry_after optional seconds, reset_at optional UTC string; no response body, secret, authorization header, raw URL with params, raw transport exception chains or email payload in repr/log. Do not parse arbitrary server error message into diagnostics; safe SDK message mapping. Treat non-JSON HTTP status as status-aware error, malformed success as ProtocolError. Reject invalid Retry-After values and cap waiting by budget; never sleep beyond deadline; no automatic POST retry (explicit replay allowed). GET attempts max config default 3 total; default 10s per blocking socket operation, retry/poll budgets monotonic cooperative not absolute OS wall clock; blocked DNS/socket phases can overrun, document limitation. No insecure SSL toggle, redirects or environment proxy use by default.

Append actual tests/results per phase; all SDK errors PROPOSED / NOT RUN. Existing server 401/403/429/409 semantics remain authoritative.


## SDK-PY-01 — scoped CI acceptance (2026-11-28 UTC)

Approved planning input: `e9c84e64979ccc0f619ebbad94ddfd20d5724462`, tree `118fd6c0cca516870bb18bd93f7a5788c066fb25`; all three dedicated refs verified matching before implementation. Tested candidate `a4638ffdb38649d7ca96542d7e1c042e39b0787c`, tree `22fd161d6cce9ce4e5e5fdb5f53d66a8adc09bc3`, branch `sdk/py-01`. [CI #46088531157](https://github.com/vibtoolshq/ReadBox/actions/runs/46088531157), job 140803717710, attempt 1, terminal SUCCESS, Ubuntu/Python 3.12; actual log: 9 config + 15 engine = 24/24 test methods PASS, zero failures/skips, SDK_PY_01_SCOPE_METADATA_PASS. A01–A04 scoped PASS; A05–A20 NOT RUN. No rerun or application CI. Exact candidate tree: ten approved additions, no existing blob edits/deletions; closure permitted only eight trackers, no executable changes after CI. Canonical publication/mirror synchronization and Drive readback must be recorded externally (no self-referential commit SHA). Status VERIFIED, closure pending until exact 3/3 sync and Drive receipt. Formal application production release NO-GO; seven findings, 17 unsigned gates and two historical lint issues unchanged.

Implemented safe typed exceptions and status/code mapping, bounded request/response and strict JSON object handling (duplicate keys and nonfinite literals rejected), redacted diagnostics, no auto POST retry; GET attempts capped and delay constrained by cooperative monotonic budget, no redirects, default verified TLS, no environment proxy. Invalid base URL/key/limits/path/query/POST metadata fail before dispatch. Config keeps secret outside dataclass fields to exclude repr/asdict and blocks pickle; this is not an in-memory vault. Remaining Phase04 hardening review: ssl.create_default_context may honor operator SSLKEYLOGFILE (do not set it in SDK environment); numeric exponent overflow can yield infinity despite rejecting NaN/Infinity literals. Neither edge was exercised by this CI; not claim exhaustive fail-closed JSON/TLS security. Deadline is cooperative, not hard DNS/socket cancellation. Ambiguous create recovery, operation-specific routes and endpoint status rules deferred Phase02, polling budget callers Phase03. No real API key or network used in tests.


## SDK-PY-02 + B01 — scoped CI acceptance (2026-11-28 UTC)

Approved input `0b86a28d43bbc7da99a886f33d8f04ac09b7b894`, tree `1c0cbb8ab595531480237198f588d7dac005ade9`; exact SHA/tree parity 3/3 before work. SDK-PY-01 formally closed per Drive receipt. Tested candidate `93000788a4cf523c9fc4fb8e67ecf6537ad18ccd`, tree `6b27c2d2a5e78b44d8f7d1ecc06bdd4f96ffc676`, branch `sdk/py-02`. [CI #46091881451](https://github.com/vibtoolshq/ReadBox/actions/runs/46091881451), job 140814431585, attempt 1, terminal SUCCESS at 2026-11-28T01:12:09Z, Ubuntu/Python 3.12. Actual log 36/36 tests PASS (9 config, 15 transport, 12 endpoint), zero failures or unittest skips, 0 reruns. Phase01-specific workflow scope step conditionally skipped as designed; external exact Git-tree audit for Phase02. A05–A08 scoped PASS; A01–A04 historical acceptance retained and 24 foundation regressions PASS with the authorized B01 assertion evolution. A09–A20 NOT RUN. Ten candidate paths (five new, five modified); eight tracker-only closure edits; no post-CI executable changes. Canonical publication, mirror parity and Drive closure receipts recorded externally, not predicted self-hash. State VERIFIED pending sync. Application production NO-GO; seven original findings, 17 unsigned gates and two historical lint issues unchanged.

All six method/path combinations allowlisted; list-only pagination and exact 200 GET / 200 or 201 POST success status. Required JSON field type checking, bool/int separation, strict UUID variant/version, reserved local names, raw length before normalized local part, bounded idempotency key. POST never auto-retried. Transport/protocol/security failure or 5xx maps conservatively to AmbiguousCreateError; typed server denial/conflict/pending/quota retained, with explicit .recovery (domain_uuid, local_part, idempotency_key), no diagnostic repr of metadata. Caller persists key+payload before dispatch for restart safety; explicit replay same normalized values only. SDK cannot reconcile server uncertain state automatically. Internal engine POST body still generic for preserved Phase01 regression; public create always emits exact two-field payload and uses existing 16 KiB guard. Read-only metadata scope map is informational, not local authentication. Prior SSLKEYLOGFILE inheritance and JSON exponent-overflow review remain Phase04; no exhaustive TLS/JSON security claim.
