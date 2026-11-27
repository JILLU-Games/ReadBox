---
title: "Email API access and keys"
description: "User and administrator setup"
order: 65
draft: false
---

# Email API access and keys

User → Email API (/users/api): request approved domains and limits. Admin → Email API (/vcon/api): approve, deny, directly grant or adjust. Select scopes, expiry 1–365 days and issue key; copy full secret once. Display prefix not usable; rotate/revoke from panel. Keep private. Use authorized HTTPS base plus /api/v1 (example https://anyinbox.cc/api/v1). Receive/read and mailbox creation only; no sending, attachment download or admin API. Policy/membership remain enforced. Successful restore invalidates keys and suspends grants; request new access as appropriate.

[Quickstart](../../dev/email-api/quickstart.md) · [Endpoints](../../dev/email-api/endpoints.md) · [Postman and testing](../../dev/email-api/testing-guide.md). This docs phase adds no in-app tester.
