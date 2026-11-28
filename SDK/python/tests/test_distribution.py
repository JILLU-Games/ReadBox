"""Offline portable and installed-wheel acceptance; build tools only in CI."""
import importlib.metadata
import inspect
import json
import os
from pathlib import Path
import runpy
import shutil
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch
import venv
import zipfile

ROOT = Path(__file__).resolve().parents[1]
if str(ROOT) not in sys.path:
    sys.path.insert(0, str(ROOT))
import ReadBox

SIGNATURES = {
    "ReadBoxClient": "config, base_url, api_key",
    "Config": "base_url, api_key, timeout, max_attempts, retry_budget, page_size, max_response_bytes, poll_interval, poll_timeout, max_pages, max_poll_requests, ca_file",
    "Config.from_env": "overrides",
    "ReadBoxClient.close": "",
    "Domains.list": "",
    "Domains.get": "uuid",
    "Domains.find": "name",
    "Domains.exists": "name",
    "Domains.names": "",
    "Mailboxes.list": "page, page_size",
    "Mailboxes.create": "domain_uuid, local_part, idempotency_key",
    "Mailboxes.iter_all": "max_pages",
    "Mailboxes.list_all": "max_pages",
    "Mailboxes.get": "uuid",
    "Mailboxes.find": "email",
    "Mailboxes.exists": "email",
    "Mailboxes.count": "",
    "Mailboxes.create_random": "domain_uuid, prefix, idempotency_key",
    "Messages.list": "mailbox_uuid, page, page_size",
    "Messages.get": "mailbox_uuid, message_uuid",
    "Messages.iter_all": "mailbox_uuid, max_pages",
    "Messages.list_all": "mailbox_uuid, max_pages",
    "Messages.latest": "mailbox_uuid",
    "Messages.get_html": "mailbox_uuid, message_uuid",
    "Messages.get_text": "mailbox_uuid, message_uuid",
    "Messages.get_json": "mailbox_uuid, message_uuid",
    "Messages.find_by_sender": "mailbox_uuid, sender",
    "Messages.find_by_subject": "mailbox_uuid, subject_contains",
    "Messages.wait_for_email": "mailbox_uuid, exclude_uuids, sender, subject_contains, since, timeout",
    "Usage.get": "",
    "Usage.daily_limit": "",
    "Usage.remaining": "",
    "Usage.used": "",
    "Usage.reserved": "",
    "Usage.is_exhausted": "",
    "Usage.can_create": "",
    "Usage.reset_at": "",
    "Usage.rate_limit": "",
    "extract_otp": "text, digits",
    "extract_links": "text_or_html"
}
PACKAGE_FILES = {
    "__init__.py", "config.py", "client.py", "engine.py", "exceptions.py", "models.py",
    "domains.py", "mailboxes.py", "messages.py", "usage.py", "pagination.py", "helpers.py",
    "README.md", "MANIFEST.md",
}
# Execute the unchanged six-operation test against each imported package, not
# the source checkout. Existing fixtures are copied into the disposable probe.
PROBE = """
import importlib.metadata as metadata
from pathlib import Path
import sys
import unittest
from unittest.mock import patch

root = Path(sys.argv[1]).resolve()
mode = sys.argv[2]
if mode == "portable":
    sys.path.insert(0, str(root))
with patch("socket.socket.connect", side_effect=AssertionError("network forbidden")), \\
     patch("socket.getaddrinfo", side_effect=AssertionError("DNS forbidden")), \\
     patch("socket.socket.connect_ex", side_effect=AssertionError("network forbidden")):
    import ReadBox
    package = Path(ReadBox.__file__).resolve().parent
    assert ReadBox.__version__ == "1.0.0"
    assert (package / "README.md").is_file() and (package / "MANIFEST.md").is_file()
    if mode == "portable":
        assert package == root / "ReadBox", package
    else:
        assert package.is_relative_to(Path(sys.prefix).resolve()), package
        dist = metadata.distribution("readbox-sdk")
        assert dist.version == ReadBox.__version__
        assert not dist.requires, dist.requires
    sys.path.insert(0, str(root / "fixtures"))
    from test_endpoints import EndpointTests
    suite = unittest.TestSuite([EndpointTests("test_all_six_operations_and_scopes")])
    result = unittest.TextTestRunner(verbosity=2).run(suite)
    assert result.wasSuccessful() and result.testsRun == 1 and not result.skipped
print("SDK_PY_05_" + mode.upper() + "_PASS")
"""


def run(args, cwd):
    subprocess.run([str(arg) for arg in args], cwd=cwd, check=True, timeout=180)


def prepare_probe(root):
    fixtures = root / "fixtures"
    fixtures.mkdir()
    for name in ("test_engine.py", "test_endpoints.py"):
        shutil.copy2(ROOT / "tests" / name, fixtures / name)
    probe = root / "probe.py"
    probe.write_text(PROBE, encoding="utf-8")
    return probe


class DistributionTests(unittest.TestCase):
    def test_portable_copy_six_operations(self):
        with tempfile.TemporaryDirectory(prefix="readbox-portable-") as directory:
            root = Path(directory)
            shutil.copytree(ROOT / "ReadBox", root / "ReadBox", ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
            probe = prepare_probe(root)
            run([sys.executable, "-I", probe, root, "portable"], root)

    def test_public_signatures_and_documentation(self):
        guide = (ROOT / "README.md").read_text(encoding="utf-8")
        for name, parameters in SIGNATURES.items():
            obj = ReadBox
            for part in name.split("."):
                obj = getattr(obj, part)
            actual = ", ".join(p for p in inspect.signature(obj).parameters if p != "self")
            self.assertEqual(actual, parameters, name)
            self.assertIn(f"`{name}({parameters})`", guide)
        for (method, path), scope in ReadBox.API_OPERATION_SCOPES.items():
            self.assertIn(f"| {method} | {path} | {scope} |", guide)
        self.assertEqual(len(ReadBox.API_OPERATION_SCOPES), 6)
        self.assertEqual(len(set(ReadBox.API_OPERATION_SCOPES.values())), 5)
        self.assertEqual(ReadBox.__version__, "1.0.0")

    def test_portable_inventory(self):
        package = ROOT / "ReadBox"
        actual = {p.name for p in package.iterdir() if p.is_file()}
        self.assertEqual(actual, PACKAGE_FILES)
        manifest = (package / "MANIFEST.md").read_text(encoding="utf-8")
        for name in PACKAGE_FILES:
            self.assertIn(name, manifest)

    def test_examples_inert_and_explicit_create(self):
        for name in ("quickstart.py", "inbound_workflow.py"):
            with patch("ReadBox.ReadBoxClient", side_effect=AssertionError("unexpected client")), \
                 patch("socket.socket.connect", side_effect=AssertionError("network forbidden")):
                namespace = runpy.run_path(str(ROOT / "examples" / name))
                self.assertEqual(namespace["main"]([]), 0)
                if name == "inbound_workflow.py":
                    with self.assertRaises(SystemExit) as ctx:
                        namespace["main"](["--live", "--create"])
                    self.assertEqual(ctx.exception.code, 2)
                    with self.assertRaises(SystemExit) as ctx:
                        namespace["main"](["--live"])
                    self.assertEqual(ctx.exception.code, 2)


def wheel_smoke():
    with tempfile.TemporaryDirectory(prefix="readbox-wheel-") as directory:
        root = Path(directory)
        source = root / "source"
        source.mkdir()
        for name in ("pyproject.toml", "README.md", "MANIFEST.md", "CHANGELOG.md"):
            shutil.copy2(ROOT / name, source / name)
        shutil.copytree(ROOT / "ReadBox", source / "ReadBox", ignore=shutil.ignore_patterns("__pycache__", "*.pyc"))
        wheels = root / "wheels"
        wheels.mkdir()
        run([sys.executable, "-m", "pip", "--disable-pip-version-check", "wheel", "--no-deps",
             "--wheel-dir", wheels, source], root)
        built = list(wheels.glob("*.whl"))
        assert len(built) == 1, built
        with zipfile.ZipFile(built[0]) as archive:
            package_files = {name.removeprefix("ReadBox/") for name in archive.namelist()
                             if name.startswith("ReadBox/") and not name.endswith("/")}
            assert package_files == PACKAGE_FILES, package_files
            assert not any(name.startswith(("tests/", "examples/")) for name in archive.namelist())
        env = root / "venv"
        venv.EnvBuilder(with_pip=True).create(env)
        python = env / ("Scripts/python.exe" if os.name == "nt" else "bin/python")
        run([python, "-m", "pip", "--disable-pip-version-check", "install", "--no-index",
             "--no-deps", built[0]], root)
        probe = prepare_probe(root)
        run([python, "-I", probe, root, "wheel"], root)


if __name__ == "__main__":
    if sys.argv[1:] == ["--wheel"]:
        wheel_smoke()
    else:
        unittest.main()
