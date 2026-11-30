# ReadBox portable package

Version 1.0.0 candidate. Python 3.10+, standard library only. Copy this entire folder to your application's import root, or install the local readbox-sdk wheel. No import-time network requests.

Set READBOX_API_BASE_URL to the authorized HTTPS /api/v1 endpoint and READBOX_API_SECRET_KEY via a private environment or credential store. Explicit Config overrides environment; never commit keys. Use ReadBoxClient as a context manager. Import alone does not configure a client or contact a server.

Resources: domains.list/get/find/exists/names; mailboxes.list/create/iter_all/list_all/get/find/exists/count/create_random; messages.list/get/iter_all/list_all/latest/get_html/get_text/get_json/find_by_sender/find_by_subject/wait_for_email; usage.get/daily_limit/remaining/used/reserved/is_exhausted/can_create/reset_at/rate_limit. extract_otp and extract_links are offline helpers. The full callable, configuration, model and error reference below is available with this package even without the repository.

Only six REST operations and five scopes are supported. Creation is explicit, never auto-retried; persist caller-selected key and input, reconcile uncertain outcomes with the same key/input. Polling requires known UUID exclusions and has bounded cooperative limits. Treat all message content and links as untrusted; never log keys or bodies, or automatically open links. Quota is not authorization.

No live integration or release claim. External redistribution requires separate license provenance clearance. See MANIFEST.md for portable inventory.

## Installation and initialization

- Portable copy: keep all 14 files in the `ReadBox/` directory together under an application import root. `from ReadBox import ReadBoxClient, Config` is the supported import. The distribution name is `readbox-sdk`, not the import name. Do not copy individual modules.
- Installed package: with a fresh virtual environment and an authorized local wheel, run `python -m pip install --no-index --no-deps /path/to/readbox_sdk-1.0.0-py3-none-any.whl` (replace the path). The wheel is not shipped in this folder or published to PyPI. If you have the full repository, run `python -m pip install --no-deps .` from `SDK/python`. Building requires setuptools >= 68 and may need build-tool downloads; runtime needs only Python's standard library. Example and test files are not included in the accepted wheel.
- Obtain an eligible, authorized ReadBox REST v1 user key and appropriate grants/scopes from your administrator. No SDK registration, login, refresh-token or key-management API exists. The SDK sends the supplied key as `Authorization: Bearer <key>`; the server decides access. Set the two environment variables securely in the consumer process, or pass a Config explicitly. A secret store is caller-managed; the SDK does not connect to one automatically.

```python
from ReadBox import Config, ReadBoxClient

# Synthetic configuration only. No API request is made.
config = Config("https://readbox.example.test/api/v1", "synthetic-placeholder")
with ReadBoxClient(config) as client:
    pass
```

For a deliberate authorized read-only integration after setting real credentials privately:

```python
from ReadBox import ReadBoxClient, ReadBoxError

# Call this function only when you intend to contact the authorized server.
def read_counts():
    try:
        with ReadBoxClient() as client:
            return len(client.domains.list()), client.mailboxes.count(), client.usage.remaining()
    except ReadBoxError:
        # Handle or re-raise without logging secrets or message bodies.
        raise
```

## Configuration reference

`Config(base_url: str, api_key: str, timeout=10.0, max_attempts=3, retry_budget=30.0, page_size=25, max_response_bytes=8388608, poll_interval=2.0, poll_timeout=60.0, max_pages=100, max_poll_requests=100, ca_file=None)`.

Only `READBOX_API_BASE_URL` and `READBOX_API_SECRET_KEY` are resolved from environment by `Config.from_env(**overrides)`; fallback constants are empty. Explicit keyword overrides replace environment values; direct `Config(...)` does not read environment. `ReadBoxClient(config: Config | None = None, *, base_url: str | None = None, api_key: str | None = None)` uses `Config.from_env` when no Config is supplied; non-None explicit URL/key override their environment values. Combining a Config with either non-None override raises ConfigurationError. Use Config for advanced options. Unrecognized constructor keywords are Python TypeError, not additional settings.

| Option | Type | Default | Accepted values / meaning |
|---|---|---|---|
| base_url | str | required | ASCII HTTPS URL, path exactly /api/v1 with optional final slash; DNS hostname, IPv4 or bracketed IPv6; optional valid port 1–65535; no whitespace, userinfo, query, fragment, percent escapes or backslash |
| api_key | str | required | nonempty printable ASCII characters 33–126; actual validity is server-side |
| timeout | int or float | 10.0 | 0.1–120 seconds per attempt, shortened by remaining budget |
| max_attempts | int | 3 | 1–5 total GET attempts, not retries in addition to first |
| retry_budget | int or float | 30.0 | 0.1–300 seconds per request, cooperative |
| page_size | int | 25 | 1–100 default list size |
| max_response_bytes | int | 8388608 | 1048576–67108864 bytes (1–64 MiB) |
| poll_interval | int or float | 2.0 | 0.1–60 seconds |
| poll_timeout | int or float | 60.0 | 0.1–900 seconds, cooperative |
| max_pages | int | 100 | 1–1000 pages per traversal |
| max_poll_requests | int | 100 | 1–1000 dispatches, including retries, per poll |
| ca_file | str or None | None | nonempty path without NUL; custom CA instead of default trust loading; validated/loadable at client creation |

Numeric settings must be finite; bool is rejected. Invalid recognized config values raise ConfigurationError. An unreadable/invalid trust file can raise SecurityError on client construction. Config is frozen, repr and dataclasses.asdict omit the key, and pickling is blocked; the `api_key` property still exposes the actual secret. Do not log or treat Config as a vault. The API key is not a dataclass comparison field; do not use Config equality to distinguish credentials. URL normalization removes the trailing slash only.

## Lifecycle, scopes and transport

`ReadBoxClient.config` returns the supplied/resolved Config. Resources are `client.domains`, `client.mailboxes`, `client.messages`, `client.usage`; the exported resource classes take an internal engine, so obtain them from the client instead of constructing them manually. Each client has its own engine; initialization prepares TLS trust but does not issue API requests. `close()` is idempotent and returns None. Context exit calls close; reentering a closed client or issuing an operation on it raises ValidationError. Create a new client for new credentials. Close marks the engine closed; it does not erase the configuration/key or hard-cancel an in-flight call. Responses are closed after transport reads. No async interface, background listener, persistent connection/session contract, or thread-safety guarantee is provided.

| HTTP operation | Required scope | Resource method |
|---|---|---|
| GET /domains | domains:read | domains.list |
| GET /mailboxes | mailboxes:read | mailboxes.list |
| POST /mailboxes | mailboxes:create | mailboxes.create |
| GET /mailboxes/{mailboxUuid}/messages | messages:read | messages.list |
| GET /mailboxes/{mailboxUuid}/messages/{messageUuid} | messages:read | messages.get |
| GET /usage | usage:read | usage.get |

Paths are relative to /api/v1. `API_OPERATION_SCOPES` is a read-only informational mapping of (method, path template) to scope, not a permission check. All helpers compose these six operations or run offline. GET success must be 200; POST success must be 200 or 201. TLS certificate/hostname verification stays enabled, redirects and implicit proxies are refused; the SDK constructs TLS without opening SSLKEYLOGFILE. It bounds response bytes and JSON nesting (128), rejects invalid UTF-8/JSON, duplicate fields, nonfinite numbers and inconsistent response framing. It does not establish trust in content or prove live TLS compatibility. No sending, delete, mark-read, attachment download, raw MIME, domain creation, admin RPC or arbitrary HTTP transport API.

## Callable reference

In the tables `*` marks keyword-only parameters. Type names are Python types; `None` indicates no result or the configured default as described. Methods are invoked on the client resources, not directly on the classes.

| Domains | Result |
|---|---|
| list() | list[Domain], approved domains, no pagination |
| get(uuid: str) | Domain or None; normalized UUID search of list |
| find(name: str) | Domain or None; trimmed case-insensitive exact domain name |
| exists(name: str) | bool; delegates to find |
| names() | list[str]; server list order |

| Mailboxes | Result |
|---|---|
| list(*, page: int = 1, page_size: int or None = None) | Page[Mailbox]; None uses Config.page_size |
| create(domain_uuid: str, local_part: str, *, idempotency_key: str or None = None) | CreateResult; one POST |
| iter_all(*, max_pages: int or None = None) | Iterator[Mailbox]; lazy bounded traversal |
| list_all(*, max_pages: int or None = None) | list[Mailbox]; materialized traversal |
| get(uuid: str) | Mailbox or None; bounded UUID lookup |
| find(email: str) | Mailbox or None; normalized exact email lookup |
| exists(email: str) | bool; delegates to find |
| count() | int; total_count from a list request |
| create_random(domain_uuid: str, *, prefix: str = "rb", idempotency_key: str or None = None) | CreateResult; one generated local part and one POST |

| Messages | Result |
|---|---|
| list(mailbox_uuid: str, *, page: int = 1, page_size: int or None = None) | Page[MessageSummary] |
| get(mailbox_uuid: str, message_uuid: str) | MessageDetail |
| iter_all(mailbox_uuid: str, *, max_pages: int or None = None) | Iterator[MessageSummary] |
| list_all(mailbox_uuid: str, *, max_pages: int or None = None) | list[MessageSummary] |
| latest(mailbox_uuid: str) | MessageSummary or None; first item of first server page, not a client timestamp sort |
| get_html(mailbox_uuid: str, message_uuid: str) | str; sanitized_html_body as received; untrusted |
| get_text(mailbox_uuid: str, message_uuid: str) | str; text_body as received |
| get_json(mailbox_uuid: str, message_uuid: str) | dict[str, object]; defensive raw parsed dictionary including extra fields, not a JSON string |
| find_by_sender(mailbox_uuid: str, sender: str) | list[MessageSummary]; exact trimmed lowercase sender |
| find_by_subject(mailbox_uuid: str, subject_contains: str) | list[MessageSummary]; casefolded substring |
| wait_for_email(mailbox_uuid: str, *, exclude_uuids: Collection[str], sender: str or None = None, subject_contains: str or None = None, since: datetime or None = None, timeout: float or None = None) | MessageSummary; first matching eligible item or error |

| Usage (each helper fetches its own snapshot) | Result |
|---|---|
| get() | UsageSnapshot |
| daily_limit() | int; daily_create_limit |
| remaining() | int; authoritative remaining |
| used() | int; successful only |
| reserved() | int; outstanding reserved operations |
| is_exhausted() | bool; remaining == 0 |
| can_create() | bool; remaining > 0, quota only |
| reset_at() | str; server value, informational |
| rate_limit() | int; requests per minute |

`extract_otp(text: str, *, digits: int = 6) -> str or None`: accepts 4–10 digits (int, not bool). Returns one distinct isolated ASCII digit sequence, or None if no match or multiple distinct matches; repeated identical matches are not ambiguity. It is not an OTP verifier. `extract_links(text_or_html: str) -> list[str]` returns deduplicated literal HTTP(S) candidates from href attributes and text, in discovery order; no network, trust or canonicalization. Candidate length limit 2048 characters; each helper accepts at most 64 × 1024 × 1024 characters, not bytes. Invalid types/limits raise ValidationError. Treat results as untrusted and sensitive.

## Input and behavior details

- UUID input is trimmed with the implementation's ECMAScript whitespace set and lowercased; accepted UUID version nibble 1–8 and variant 8/9/a/b in canonical hyphenated form. Page 1–999999 and size 1–100 are exact ints (not bool); only listing operations accept pagination. Explicit max_pages must be int 1..Config.max_pages. Iteration starts at page 1, deduplicates UUIDs, enforces page/size and final total agreement, and raises PaginationLimitError if known incomplete. For an ordinary traversal the shared budget is max_pages × Config.max_attempts dispatches and max_pages × Config.retry_budget seconds; each request is also individually bounded. Partial yields can precede an error. Moving records are not a consistent snapshot; an early successful lookup does not prove completeness. `latest` raises PaginationLimitError for an inconsistent empty page that reports a nonzero total or more than one page.
- `local_part`: original string length 1–64; trimmed/lowercased; ASCII letters/digits at both ends, internal dot/underscore/hyphen allowed, no consecutive dots. Reserved: root, admin, administrator, webmaster, hostmaster, mailer-daemon, noreply, no-reply, security, system, support-system, postmaster, abuse. Idempotency key matches `[A-Za-z0-9._:-]{1,128}`; None generates UUID4. Body is only domainUuid/localPart, JSON max 16 KiB. For restart-safe create persist normalized input and caller-chosen key before dispatch; use same values when authorized to reconcile. `create_random` normalizes a valid prefix, at most 47 characters, then appends '-' and 16 random hex characters; do not repeat it for uncertain outcomes because it regenerates the address. 201 = creation, 200 = replay; no automatic POST retries. Quotas and actual permissions are server-side.
- String lookup/filter inputs must be nonblank. Domain and sender/email searches normalize with strip/lower as described; subject substring uses casefold (nonblank value otherwise retained). Each detail format helper performs a separate GET; if multiple formats are needed call get once and read the returned fields.
- For `wait_for_email`, capture all known UUIDs **before** external delivery, e.g. a set from `list_all`; supply a collection (list, tuple, set; not str, bytes or dict). Optional `since` must be timezone-aware; it is converted to UTC and compared inclusively, null timestamps skipped when since is provided; malformed timestamp on a candidate can raise ProtocolError. Timeout uses Config.poll_timeout if None, otherwise a finite number 0.1–900 seconds. Poll interval, page cap and total request budget apply; GET retries consume that same request budget. Polling can stop before the nominal deadline if no full next interval fits. PollTimeoutError indicates exhausted poll budget; permanent/exhausted transient errors or PaginationLimitError can propagate. No guarantee of freshness with incomplete exclusions; polling cannot send mail, guarantee delivery or hard-cancel a blocked DNS/socket operation.

## Response models

Frozen dataclasses; the response-validation factories check required wire keys and types, not every semantic value (timestamps/status and quota consistency are not full semantic validation). Direct model construction does not apply those checks. `to_dict()` returns wire camelCase names, converting address tuples to lists, and drops unknown fields except the explicit MessageDetail.raw_dict() copy. All data can be sensitive; do not log indiscriminately.

| Exported model | Python fields and types |
|---|---|
| Domain | uuid, name: str |
| Mailbox | uuid, email_address, local_part, domain_uuid, domain_name, status, created_at: str |
| CreatedMailbox | uuid, email_address, local_part: str |
| MessageSummary | uuid, sender_name, sender_address, subject, preview: str; received_at: str or None; is_read, has_attachments: bool |
| MessageDetail | uuid, sender_name, sender_address, subject, received_at, text_body, sanitized_html_body, size_bytes: str; recipient_addresses, cc_addresses: tuple[str, ...]; is_read, has_attachments: bool |
| UsageSnapshot | daily_create_limit, reserved, successful, remaining, approved_domains, requests_per_minute: int; reset_at: str |
| Page[T] | items: tuple[T, ...]; page, page_size, total_count, total_pages: int |
| CreateResult | mailbox: CreatedMailbox; replayed: bool; idempotency_key: str |
| CreateRecovery | domain_uuid, local_part, idempotency_key: str |

Domain, Mailbox, CreatedMailbox, MessageSummary, MessageDetail and UsageSnapshot expose `from_dict(data)` and `to_dict()`. `Page.from_dict(data, item_type)` constructs a typed page; `Page.to_dict()` includes items, page, pageSize, totalCount, totalPages. Page counts are nonnegative and page/size/total_pages positive within the checks; the API may clamp page. `MessageDetail.raw_dict()` returns a defensive copy of original parsed data including additional fields when constructed from wire; if manually constructed, returns its projection. size_bytes is a decimal digit string; received_at detail is str (list allows None); empty text/HTML legal. Usage integer counts are nonnegative, requests_per_minute positive. `CreateResult` is local metadata, no to_dict method. `CreateRecovery.to_dict()` returns only domainUuid and localPart, not the key; persist its key separately. `Response`, `_Engine`, `_RequestBudget` and other underscore symbols are implementation details, not supported public entrypoints.

## Exceptions, retry and troubleshooting

All listed exceptions derive from `ReadBoxError`. Constructor metadata uses keyword-only `status=None, code=None, request_id=None, retry_after=None, reset_at=None`; attributes may be absent as values (None), not guaranteed server data. The SDK emits fixed error messages and filters server metadata (known code, UUID-shaped request ID, numeric Retry-After, UTC-shaped reset_at); raw server errors and transport causes are not returned as normal error messages. Do not dump exception objects or recovery data indiscriminately.

| HTTP status / recognized code | Exception |
|---|---|
| 400 invalid_input or https_required | InvalidRequestError |
| 401 invalid_key | AuthenticationError |
| 403 forbidden | PermissionDeniedError |
| 404 not_found | NotFoundError |
| 405 method_not_allowed | MethodNotAllowedError |
| 409 mailbox_conflict | MailboxConflictError |
| 409 idempotency_mismatch | IdempotencyMismatchError |
| 409 operation_pending | OperationPendingError |
| 413 body_too_large | PayloadTooLargeError |
| 415 unsupported_media_type | UnsupportedMediaTypeError |
| 429 rate_limited | RateLimitError |
| 429 daily_limit | DailyLimitError |
| 503 unavailable | ServiceUnavailableError |

All above are ApiError subclasses. Known status fallback exists for 400, 401, 403, 404, 405, 413, 415, 503; other unknown codes/statuses map to generic ApiError, including unknown 409/429 codes. During create, 5xx errors become AmbiguousCreateError instead of exposing the original subtype. Other errors:

| Exception | Meaning / action |
|---|---|
| ConfigurationError | Missing/invalid config; correct URL/key/settings before retry |
| ValidationError | Invalid public request arguments or closed client; correct input or create new client |
| SecurityError | TLS/trust/redirect or unsafe transport failure; correct trust or URL, never disable verification |
| ProtocolError | Invalid/oversized response or incompatible projection; investigate contract, do not fabricate data |
| TransportError | Network/HTTP transport failure; GET retry may be bounded |
| TimeoutError (TransportError) | Cooperative request or retry budget expired |
| PaginationLimitError | Known incomplete traversal; review limits/server changes, do not silently use partial results |
| PollTimeoutError (TimeoutError) | Poll request/time budget exhausted; deliberate caller decision before another poll |
| AmbiguousCreateError | Creation outcome cannot be established; preserve same key/input, reconcile deliberately |

GET retries only TransportError (including TimeoutError), RateLimitError, or statuses 502/503/504. A single Retry-After header of 1–9 ASCII digits is seconds; if absent use bounded 1, 2, 4-second backoff. Invalid/duplicate/HTTP-date delay suppresses retry; insufficient remaining budget/attempts also stops. Daily quota is not a transient rate limit. TLS failures/redirects and other permanent errors are not retried. POST dispatches at most once; a response can arrive after the cooperative deadline and still leave a creation uncertain. After valid create input, errors from the request/response path carry `.recovery`; initial argument validation need not. Never regenerate key/address to resolve ambiguous creation; `OperationPendingError` requires review, `IdempotencyMismatchError` requires original input review, and a new key is only for a genuinely new authorized operation. No unattended reconciliation or durable local recovery store is supplied.

If import fails, check that the whole `ReadBox` directory is under the import root or the active interpreter has installed `readbox-sdk`. If permission is denied, verify key/grant/scope/domain with the administrator; usage.remaining does not grant access. For no matching message, review exclusions, filter, external delivery and limits without claiming absence based on a partial traversal.

## Offline helpers example

```python
from ReadBox import extract_otp, extract_links

assert extract_otp("Synthetic code: 123456") == "123456"
assert extract_otp("123456 or 654321") is None
assert extract_links('<a href="https://example.test/path">example</a>') == ["https://example.test/path"]
```

These examples are synthetic; never automatically open extracted URLs or submit extracted codes.

## Compatibility and evidence

Python >=3.10 is the declared runtime; accepted offline CI #46096155541 tested Ubuntu/Windows Python 3.10, 3.12 and 3.14 (79 methods per job, 474 executions). Portable and wheel smoke passed on all six jobs. The 1.0.0 candidate has not been published to PyPI. Other runtime/platform combinations, real TLS/authenticated requests, sdist contents, rendered docs and external redistribution clearance are not established by that evidence. Full repository source guide and examples are available in the authorized ReadBox repository under SDK/python. No additional package resources are required for this reference; preserve the existing package inventory.
