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
