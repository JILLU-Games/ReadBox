import dataclasses
import os
import pickle
import subprocess
import sys
import unittest
from unittest.mock import patch

from ReadBox import Config, ReadBoxClient, ConfigurationError, ValidationError

BASE = "https://readbox.example.test/api/v1"
KEY = "synthetic-fixture-secret"


class ConfigTests(unittest.TestCase):
    def test_precedence_defaults_and_isolation(self):
        with patch.dict(os.environ, {}, clear=True), patch("ReadBox.config.API_BASE_URL", BASE), patch("ReadBox.config.API_SECRET_KEY", KEY):
            self.assertEqual(Config.from_env().api_key, KEY)
            os.environ["READBOX_API_SECRET_KEY"] = "env-fixture"
            os.environ["READBOX_API_BASE_URL"] = "https://other.example.test/api/v1/"
            a = Config.from_env()
            b = Config.from_env(base_url=BASE, api_key=KEY)
            self.assertEqual((a.base_url, a.api_key), ("https://other.example.test/api/v1", "env-fixture"))
            self.assertEqual((b.base_url, b.api_key), (BASE, KEY))

    def test_missing_and_invalid_key(self):
        with patch.dict(os.environ, {}, clear=True):
            with self.assertRaises(ConfigurationError):
                Config.from_env()
        for key in ("", "a b", "a\r\nb", "é", None):
            with self.subTest(key=key), self.assertRaises(ConfigurationError):
                Config(BASE, key)

    def test_bad_urls(self):
        for url in ("http://host/api/v1", "https://u:p@host/api/v1",
                    "https://host/api/v1?", "https://host/api/v1#",
                    "https://host/api/v1/../v1", "https://host/api%2fv1",
                    "https://host:99999/api/v1", "https://host:/api/v1",
                    "https://host\\evil/api/v1", " https://host/api/v1",
                    "https://host/api/v1\n", "https:///api/v1",
                    "https://[bad]/api/v1", "https://host/api/v2"):
            with self.subTest(url=url), self.assertRaises(ConfigurationError):
                Config(url, KEY)

    def test_valid_urls(self):
        self.assertEqual(Config(BASE + "/", KEY).base_url, BASE)
        self.assertEqual(Config("https://[::1]:8443/api/v1", KEY).base_url, "https://[::1]:8443/api/v1")

    def test_bounds(self):
        for name, value in (("timeout", True), ("timeout", float("nan")), ("retry_budget", float("inf")),
                            ("max_attempts", 6), ("max_attempts", 1.0), ("page_size", 101),
                            ("max_response_bytes", 0), ("poll_timeout", 901),
                            ("poll_interval", 0), ("max_pages", 1001), ("max_poll_requests", False)):
            with self.subTest(name=name), self.assertRaises(ConfigurationError):
                Config(BASE, KEY, **{name: value})

    def test_secret_repr_asdict_and_immutability(self):
        c = Config(BASE, KEY)
        self.assertNotIn(KEY, repr(c))
        self.assertNotIn(KEY, repr(dataclasses.asdict(c)))
        with self.assertRaises(TypeError):
            pickle.dumps(c)
        with self.assertRaises(dataclasses.FrozenInstanceError):
            c.api_key = "other"

    def test_client_no_network_and_lifecycle(self):
        with patch("urllib.request.OpenerDirector.open", side_effect=AssertionError("network")):
            with ReadBoxClient(base_url=BASE, api_key=KEY) as a:
                b = ReadBoxClient(Config(BASE, "other-fixture"))
                self.assertIsNot(a._engine, b._engine)
                self.assertEqual(a.config.api_key, KEY)
                self.assertEqual(b.config.api_key, "other-fixture")
                for resource in ("domains", "mailboxes", "messages", "usage"):
                    self.assertTrue(hasattr(a, resource))
                    self.assertIs(getattr(a, resource), getattr(a, resource))
                    self.assertIsNot(getattr(a, resource), getattr(b, resource))
                self.assertNotIn(KEY, repr(a))
            a.close()
            with self.assertRaises(ValidationError):
                a.__enter__()
            with self.assertRaises(ValidationError):
                a._engine.request("GET", "/domains")
            b.close()

    def test_fresh_import_without_network(self):
        script = (
            "from unittest.mock import patch\n"
            "with patch('socket.socket.connect', side_effect=AssertionError('network')), "
            "patch('urllib.request.OpenerDirector.open', side_effect=AssertionError('network')):\n"
            "    import ReadBox\n"
            "    assert ReadBox.__version__ == '0.1.0.dev0'\n"
        )
        subprocess.run([sys.executable, "-B", "-c", script], check=True, timeout=15)

    def test_mutually_exclusive_config(self):
        with self.assertRaises(ConfigurationError):
            ReadBoxClient(Config(BASE, KEY), api_key=KEY)
