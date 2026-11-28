# 007 — SDK public contract, exact proposed patch references

All Python snippets below are PROPOSED signatures/pseudocode, not committed or tested implementation. Read-only source proof in 001. New module names deliberately match earlier design. Public package directory ReadBox (case-sensitive import), distribution name readbox-sdk proposed, availability not checked; local-only distribution. No top-level alias package.

## Package structure
```text
SDK/
  README.md  MANIFEST.md
  python/
    pyproject.toml  README.md  MANIFEST.md  CHANGELOG.md
    ReadBox/
      __init__.py  config.py  client.py  engine.py  exceptions.py  models.py
      domains.py  mailboxes.py  messages.py  usage.py  pagination.py  helpers.py
      README.md  MANIFEST.md
    tests/     # exact file names in 002
    examples/  # quickstart.py, inbound_workflow.py
.github/workflows/python-sdk-ci.yml
```
## Phase 01 code patch contract
SDK/python/ReadBox/config.py: immutable Config, secret repr=False. API_BASE_URL, API_SECRET_KEY reusable defaults are placeholders/empty, environment READBOX_API_BASE_URL / READBOX_API_SECRET_KEY overrides; explicit constructor overrides env. Do not store real secret in committed config; user can supply local secure configuration/credential store. Default no URL until configured; require HTTPS origin + exact /api/v1 (optional trailing slash normalized); reject userinfo/query/fragment/control chars/invalid port/path, no HTTP, no implicit suffix append. HTTPS custom trusted CA optional via ca_file, never disable validation. Request timeout 10s, max_attempts 3 including first, retry_budget 30s, page_size 25, max_response_bytes 8 MiB configurable bounded 1..64 MiB; poll_interval 2s, poll_timeout 60s, max_pages 100, max_poll_requests 100; exact validation: timeout 0.1..120 seconds, max_attempts 1..5 integer, retry_budget 0.1..300 seconds, page_size 1..100 integer, poll_interval 0.1..60 seconds, poll_timeout 0.1..900 seconds, max_pages 1..1000 integer, max_poll_requests 1..1000 integer; reject bool, NaN, infinity, out-of-range values. Larger legitimate email response may require caller raising configured limit; fail safely, do not truncate JSON. No debug bodies/keys.
```python
@dataclass(frozen=True)
class Config:
    base_url: str
    api_key: str = field(repr=False)
    timeout: float = 10.0
    max_attempts: int = 3
    retry_budget: float = 30.0
    page_size: int = 25
    max_response_bytes: int = 8 * 1024 * 1024
    poll_interval: float = 2.0
    poll_timeout: float = 60.0
    max_pages: int = 100
    max_poll_requests: int = 100
    ca_file: str | None = None

    @classmethod
    def from_env(cls, **overrides) -> "Config": ...
```
ConfigurationError on missing required values, no eager network. Do not force undocumented token regex; nonempty ASCII Bearer value without whitespace/control chars, full issued key not display prefix per docs. Never expose credentials in dataclass asdict/serialization; document config object sensitive, no serialization helper. Engine constructs URL from validated base and operation-specific paths only, not urljoin with untrusted inputs; UUID canonicalize before interpolation; urllib.parse.urlencode query ints. No redirect, even same origin. Use urllib.request.build_opener(ProxyHandler({}), HTTPSHandler(context=ssl.create_default_context(cafile=...)), custom HTTPRedirectHandler returning None); no global install_opener. Treat 3xx as SecurityError. Responses bounded read(limit+1), close in finally, decode UTF-8 JSON object; no logging raw body. Transport/clock/sleep injection internal only. Phase 01 engine defines internal request budget (remaining attempts, monotonic deadline) accepted optionally by request; each attempted transport consumes one before dispatch, shared caller budget across requests and retries, no sleep beyond deadline. Phase 02 list internals accept optional budget and pass it through; public signatures unchanged. Phase 03 pagination/poll reuse this facility without editing engine. HTTPError body read bounded; no raw exceptions/redirect Location echoed. GET retry only transient transport and 429 rate_limited/502/503/504 within budget; TLS/validation/permanent/unknown never retry. POST no automatic retry in any case. Retry-After seconds, invalid header fallback bounded; cooperative deadline only, not hard OS cancellation. client.py ReadBoxClient(config: Config | None = None, *, base_url: str | None = None, api_key: str | None = None): mutually exclusive config vs overrides, independent instance, no implicit probe. close/context manager idempotent; resource access after close fails. Phase01 no domains/mailboxes/messages/usage attribute until phase02. exceptions.py classes per 004. models.py internal response envelope: status, data mapping, request_id; safe repr excludes payload.

## Phase 02 operation and response contract
All exact paths under validated base. Client properties domains/mailboxes/messages/usage constructed once. Python snake_case method arguments; wire camelCase untouched. Typed frozen dataclasses with explicit from_dict / to_dict for API response projections, required keys and types validated; unknown extra fields ignored by typed model, raw JSON format retains authorized server object; no internal DB field invention. Do not auto-fetch extra scope; e.g. create uses provided domain UUID, does not require domains:read. Read-only resource discovery not key management; connection probe optional explicit domains.list() with that scope (no separate endpoint).

```python
class Domains:
    def list(self) -> list[Domain]: ...

class Mailboxes:
    def list(self, *, page: int = 1, page_size: int | None = None) -> Page[Mailbox]: ...
    def create(self, domain_uuid: str, local_part: str, *, idempotency_key: str | None = None) -> CreateResult: ...

class Messages:
    def list(self, mailbox_uuid: str, *, page: int = 1, page_size: int | None = None) -> Page[MessageSummary]: ...
    def get(self, mailbox_uuid: str, message_uuid: str) -> MessageDetail: ...

class Usage:
    def get(self) -> UsageSnapshot: ...
```
Wire fields (exact):
- Domain uuid,name; envelope items (not paginated).
- Page items,page,pageSize,totalCount,totalPages; 1..999999 page, 1..100 pageSize, default 1/25, clamp. Strict integer not bool.
- Mailbox uuid,emailAddress,localPart,domainUuid,domainName,status,createdAt.
- CreatedMailbox uuid,emailAddress,localPart. CreateResult local metadata mailbox, replayed=(status==200), idempotency_key (repr=False); not server fields.
- MessageSummary uuid,senderName,senderAddress,subject,preview,receivedAt (str|None),isRead,hasAttachments.
- MessageDetail uuid,senderName,senderAddress,recipientAddresses,ccAddresses,subject,receivedAt,textBody,sanitizedHtmlBody,sizeBytes (decimal string),isRead,hasAttachments. Do not substitute plain text or sanitize HTML differently. Empty bodies legal; original subject preserved; list may use "(No subject)". Model JSON string/dict uses exact authorized fields, not secrets or local metadata.
- UsageSnapshot dailyCreateLimit,reserved,successful,remaining,resetAt,approvedDomains,requestsPerMinute. Reset UTC, counts nonnegative; remaining server value authoritative.

Validation: UUID regex from [src/core/mailboxes/validators.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/mailboxes/validators.ts#L106-L110) (version 1..8, variant 8/9/a/b, trim/canonical lowercase). localPart raw 1..64 then trim/lower, regex [src/core/mailboxes/validators.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/mailboxes/validators.ts#L3-L20); reserved names root/admin/administrator/webmaster/hostmaster/mailer-daemon/noreply/no-reply/security/system/support-system/postmaster/abuse; no consecutive dots, whitespace, slash. POST only domainUuid/localPart, JSON UTF-8 <=16KiB, Idempotency-Key regex ^[A-Za-z0-9._:-]{1,128}$. Generated key uuid4 once before dispatch; recommend caller persist key before first create for restart safety. Return key on success and retain key plus normalized domain UUID/localPart in explicitly accessible recovery metadata for any post-dispatch ambiguity/error; metadata repr=False, no logs. Recovery data must be persisted by caller where restart recovery required. No auto POST retry even if 429; caller explicit same key+normalized input may replay. Never automatically try new local part on conflict. 200 replay vs 201 created. No raw body fallback. API key must have needed scope; do not invent local scope introspection.

## Phase 03 helper signatures
```python
Domains.get(uuid: str) -> Domain | None
Domains.find(name: str) -> Domain | None
Domains.exists(name: str) -> bool
Domains.names() -> list[str]
Mailboxes.iter_all(*, max_pages: int | None = None) -> Iterator[Mailbox]
Mailboxes.list_all(*, max_pages: int | None = None) -> list[Mailbox]
Mailboxes.get(uuid: str) -> Mailbox | None
Mailboxes.find(email: str) -> Mailbox | None
Mailboxes.exists(email: str) -> bool
Mailboxes.count() -> int
Mailboxes.create_random(domain_uuid: str, *, prefix: str = "rb", idempotency_key: str | None = None) -> CreateResult
Messages.iter_all(mailbox_uuid: str, *, max_pages: int | None = None) -> Iterator[MessageSummary]
Messages.list_all(mailbox_uuid: str, *, max_pages: int | None = None) -> list[MessageSummary]
Messages.latest(mailbox_uuid: str) -> MessageSummary | None
Messages.get_html(mailbox_uuid: str, message_uuid: str) -> str
Messages.get_text(mailbox_uuid: str, message_uuid: str) -> str
Messages.get_json(mailbox_uuid: str, message_uuid: str) -> dict[str, object]
Messages.find_by_sender(mailbox_uuid: str, sender: str) -> list[MessageSummary]
Messages.find_by_subject(mailbox_uuid: str, subject_contains: str) -> list[MessageSummary]
Messages.wait_for_email(mailbox_uuid: str, *, exclude_uuids: Collection[str], sender: str | None = None, subject_contains: str | None = None, since: datetime | None = None, timeout: float | None = None) -> MessageSummary
Usage.daily_limit() -> int
Usage.remaining() -> int
Usage.used() -> int
Usage.reserved() -> int
Usage.is_exhausted() -> bool
Usage.can_create() -> bool
Usage.reset_at() -> str
Usage.rate_limit() -> int
extract_otp(text: str, *, digits: int = 6) -> str | None
extract_links(text_or_html: str) -> list[str]
```
Signatures are illustrative contract notation, not valid standalone Python class declarations. count uses totalCount from list page (not complete snapshot). can_create checks quota only, not permission/total cap; every helper fetches one current usage snapshot unless caller uses returned snapshot directly. Domain name comparisons trim/lower, exact lookup; get/find are SDK list scans not new API endpoints. Mailbox find/get bounded iterator. list_all never silently claims complete if cap hit: raise PaginationLimitError; iterator may yield prefix then raise. Dedup UUID; stop when returned page >= totalPages, repeated/clamped page terminates (raise if progress cannot be proven); empty nonterminal page with retention possible; advance bounded. Moving records not snapshot-consistent; no guaranteed complete inventory across concurrent changes. latest returns first item of server-sorted list, null timestamp last. Poll uses explicit exclude_uuids, optional exact sender/case-insensitive subject substring/UTC since filter (null receivedAt excluded if since specified); bounded pages and total requests including retries, timeout cooperative, no stale result when exclusions applied. If old mail not included in caller exclusion, cannot guarantee freshness; document snapshot before triggering external mail. Never automatically trigger mail or follow links. Random prefix validate/normalize, append secrets.token_hex(8), max length check; one create call. Return generated address/key or expose exact normalized localPart/domain UUID/key through recovery metadata on ambiguous failure; never regenerate for retry. For restart-safe operations use caller-chosen localPart/key persisted before dispatch, not create_random. OTP helper finds isolated ASCII numeric candidates of requested digits (4..10); return single unique candidate or None for zero/ambiguous, no arbitrary untrusted regex, no auto-use. Links parse HTML href via HTMLParser + bounded text regex, only http/https, no userinfo/control chars, dedup, never fetch; user validates trust. HTML still untrusted and must be rendered sandboxed by caller; JSON returns authorized server fields, no extra request beyond detail. No cache or global mutable singleton.

## Phase 05 sample integration (proposed)
```python
from ReadBox import ReadBoxClient

with ReadBoxClient() as rb:  # reads local environment; no import-time requests
    domains = rb.domains.list()
    usage = rb.usage.get()
    # Select a domain UUID explicitly before a separately authorized create.
    # rb.mailboxes.create(domain_uuid, "sample", idempotency_key=stored_key)
    # rb.messages.get_text(mailbox_uuid, message_uuid)
```
No example runs on import; examples use main guard, placeholders, no real tokens, create requires explicit opt-in. All proposed paths in [002](002-PHASE-ROADMAP-AND-SCOPE-LOCK.md); no backend patch.
