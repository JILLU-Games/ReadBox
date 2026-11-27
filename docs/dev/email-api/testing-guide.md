---
title: "Email API testing guide"
description: "Postman and inbound acceptance"
order: 60
draft: false
---

# Email API testing guide

Import [collection](postman-collection.json) in Postman. Set baseUrl to authorized HTTPS /api/v1 without trailing slash; apiKey private local/secret variable, never sync or export. Set UUID variables from responses, choose unique localPart/idempotencyKey. Run GETs individually first; no unattended collection runner. Create is a manual authorized write; no automatic variable capture/scripts.

| Positive step | Expected |
|---|---|
| GET domains, usage | 200, approved domains and initial quota |
| POST mailboxes | 201, UUID/address |
| Identical replay | 200, same UUID, no extra creation |
| GET mailboxes | 200, mailbox visible |
| External synthetic email | Wait for inbound ingestion, bounded polling |
| GET messages and detail | 200, synthetic subject/body; no read-state mutation |
| GET usage | 200, one extra successful creation |

Negative tests in authorized disposable account: missing/invalid/revoked key 401; scope/policy 403; inaccessible UUID 404; unsupported method 405; malformed input 400; mismatched replay 409; oversized JSON 413; wrong type 415; rate/quota 429. Do not load-test production. Rotation/revocation requires disposable key and explicit authorization. No production data/log sharing.

Accepted source 649522bbd9eff5e989c14363a052acf00559ec50, [CI #46067977842](https://github.com/vibtoolshq/ReadBox/actions/runs/46067977842) 285/285 and recovery PASS. Operator VPS update to 9c3358b8880375e499b4572e0194ba0500bbde94: six healthy containers, nine migrations, three HTTPS unauthenticated 401 responses, browser acceptance 8/8; screenshot confirmed request/approval/key issue. Full authenticated live endpoint workflow not independently verified. This documentation phase performs no live mutations. Formal production release NO-GO.

[Endpoint reference](endpoints.md) · [Errors](errors-and-limits.md).
