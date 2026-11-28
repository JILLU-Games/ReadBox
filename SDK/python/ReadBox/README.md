# ReadBox portable package

Version 1.0.0 candidate. Python 3.10+, standard library only. Copy this entire folder to your application's import root, or install the local readbox-sdk wheel. No import-time network requests.

Set READBOX_API_BASE_URL to the authorized HTTPS /api/v1 endpoint and READBOX_API_SECRET_KEY via a private environment or credential store. Explicit Config overrides environment; never commit keys. Use ReadBoxClient as a context manager. Import alone does not configure a client or contact a server.

Resources: domains.list/get/find/exists/names; mailboxes.list/create/iter_all/list_all/get/find/exists/count/create_random; messages.list/get/iter_all/list_all/latest/get_html/get_text/get_json/find_by_sender/find_by_subject/wait_for_email; usage.get/daily_limit/remaining/used/reserved/is_exhausted/can_create/reset_at/rate_limit. extract_otp and extract_links are offline helpers. See the source distribution's Python README for parameter reference.

Only six REST operations and five scopes are supported. Creation is explicit, never auto-retried; persist caller-selected key and input, reconcile uncertain outcomes with the same key/input. Polling requires known UUID exclusions and has bounded cooperative limits. Treat all message content and links as untrusted; never log keys or bodies, or automatically open links. Quota is not authorization.

No live integration or release claim. External redistribution requires separate license provenance clearance. See MANIFEST.md for portable inventory.
