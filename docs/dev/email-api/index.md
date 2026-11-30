---
title: "Email API v1"
description: "Inbound mailbox integration reference"
order: 0
draft: false
---

# Email API v1

Source baseline: `9c3358b8880375e499b4572e0194ba0500bbde94`. ReadBox offers HTTPS Bearer-key domain discovery, mailbox create/list, message list/read and quota. No SMTP sending, raw MIME, attachment download, resource deletion or admin API. API v1 is not a stable product release.

- [quickstart ](quickstart.md)
- [authentication ](authentication.md)
- [endpoints ](endpoints.md)
- [integration-examples ](integration-examples.md)
- [errors-and-limits ](errors-and-limits.md)
- [testing-guide ](testing-guide.md)
- [OpenAPI 3.0.3](openapi.yaml) (JSON-compatible YAML)
- [Postman v2.1](postman-collection.json)

Use https://readbox.example.test/api/v1 as a placeholder; https://anyinbox.cc/api/v1 is an instance-specific example, not a universal base. [User/Admin setup](../../users/features/email-api.md).

## Python SDK

For the separate Python 3.10+ local/internal 1.0.0 candidate, see the [ReadBox Python SDK repository guide](https://github.com/vibtoolshq/ReadBox/blob/main/SDK/python/README.md). The SDK wraps the six operations above; this portal continues to document the server contract. SDK configuration uses READBOX_API_BASE_URL and READBOX_API_SECRET_KEY, not the raw examples' READBOX_API_KEY. No PyPI publication or live SDK acceptance is implied.
