---
title: "Email API quickstart"
description: "Access request to first API call"
order: 10
draft: false
---

# Email API quickstart

1. Sign in as an eligible verified user at /users/api. Select eligible domains, daily creation limit, domain count and requests/minute; submit.
2. Administrator reviews at /vcon/api and approves, denies, directly grants or adjusts limits/domains. Only active verified policy-allowed domains qualify. Empty domain set means no access.
3. Choose scopes and 1–365 day expiry, issue a key and copy full secret once; displayed prefix is not usable.
4. Configure authorized HTTPS origin and Authorization: Bearer header.
5. GET domains/usage, create mailbox with returned domain UUID and unique idempotency key, retain returned mailbox UUID. Send a synthetic message externally, poll message list with bounded retries, read returned message UUID. No API sending or delivery SLA.

```cmd
set /p "READBOX_API_KEY=Enter API key: "
set "BASE=https://readbox.example.test/api/v1"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" "%BASE%/domains"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" "%BASE%/usage"
set "READBOX_API_KEY="
```
Replace base; each line is a separate CMD command. Input is visible; use private terminal. [Examples](integration-examples.md) · [Testing](testing-guide.md).
