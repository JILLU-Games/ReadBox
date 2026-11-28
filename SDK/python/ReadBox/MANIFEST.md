# Portable ReadBox package files

- __init__.py — public exports and version
- config.py — immutable configuration
- client.py — client lifecycle and resources
- engine.py — bounded HTTPS transport
- exceptions.py — typed safe errors
- models.py — wire projections, pages and recovery
- domains.py — approved domain reads
- mailboxes.py — mailbox list and explicit create
- messages.py — message reads and bounded polling
- usage.py — server quota/rate snapshots
- pagination.py — bounded iteration
- helpers.py — offline OTP/link extraction and validation
- README.md — portable usage guide
- MANIFEST.md — this inventory

No external runtime dependencies. Keep the package together. No real key, generated artifact or application server is included.
