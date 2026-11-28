# Python SDK inventory

- pyproject.toml — setuptools build metadata, local readbox-sdk distribution
- README.md — install, configuration, operations, signatures, models and safe use
- MANIFEST.md — this inventory
- CHANGELOG.md — development history and candidate
- ReadBox/ — portable package, see [package inventory](ReadBox/MANIFEST.md)
- examples/quickstart.py — opt-in read-only example
- examples/inbound_workflow.py — opt-in inbound workflow and explicit creation
- tests/test_config.py, test_engine.py, test_endpoints.py, test_helpers.py, test_security.py, test_regression.py, test_contract.py, test_distribution.py — synthetic verification

Wheel includes ReadBox Python modules and its README.md/MANIFEST.md, plus distribution metadata. Examples and tests stay in the source repository. No runtime dependencies, credentials or generated artifacts. External redistribution requires separate license clearance.
