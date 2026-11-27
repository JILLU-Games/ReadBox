# ReadBox Email API — v1

Expanded reference: [Developer guide](dev/email-api/index.md), [exact endpoints](dev/email-api/endpoints.md), [examples](dev/email-api/integration-examples.md), [OpenAPI](dev/email-api/openapi.yaml), [Postman](dev/email-api/postman-collection.json), [user setup](users/features/email-api.md). This existing entry remains compatible.

The user Email API is a **receive/read and mailbox-management** API. It is not SMTP sending, bulk mail, raw MIME download, attachment download or an administrative API. Availability depends on administrator approval, current user policy, domain verification and the deployment's HTTPS/database configuration. CI acceptance does not authorize production exposure.

## Access and keys

1. Sign in as an eligible verified user, open **Email API** in the user panel (/users/api), select eligible domains and request a daily creation cap, domain count and requests-per-minute limit.
2. An administrator reviews the request in /vcon/api. Admins can approve, deny, directly grant or adjust the limits and approved domains. An empty approved domain set permits no domain access.
3. With an active grant, select only the required scopes and a 1–365 day expiry, then issue a key. Copy the one-time secret immediately; the console never retrieves it again. Only a digest and safe metadata are stored. Keep it in a secret store or process environment; do not paste it into URLs, logs, screenshots, commits or browser storage.
4. Rotation creates a new key and permanently revokes the selected old key in one transaction. Revocation cannot be undone. Suspension/revocation of a grant revokes current keys; a later grant requires fresh issuance. Up to ten unexpired, non-revoked keys are allowed.

All requests use HTTPS and the header Authorization: Bearer <key>. No query tokens or session-cookie fallback. The public key identifier/prefix is not a credential. Keys are bound to the issuing user, approved domain intersection and scopes. Existing mailbox membership, account and retention policies still apply; keys never confer administrator privileges.

## Endpoints

Base URL: https://readbox.example.test/api/v1 (replace with your authorized HTTPS deployment).

| Method and path | Scope | Result |
|---|---|---|
| GET /domains | domains:read | Approved active verified domains (UUID and name) |
| GET /mailboxes | mailboxes:read | Paginated member mailbox metadata |
| POST /mailboxes | mailboxes:create | Create mailbox in an approved domain; JSON domainUuid, localPart |
| GET /mailboxes/:mailboxUuid/messages | messages:read | Paginated received message metadata |
| GET /mailboxes/:mailboxUuid/messages/:messageUuid | messages:read | Read-only text/sanitized HTML and metadata |
| GET /usage | usage:read | Daily limit, successful, reserved, remaining, resetAt, approvedDomains, requestsPerMinute |

Lists use page=1&pageSize=25 by default, pageSize at most 100. Unknown parameters or fields are rejected. Results can shift when new messages arrive; deduplicate by message UUID. Message detail does not mark a message read or mutate counters. No raw MIME, filesystem paths, storage credentials or attachment contents are returned.

## Examples (synthetic placeholders; no live keys)

### cURL (POSIX shell)

~~~bash
# Set READBOX_API_KEY securely in your environment before invoking these commands.
BASE=https://readbox.example.test/api/v1
curl --fail-with-body -sS -H "Authorization: Bearer $READBOX_API_KEY" "$BASE/domains"
curl --fail-with-body -sS -H "Authorization: Bearer $READBOX_API_KEY" \
  -H "Content-Type: application/json" -H "Idempotency-Key: sample-create-001" \
  -d '{"domainUuid":"11111111-1111-4111-8111-111111111111","localPart":"sample"}' \
  "$BASE/mailboxes"
curl --fail-with-body -sS -H "Authorization: Bearer $READBOX_API_KEY" "$BASE/usage"
~~~

### Node.js (built-in fetch)

~~~js
const base = "https://readbox.example.test/api/v1";
const key = process.env.READBOX_API_KEY;
if (!key) throw new Error("API key required");
const response = await fetch(base + "/mailboxes?page=1&pageSize=25", {
  headers: { Authorization: "Bearer " + key },
  redirect: "error",
});
if (!response.ok) throw new Error("API HTTP status " + response.status);
const { items } = await response.json();
// Use items in your application; avoid logging private mail metadata.
~~~

### Python (standard library)

~~~python
import json
import os
import urllib.request

base = "https://readbox.example.test/api/v1"
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

opener = urllib.request.build_opener(NoRedirect)
request = urllib.request.Request(base + "/usage", headers={
    "Authorization": "Bearer " + os.environ["READBOX_API_KEY"],
})
with opener.open(request, timeout=10) as response:
    usage = json.load(response)
# Use usage["remaining"] and usage["resetAt"] for admission planning.
~~~

## Idempotency, quotas and errors

For creation send Content-Type: application/json (maximum 16 KiB) and a unique Idempotency-Key consisting of 1–128 ASCII letters, digits or . _ : -. Reuse the same key and same normalized body after an ambiguous response. HTTP 201 is a new confirmed mailbox; HTTP 200 is a safe replay. A different body with the same key returns 409. Pending/uncertain operations are not blindly retried or refunded; seek administrator review. A replay never recreates a deleted mailbox.

Daily creation is shared per user across all keys, counts successful creations plus reserved admissions, and resets at 00:00 UTC (database clock). Zero daily limit means no creation budget. A deleted mailbox does not refund quota. Existing total mailbox cap and domain policy also apply. Rate limits are per user across keys, plus invalid-key pre-auth throttling. Follow Retry-After on HTTP 429; daily limit errors also provide resetAt. Avoid repeated invalid credentials.

| HTTP | Meaning |
|---|---|
| 400 / 413 / 415 | Invalid request, insecure transport, body too large or wrong media type |
| 401 | Missing, invalid, expired or revoked key |
| 403 | Scope, grant, user or domain policy denies operation |
| 404 | Resource absent or inaccessible |
| 405 | Unsupported method |
| 409 | Conflict, idempotency mismatch or unresolved operation |
| 429 | Rate limit or daily creation cap |
| 503 | Temporarily unavailable; no demo fallback |

Errors have an error object with code, message and requestId (and resetAt when applicable). Keep the X-Request-ID for support, never share the raw key. Responses are private/no-store; no permissive CORS. No browser cross-origin integration is assumed.

## Restore security

Intentional successful restore of an API-enabled archive revokes restored keys and suspends active grants before service restart. Requests and usage history remain. Old pre-API archives have no credentials; the exact additive migration is replayed by existing startup behavior with no grants or keys. A proven automatic rollback restores the exact pre-restore API state, not a newly invalidated state. If rollback cannot be proven, API-capable services remain stopped for operator review. This does not expand existing backup/restore authority or authorize live restore.

Production readiness remains subject to separate staging and release gates.
