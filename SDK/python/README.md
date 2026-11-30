# ReadBox Python SDK — 1.0.0 candidate

Synchronous Python 3.10+ client; zero third-party runtime dependencies. The distribution name is `readbox-sdk`, the case-sensitive import is `ReadBox`. This is local/internal distribution only; no PyPI availability, legal clearance, upstream Python support or live production acceptance is asserted.

## Install

**Portable:** copy the entire `ReadBox/` directory (including README and MANIFEST) alongside your application's Python entry point or into its import root. Import `from ReadBox import ReadBoxClient, Config`. Do not copy individual modules.

**Local package:** from `SDK/python`, use a fresh virtual environment and run `python -m pip install --no-deps .`. Build a wheel with `python -m pip wheel --no-deps --wheel-dir <temporary-directory> .`; install that exact local wheel using `python -m pip install --no-index --no-deps <wheel-path>`. Build-only tooling (setuptools and its build requirements) may need to be acquired; the installed SDK requires only the standard library. Keep build artifacts outside the repository. On Windows CMD use `.venv\Scripts\python.exe`; on POSIX use `.venv/bin/python` after creating `.venv` with `python -m venv .venv`. Alternatively activate the virtual environment in your shell. Use a compatible Python interpreter and an authorized local copy; do not assume that `pip install readbox-sdk` resolves this candidate. See [package guide](ReadBox/README.md) and [inventory](MANIFEST.md).

## Configuration

Obtain an authorized user API key and approved domains from the server administrator. Supply `READBOX_API_BASE_URL` (HTTPS origin ending exactly in /api/v1, optional trailing slash) and `READBOX_API_SECRET_KEY` securely via environment or a private credential store. Never commit real keys, print credentials, or place keys in URLs. The empty defaults in config.py are not credentials. Explicit base_url/api_key override environment; a supplied Config cannot be combined with those overrides. Config is frozen and independent per client. Its repr and dataclasses.asdict() omit the API key; pickling is blocked, not all forms of serialization. The explicit config.api_key property still returns the secret. Use the context manager to close the client; the SDK is not a credential vault.

```python
from ReadBox import Config, ReadBoxClient

# Configuration only: no requests until an operation is called.
config = Config("https://readbox.example.test/api/v1", "synthetic-placeholder")
with ReadBoxClient(config) as client:
    pass
```

For an authorized live integration, use `ReadBoxClient()` to resolve the environment. Do not use the synthetic example host/key for real requests. Examples are inert unless explicitly invoked with --live.

| Option | Default | Valid range |
|---|---:|---|
| timeout | 10 seconds | 0.1–120 |
| max_attempts | 3 | 1–5, includes first request |
| retry_budget | 30 seconds | 0.1–300 |
| page_size | 25 | 1–100 |
| max_response_bytes | 8 MiB | 1–64 MiB, integer bytes |
| poll_interval | 2 seconds | 0.1–60 |
| poll_timeout | 60 seconds | 0.1–900 |
| max_pages | 100 | 1–1000 |
| max_poll_requests | 100 | 1–1000 |
| ca_file | None | optional trusted CA file |

TLS verification and hostname checks are mandatory; redirects and implicit proxies are disabled. Only the two named environment variables are read by Config; other options are constructor or from_env keyword overrides, not environment variables. Explicit CA file replaces the default trust-store loading; an unusable CA can cause SecurityError during client construction. Time budgets are cooperative, not hard cancellation. See the [portable consumer reference](ReadBox/README.md) for precise types, validation, lifecycle, errors and examples.

## API operations

| Method | Path relative to /api/v1 | Scope | SDK |
|---|---|---|---|
| GET | /domains | domains:read | domains.list |
| GET | /mailboxes | mailboxes:read | mailboxes.list |
| POST | /mailboxes | mailboxes:create | mailboxes.create |
| GET | /mailboxes/{mailboxUuid}/messages | messages:read | messages.list |
| GET | /mailboxes/{mailboxUuid}/messages/{messageUuid} | messages:read | messages.get |
| GET | /usage | usage:read | usage.get |

Bearer authentication is supplied by the SDK; scopes, grants, rate limits and quotas remain server-authoritative. No sending, deletion, attachments download, raw MIME, mark-read, domain creation or admin RPC is provided.

## Public callable reference

Parameters are listed in declaration order (self omitted); see notes below for keyword-only arguments and defaults.

| Callable and parameters |
|---|
| `ReadBoxClient(config, base_url, api_key)` |
| `Config(base_url, api_key, timeout, max_attempts, retry_budget, page_size, max_response_bytes, poll_interval, poll_timeout, max_pages, max_poll_requests, ca_file)` |
| `Config.from_env(overrides)` |
| `ReadBoxClient.close()` |
| `Domains.list()` |
| `Domains.get(uuid)` |
| `Domains.find(name)` |
| `Domains.exists(name)` |
| `Domains.names()` |
| `Mailboxes.list(page, page_size)` |
| `Mailboxes.create(domain_uuid, local_part, idempotency_key)` |
| `Mailboxes.iter_all(max_pages)` |
| `Mailboxes.list_all(max_pages)` |
| `Mailboxes.get(uuid)` |
| `Mailboxes.find(email)` |
| `Mailboxes.exists(email)` |
| `Mailboxes.count()` |
| `Mailboxes.create_random(domain_uuid, prefix, idempotency_key)` |
| `Messages.list(mailbox_uuid, page, page_size)` |
| `Messages.get(mailbox_uuid, message_uuid)` |
| `Messages.iter_all(mailbox_uuid, max_pages)` |
| `Messages.list_all(mailbox_uuid, max_pages)` |
| `Messages.latest(mailbox_uuid)` |
| `Messages.get_html(mailbox_uuid, message_uuid)` |
| `Messages.get_text(mailbox_uuid, message_uuid)` |
| `Messages.get_json(mailbox_uuid, message_uuid)` |
| `Messages.find_by_sender(mailbox_uuid, sender)` |
| `Messages.find_by_subject(mailbox_uuid, subject_contains)` |
| `Messages.wait_for_email(mailbox_uuid, exclude_uuids, sender, subject_contains, since, timeout)` |
| `Usage.get()` |
| `Usage.daily_limit()` |
| `Usage.remaining()` |
| `Usage.used()` |
| `Usage.reserved()` |
| `Usage.is_exhausted()` |
| `Usage.can_create()` |
| `Usage.reset_at()` |
| `Usage.rate_limit()` |
| `extract_otp(text, digits)` |
| `extract_links(text_or_html)` |

Client resources are `client.domains`, `client.mailboxes`, `client.messages`, `client.usage`. Client supports context management and `config` property. Config.from_env accepts keyword overrides. Client base_url and api_key are keyword-only. List page and page_size are keyword-only, default 1 and configured size; max_pages is keyword-only and defaults to configuration. Mailboxes.create takes keyword-only idempotency_key=None; create_random has keyword-only prefix="rb", idempotency_key=None. wait_for_email requires keyword-only exclude_uuids, optional sender, subject_contains, since (timezone-aware datetime), timeout (all default None). extract_otp digits is keyword-only, default 6 (4–10).

## Usage and models

Domains.list returns a list of Domain; get/find return a model or None, exists a bool, names a list of strings. Mailboxes.list and Messages.list return Page with tuple items, page, page_size, total_count, total_pages. iter_all is bounded and deduplicates UUIDs; list_all materializes it. Mailboxes.get/find search the remote paginated listing on demand, not a local cache or separate detail endpoint; count uses the server total from one list request. A successful lookup can return early; it does not prove full traversal completeness. Messages.latest uses the first item of the server's first page, not a client-side timestamp sort. find_by_sender matches normalized exact sender; find_by_subject uses case-insensitive substring. A moving inbox is not a transactional snapshot.

Mailbox creation is explicit: `client.mailboxes.create(domain_uuid, local_part, idempotency_key=key)` returns CreateResult(mailbox, replayed, idempotency_key). Persist the chosen key and normalized input before calling. HTTP 201 is created, 200 is replay. Never generate a fresh key after an uncertain result; use the same key and original input for explicit reconciliation after checking policy. create_random chooses one local part and makes one POST; for restart safety prefer caller-chosen input. No automatic POST retry. UUIDs and local parts are validated; reserved names rejected.

The six wire models below expose snake_case attributes, from_dict(data) and to_dict() wire projections. The Page model also provides from_dict(data, item_type) and to_dict(); CreateRecovery.to_dict() returns the request body without its idempotency key, and CreateResult has no to_dict(). Direct dataclass constructors do not perform the wire-validation checks. Models expose the following fields: Domain(uuid,name), Mailbox(uuid,email_address,local_part,domain_uuid,domain_name,status,created_at), CreatedMailbox(uuid,email_address,local_part), MessageSummary(uuid,sender_name,sender_address,subject,preview,received_at,is_read,has_attachments), MessageDetail(uuid,sender_name,sender_address,recipient_addresses,cc_addresses,subject,received_at,text_body,sanitized_html_body,size_bytes,is_read,has_attachments), UsageSnapshot(daily_create_limit,reserved,successful,remaining,reset_at,approved_domains,requests_per_minute). Summary received_at may be None; detail is a string. size_bytes is a decimal string, not a float. Timestamp projection checks types, not every semantic date constraint.

Messages.get returns MessageDetail. get_html/get_text/get_json each fetch detail independently; get_json returns a defensive raw dictionary including extra fields. HTML, text, OTPs and links are untrusted; never render unsafely, auto-open, submit or log private bodies. extract_otp returns a unique distinct isolated ASCII digit sequence or None; extract_links returns literal HTTP(S) candidates only, without network or trust verification.

Before an external delivery, collect all known message UUIDs with list_all; pass them as exclude_uuids to wait_for_email, with optional sender/subject/since. Polling has a finite request and time budget; an incomplete exclusion set cannot prove freshness. It does not send email. Quota helpers each read a fresh usage snapshot: used=successful; reserved is separate; remaining is authoritative; can_create means quota only, not authorization or rate-limit approval. rate_limit is requests/minute, reset_at is informational.

## Errors and recovery

Catch ReadBoxError or specific subclasses: ConfigurationError, ValidationError, ApiError, InvalidRequestError, AuthenticationError, PermissionDeniedError, NotFoundError, MethodNotAllowedError, MailboxConflictError, IdempotencyMismatchError, OperationPendingError, PayloadTooLargeError, UnsupportedMediaTypeError, RateLimitError, DailyLimitError, ServiceUnavailableError, ProtocolError, TransportError, TimeoutError, SecurityError, PaginationLimitError, PollTimeoutError, AmbiguousCreateError. API errors expose safe status/code/request_id/retry_after/reset_at where available; do not log raw response data or keys. GET retries only TransportError (including TimeoutError), RateLimitError, or HTTP 502/503/504, subject to attempt and time budgets. A single Retry-After header of 1–9 ASCII decimal digits gives seconds; malformed, duplicate or HTTP-date values suppress retry. Without the header, backoff is 1, 2, then at most 4 seconds. DailyLimitError is not a retryable rate-limit error. Unknown status/code combinations may map to generic ApiError; no automatic POST retries. After input validation, ReadBoxError from the create request/response path carries error.recovery.domain_uuid/local_part/idempotency_key; pre-dispatch argument validation may not. Transport/security/protocol failures and 5xx during create become AmbiguousCreateError. Pending or mismatch preserves its typed error and stops automatic work. Treat recovery metadata as sensitive; recovery.to_dict() excludes the key, which must be stored separately. Never assume the absence of a successful response means nothing was created. No unattended reconciliation.

## Examples and verification

From SDK/python, run `python examples/quickstart.py` or `python examples/inbound_workflow.py` after making the package importable (local install recommended). No live operation occurs without --live. Quickstart shows read-only domains/mailboxes/usage; inbound workflow requires a mailbox UUID, or explicit --create with domain UUID, local part and caller-persisted idempotency key, then waits for external delivery. No actual API calls occur in CI.

`python -m unittest discover -s tests -p "test_*.py" -v` exercises synthetic fixtures, portable copy and docs. `python tests/test_distribution.py --wheel` builds in a disposable directory and installs the wheel into a fresh venv. CI covers Ubuntu/Windows Python 3.10, 3.12, 3.14. Historical accepted [CI #46096155541](https://github.com/vibtoolshq/ReadBox/actions/runs/46096155541) ran 79 tests on each of six Ubuntu/Windows × Python 3.10/3.12/3.14 jobs (474 executions), portable and wheel smoke 6/6 each. Python 3.11/3.13 are allowed by metadata but not in that matrix; other operating systems are not claimed verified. Source distribution (sdist), real TLS handshake, live authenticated API, rendered docs portal and external redistribution are not proven. See [changelog](CHANGELOG.md).

## Reference ownership and maintenance

The repository guide owns installation, source layout, test commands and integration context. [ReadBox/README.md](ReadBox/README.md) is the self-contained consumer reference carried with a portable copy or installed wheel; it does not require the repository to be present. The source-level [Email API contract](../../docs/dev/email-api/index.md) documents the server, not a second SDK. Its raw HTTP examples use their own `READBOX_API_KEY` variable; the SDK reads `READBOX_API_SECRET_KEY`. No automatic alias exists.

For maintainers: compare `ReadBox/__init__.py`, resource methods, `config.py`, `models.py`, `engine.py`, `exceptions.py`, `pyproject.toml` and the existing tests before changing either guide. Preserve package-file inventory and the callable-name table above (checked by test_distribution.py). Record source versus tested revision and distinguish source inspection, offline test results and live acceptance. No unapproved publication or server change.
