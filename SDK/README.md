# ReadBox SDK

The Python SDK is a synchronous, standard-library-only client for the authorized ReadBox REST v1 API. Python 3.10+; Windows and Ubuntu compatibility is verified separately by CI. This is the 1.0.0 candidate, not a published PyPI release.

- [Python installation, configuration and API guide](python/README.md)
- [SDK inventory](MANIFEST.md)
- [Python inventory](python/MANIFEST.md)
- [Portable/installed consumer reference](python/ReadBox/README.md)
- [Server REST v1 contract](../docs/dev/email-api/index.md)
- [Changelog](python/CHANGELOG.md)

Copy the entire `python/ReadBox/` directory into your Python application's import root or install the local distribution `readbox-sdk`. No server deployment or live API test is implied. External redistribution requires separate license provenance clearance.

The repository guide owns setup and source verification; the portable package guide travels with the installed or copied package. The REST guide owns server-side wire contracts. These are distinct documentation locations, not interchangeable packages.
