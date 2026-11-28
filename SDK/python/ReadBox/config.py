"""Immutable per-client configuration. Never commit a real API key."""
from dataclasses import dataclass
import ipaddress
import math
import os
import re
from urllib.parse import urlsplit

from .exceptions import ConfigurationError

API_BASE_URL = ""
API_SECRET_KEY = ""


def _base(value):
    if not isinstance(value, str) or not value or any(ord(c) <= 32 or ord(c) >= 127 for c in value) or any(c in value for c in "\\?#%"):
        raise ConfigurationError()
    try:
        parts = urlsplit(value)
        port = parts.port
        host = parts.hostname
        valid = parts.scheme == "https" and host and parts.username is None and parts.password is None and parts.path in ("/api/v1", "/api/v1/") and (port is None or 1 <= port <= 65535)
        if valid:
            if parts.netloc.startswith("["):
                # Older urlsplit versions may accept a non-IPv6 bracketed host.
                # Brackets must contain an actual IPv6 literal, never a DNS name.
                valid = bool(re.fullmatch(r"\[[0-9a-fA-F:.]+\](?::[0-9]+)?", parts.netloc))
                if valid:
                    ipaddress.IPv6Address(host)
            else:
                try:
                    ipaddress.ip_address(host)
                except ValueError:
                    valid = len(host) <= 253 and all(re.fullmatch(r"[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?", x) for x in host.rstrip(".").split("."))
                valid = valid and bool(re.fullmatch(r"[A-Za-z0-9.-]+(?::[0-9]+)?", parts.netloc))
    except ValueError:
        valid = False
    if not valid:
        raise ConfigurationError()
    return value.rstrip("/")


def _number(value, low, high, integer=False):
    if type(value) not in ((int,) if integer else (int, float)) or not low <= value <= high or not math.isfinite(value):
        raise ConfigurationError()
    return value


@dataclass(frozen=True, init=False)
class Config:
    base_url: str
    timeout: float
    max_attempts: int
    retry_budget: float
    page_size: int
    max_response_bytes: int
    poll_interval: float
    poll_timeout: float
    max_pages: int
    max_poll_requests: int
    ca_file: str | None

    def __init__(self, base_url: str, api_key: str, timeout=10.0, max_attempts=3,
                 retry_budget=30.0, page_size=25, max_response_bytes=8 * 1024 * 1024,
                 poll_interval=2.0, poll_timeout=60.0, max_pages=100,
                 max_poll_requests=100, ca_file=None):
        object.__setattr__(self, "base_url", _base(base_url))
        # Secret intentionally not a dataclass field: repr/asdict exclude it.
        if not isinstance(api_key, str) or not api_key or not all(33 <= ord(c) <= 126 for c in api_key):
            raise ConfigurationError()
        object.__setattr__(self, "_api_key", api_key)
        for name, value, low, high, integer in (
            ("timeout", timeout, 0.1, 120, False),
            ("max_attempts", max_attempts, 1, 5, True),
            ("retry_budget", retry_budget, 0.1, 300, False),
            ("page_size", page_size, 1, 100, True),
            ("max_response_bytes", max_response_bytes, 1024 * 1024, 64 * 1024 * 1024, True),
            ("poll_interval", poll_interval, 0.1, 60, False),
            ("poll_timeout", poll_timeout, 0.1, 900, False),
            ("max_pages", max_pages, 1, 1000, True),
            ("max_poll_requests", max_poll_requests, 1, 1000, True),
        ):
            object.__setattr__(self, name, _number(value, low, high, integer))
        if ca_file is not None and (not isinstance(ca_file, str) or not ca_file or "\x00" in ca_file):
            raise ConfigurationError()
        object.__setattr__(self, "ca_file", ca_file)

    @property
    def api_key(self):
        return self._api_key

    def __reduce_ex__(self, protocol):
        raise TypeError("Config contains sensitive credentials; serialization is disabled.")

    @classmethod
    def from_env(cls, **overrides):
        values = {
            "base_url": os.environ.get("READBOX_API_BASE_URL", API_BASE_URL),
            "api_key": os.environ.get("READBOX_API_SECRET_KEY", API_SECRET_KEY),
        }
        values.update(overrides)
        return cls(**values)
