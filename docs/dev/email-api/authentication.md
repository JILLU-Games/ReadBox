---
title: "Email API authentication"
description: "Grant policy and key lifecycle"
order: 20
draft: false
---

# Email API authentication

HTTPS required; send `Authorization: Bearer <full-key>`. No cookies or query tokens. Full issued key includes UUID and opaque secret; only digest and safe metadata stored. Copy once, store securely, never log.

| Scope | Operation |
|---|---|
| domains:read | GET /domains |
| mailboxes:read | GET /mailboxes |
| mailboxes:create | POST /mailboxes |
| messages:read | GET /mailboxes/{mailboxUuid}/messages; GET /mailboxes/{mailboxUuid}/messages/{messageUuid} |
| usage:read | GET /usage |

Active verified user, no forced reset, active grant, required scope, unexpired non-revoked key and domain/membership/retention policy are rechecked. DB/auth configured and dev auth off. Trusted proxy HTTPS only when configured; never spoof forwarded headers. Up to 10 active keys, expiry 1–365 days. Rotation replaces/revokes old key atomically; revocation permanent. Grant suspension/revocation revokes current keys; new grant needs new key. Successful intentional restore revokes restored keys and suspends grants; proven rollback preserves prior state. No permissive CORS; server-side integrations only. [Errors](errors-and-limits.md).

Access request limits: daily create 1–10,000; maximum approved domains 1–500; RPM 1–600. Administrator grant may set daily cap or maximum domains to zero, and selected domains cannot exceed the maximum. Requests and grants reject duplicate domain UUIDs. These are upper validation bounds, not a promise of approval.
