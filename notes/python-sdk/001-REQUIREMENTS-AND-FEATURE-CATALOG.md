# 001 — SDK forensic findings and requirements

## Goal
Portable, standard-library-only synchronous Python SDK for authorized self-hosted ReadBox REST v1. Copy ReadBox/ into an app or install locally from SDK/python; a reusable config.py and explicit per-client configuration, domain selection, mailbox automation, HTML/PlainText/JSON, usage and safe bounded helpers. Python 3.10+ compatibility target, not promise of upstream security support. Target SDK version 1.0.0 only after final acceptance; use 0.1.0.dev0 during development. No PyPI publishing.

## Actual server evidence / six operation mapping

| Operation | Scope | Verified source |
|---|---|---|
| GET /domains | domains:read | [src/app/api/v1/domains/route.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/app/api/v1/domains/route.ts#L5) |
| GET /mailboxes | mailboxes:read | [src/app/api/v1/mailboxes/route.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/app/api/v1/mailboxes/route.ts#L6) |
| POST /mailboxes | mailboxes:create | [src/app/api/v1/mailboxes/route.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/app/api/v1/mailboxes/route.ts#L7-L11) |
| GET /mailboxes/{mailboxUuid}/messages | messages:read | [src/app/api/v1/mailboxes/[mailboxUuid]/messages/route.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/app/api/v1/mailboxes/%5BmailboxUuid%5D/messages/route.ts#L6) |
| GET /mailboxes/{mailboxUuid}/messages/{messageUuid} | messages:read | [src/app/api/v1/mailboxes/[mailboxUuid]/messages/[messageUuid]/route.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/app/api/v1/mailboxes/%5BmailboxUuid%5D/messages/%5BmessageUuid%5D/route.ts#L5) |
| GET /usage | usage:read | [src/app/api/v1/usage/route.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/app/api/v1/usage/route.ts#L5) |

Source-backed code excerpts (existing TypeScript, read-only):
```ts
export const API_SCOPES = ["domains:read", "mailboxes:read", "mailboxes:create", "messages:read", "usage:read"] as const;
export const MAX_JSON_BYTES = 16 * 1024;
```
Source: [src/core/email-api/contracts.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/contracts.ts#L4-L6).

```ts
const result=await createApiMailbox(db,identity,input,parseIdempotencyKey(request.headers.get("idempotency-key")),apiMailboxConfig());
return {data:result.mailbox,status:result.replay?200:201};
```
Source: [src/app/api/v1/mailboxes/route.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/app/api/v1/mailboxes/route.ts#L9-L10).

```ts
if (operation && operation.payloadDigest!==payloadDigest) throw new ApiError(409,"idempotency_mismatch","Idempotency key was used with different input.");
```
```ts
if (operation && operation.status!=="failed") throw new ApiError(409,"operation_pending","Previous creation requires reconciliation.");
```
Source: [src/core/email-api/usage.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/usage.ts#L37-L50) (successful replay branch between snippets). Do not generate new keys on ambiguous outcomes.

```ts
subject: message.subject, receivedAt: (message.receivedAt ?? message.createdAt).toISOString(),
textBody: message.textBody, sanitizedHtmlBody: message.sanitizedHtmlBody,
sizeBytes: message.sizeBytes.toString(), isRead: message.isRead, hasAttachments: message.hasAttachments
```
Source: [src/core/messages/service.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/messages/service.ts#L1479-L1483). List receivedAt nullable, detail falls back to createdAt; [prisma/schema.prisma](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/prisma/schema.prisma#L261-L279). Empty body/subject legal; no raw MIME, no attachment body; message reads do not mark read.

```ts
return {dailyCreateLimit:grant.dailyCreateLimit,reserved,successful,remaining:Math.max(0,grant.dailyCreateLimit-reserved-successful),
    resetAt:nextDay(day).toISOString(),approvedDomains:domains.length,requestsPerMinute:grant.requestsPerMinute};
```
Source: [src/core/email-api/usage.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/usage.ts#L79-L88). Remaining is server authoritative, includes reserved; does not guarantee permission or capacity.

## Findings register — no invented existing bugs

| ID / priority | Observed gap or risk | Classification | Owner | Exact target |
|---|---|---|---|---|
| SDK-F01 P0 | No portable client/config; HTTPS, token, timeout, no redirect, no implicit network needed | DESIGN GAP | 01 | config.py, engine.py, client.py |
| SDK-F02 P0 | No Python unified safe exception/JSON response layer | DESIGN GAP | 01 | exceptions.py, engine.py, models.py |
| SDK-F03 P0 | Six server operations lack reusable Python wrappers; docs show examples only | DESIGN GAP | 02 | domains.py, mailboxes.py, messages.py, usage.py, models.py |
| SDK-F04 P0 | Creation ambiguous network failure can duplicate if client changes key; pending/uncertain must reconcile | CLIENT RISK, source proof above | 02 | mailboxes.py, engine.py, exceptions.py |
| SDK-F05 P1 | Pagination clamps requested page; moving records and repeated page may loop/duplicate | SOURCE CONTRACT / CLIENT RISK | 03 | pagination.py |
| SDK-F06 P1 | No local format/filter/poll helpers; HTML and links untrusted; old mail not a new verification message | DESIGN GAP | 03 | messages.py, helpers.py |
| SDK-F07 P1 | Quota/rate distinct; no reusable domain/usage helpers | DESIGN GAP | 03 | domains.py, usage.py, mailboxes.py |
| SDK-F08 P0 | SDK transport negatives, Windows/Linux and multi-client isolation not evidenced | NOT RUN | 04 | tests/test_security.py, test_regression.py, test_contract.py, approved narrowly scoped SDK fixes |
| SDK-F09 P1 | No portable packaging/import guide or installed-wheel evidence | DESIGN GAP | 05 | packaging, docs, examples, test_distribution.py |
| SDK-O01 P2 | Shared runApi allows page/pageSize keys on GET messages:read, including detail; detail handler does not use pagination. Docs intentionally show no detail query. | SOURCE OBSERVATION, no exploit or runtime defect established | OUTSIDE SDK | SDK must send no detail query; server fix requires separate approval |
| SDK-O02 P1 | Existing live authenticated workflow and full external OpenAPI/Postman validation not verified | HISTORICAL UNVERIFIED | OUTSIDE SDK | separate live/docs acceptance |

SDK-F01..09 are proposed requirements/risks, not nine proven server bugs. No backend defect is reproduced in this planning audit. Source anchors: [src/core/email-api/http.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/http.ts#L32-L49); [src/core/messages/service.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/messages/service.ts#L799-L807); [src/core/messages/service.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/messages/service.ts#L1166-L1176); [src/core/email-api/access.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/email-api/access.ts#L46-L58); [src/core/mailboxes/validators.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/mailboxes/validators.ts#L3-L20) and [src/core/mailboxes/validators.ts](https://github.com/vibtoolshq/ReadBox/blob/adfbaef4684ca751c6489179c5208132c351d2fd/src/core/mailboxes/validators.ts#L33-L70). See [error inventory](004-ERROR-HANDLING-INVENTORY.md) and [exact roadmap](002-PHASE-ROADMAP-AND-SCOPE-LOCK.md).

Explicit exclusions: sending, delete, mark-read writes, raw MIME, attachments, admin/grant/key management endpoints, domain creation, DNS/backup/restore, OAuth, async clients, external dependencies, auto-following links or OTP submission; no SDK credentials stored. Helpers never bypass server permission.
