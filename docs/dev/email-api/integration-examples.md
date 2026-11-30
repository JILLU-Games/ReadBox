---
title: "Email API integration examples"
description: "CMD Bash Python Node and PHP"
order: 40
draft: false
---

# Email API integration examples

Use authorized HTTPS base; synthetic UUIDs must be replaced. Keep secrets in protected environment. Do not follow redirects or log private data.

## Windows CMD
```cmd
set /p "READBOX_API_KEY=Enter API key: "
set "BASE=https://readbox.example.test/api/v1"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" "%BASE%/domains"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" "%BASE%/mailboxes?page=1&pageSize=25"
set "DOMAIN_UUID=11111111-1111-4111-8111-111111111111"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" -H "Content-Type: application/json" -H "Idempotency-Key: sample-create-001" -d "{\"domainUuid\":\"%DOMAIN_UUID%\",\"localPart\":\"sample\"}" "%BASE%/mailboxes"
set "MAILBOX_UUID=22222222-2222-4222-8222-222222222222"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" "%BASE%/mailboxes/%MAILBOX_UUID%/messages?page=1&pageSize=25"
set "MESSAGE_UUID=33333333-3333-4333-8333-333333333333"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" "%BASE%/mailboxes/%MAILBOX_UUID%/messages/%MESSAGE_UUID%"
curl.exe -sS --max-time 20 -H "Authorization: Bearer %READBOX_API_KEY%" "%BASE%/usage"
set "READBOX_API_KEY="
```
Run separately; only authorized create, fresh key for new operation. Send test mail externally before list. CMD key entry is visible; use private terminal.

## Bash
```bash
BASE='https://readbox.example.test/api/v1'
read -rsp 'API key: ' READBOX_API_KEY; echo
curl --fail-with-body -sS --max-time 20 -H "Authorization: Bearer $READBOX_API_KEY" "$BASE/domains"
unset READBOX_API_KEY
```
## Python (raw HTTP, not the SDK)

The following example uses urllib directly and its own READBOX_API_KEY environment variable. For the separate local Python SDK, use the [SDK repository guide](https://github.com/vibtoolshq/ReadBox/blob/main/SDK/python/README.md) and its READBOX_API_BASE_URL / READBOX_API_SECRET_KEY variables. The SDK does not automatically alias READBOX_API_KEY.

```python
import os, json, urllib.request
class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None
opener = urllib.request.build_opener(NoRedirect)
req = urllib.request.Request("https://readbox.example.test/api/v1/domains", headers={"Authorization": "Bearer " + os.environ["READBOX_API_KEY"]})
with opener.open(req, timeout=15) as res:
    domains = json.load(res)["items"]
```
## Node.js (ES module)
```js
const key = process.env.READBOX_API_KEY;
if (!key) throw Error("API key required");
const r = await fetch("https://readbox.example.test/api/v1/mailboxes?page=1&pageSize=25", {headers:{Authorization:"Bearer "+key},redirect:"error",signal:AbortSignal.timeout(15000)});
if (!r.ok) throw Error("HTTP "+r.status);
const {items} = await r.json();
```
## PHP (cURL)
```php
<?php
$key = getenv('READBOX_API_KEY');
if (!$key) throw new RuntimeException('API key required');
$ch = curl_init('https://readbox.example.test/api/v1/usage');
curl_setopt_array($ch,[CURLOPT_RETURNTRANSFER=>true,CURLOPT_HTTPHEADER=>['Authorization: Bearer '.$key],CURLOPT_TIMEOUT=>15,CURLOPT_FOLLOWLOCATION=>false]);
$body=curl_exec($ch); $status=curl_getinfo($ch,CURLINFO_RESPONSE_CODE); curl_close($ch);
if ($body===false || $status!==200) throw new RuntimeException('API request failed');
$usage=json_decode($body,true,512,JSON_THROW_ON_ERROR);
```
Other methods use exact headers and bodies in [endpoints](endpoints.md). Examples not executed live.
