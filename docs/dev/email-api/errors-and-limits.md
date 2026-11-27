---
title: "Email API errors and limits"
description: "Safe retries and limits"
order: 50
draft: false
---

# Email API errors and limits

```json
{
  "error": {
    "code": "invalid_key",
    "message": "A valid API key is required.",
    "requestId": "33333333-3333-4333-8333-333333333333"
  }
}
```
Optional error.resetAt for daily limit. Keep X-Request-ID, not key.

| HTTP | Code |
|---|---|
| 400 | invalid_input, https_required |
| 401 | invalid_key |
| 403 | forbidden |
| 404 | not_found |
| 405 | method_not_allowed |
| 409 | mailbox_conflict, idempotency_mismatch, operation_pending |
| 413 | body_too_large |
| 415 | unsupported_media_type |
| 429 | rate_limited, daily_limit |
| 503 | unavailable |

Per-user rate limit across keys (1–600/minute); pre-auth hashed IP buckets 1200/minute, unknown bucket if no IP. DB minute clock. Retry-After seconds (60 for rate limit; daily limit seconds until reset). Daily cap counts successful + reserved, zero cap no create; resets midnight UTC DB clock. Existing total cap and policy remain. Deletion does not refund. Page/pageSize only on lists (1–999999/1–100), default 1/25, duplicates rejected; deduplicate by UUID as new mail arrives.

Idempotency key 1–128 allowed ASCII letters/digits/dot/underscore/colon/hyphen. Same key/normalized body after confirmed creation → 200 same mailbox; changed input → 409. Pending/uncertain → 409 and operator review; confirmed failures may retry same key/input; deleted/inaccessible replay → 404 no recreation. Do not use fresh key for ambiguous retry. Private/no-store; no permissive CORS. [Auth](authentication.md).

The external HTTP routes explicitly reject unsupported HEAD, OPTIONS, PUT, PATCH and DELETE with 405 (also POST except /mailboxes). No separate API routes for key issuance or administrative actions exist. The HTTP 405 response is documented here rather than advertising unsupported methods as OpenAPI operations.
