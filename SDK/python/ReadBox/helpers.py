"""Pure, offline text helpers. Returned data remains untrusted."""
import re
from datetime import datetime, timezone
from html.parser import HTMLParser
from urllib.parse import urlsplit

from .exceptions import ValidationError, ProtocolError

_MAX_TEXT = 64 * 1024 * 1024
_MAX_URL = 2048
_TEXT_URL = re.compile(r'https?://[^\s<>"\x00-\x1f\x7f]+', re.ASCII | re.IGNORECASE)


def _text(value, *, normalize=False):
    if not isinstance(value, str) or not value.strip():
        raise ValidationError()
    return value.strip().lower() if normalize else value


def _utc(value):
    if not isinstance(value, datetime):
        raise ValidationError()
    result = None
    try:
        if value.utcoffset() is not None:
            result = value.astimezone(timezone.utc)
    except (ValueError, OverflowError):
        pass
    if result is None:
        raise ValidationError()
    return result


def _received_utc(value):
    result = None
    try:
        if isinstance(value, str):
            result = _utc(datetime.fromisoformat(value.removesuffix("Z") + "+00:00" if value.endswith("Z") else value))
    except (ValueError, OverflowError, ValidationError):
        pass
    if result is None:
        raise ProtocolError()
    return result


def extract_otp(text: str, *, digits: int = 6) -> str | None:
    """Return one distinct isolated ASCII digit sequence, or None if ambiguous."""
    if not isinstance(text, str) or len(text) > _MAX_TEXT or type(digits) is not int or not 4 <= digits <= 10:
        raise ValidationError()
    pattern = re.compile(r"(?<!\d)[0-9]{" + str(digits) + r"}(?!\d)")
    found = None
    for match in pattern.finditer(text):
        value = match.group()
        if found is not None and value != found:
            return None
        found = value
    return found


def _safe_url(value):
    if not isinstance(value, str) or not 1 <= len(value) <= _MAX_URL:
        return False
    if any(ord(c) <= 32 or ord(c) == 127 or c.isspace() for c in value) or "\\" in value:
        return False
    try:
        parts = urlsplit(value)
        return (parts.scheme in ("http", "https") and bool(parts.hostname)
                and parts.username is None and parts.password is None
                and "%" not in parts.netloc and (parts.port is None or 1 <= parts.port <= 65535))
    except ValueError:
        return False


class _Links(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.urls = {}

    def _add(self, value):
        if _safe_url(value):
            self.urls.setdefault(value, None)

    def handle_starttag(self, tag, attrs):
        for name, value in attrs:
            if name == "href":
                self._add(value)

    def handle_data(self, data):
        for match in _TEXT_URL.finditer(data):
            value = match.group()
            if len(value) <= _MAX_URL:
                self._add(value.rstrip(".,;!?)"))


def extract_links(text_or_html: str) -> list[str]:
    """Extract literal HTTP(S) candidates only; never fetch or establish trust."""
    if not isinstance(text_or_html, str) or len(text_or_html) > _MAX_TEXT:
        raise ValidationError()
    parser = _Links()
    try:
        parser.feed(text_or_html)
        parser.close()
    except (ValueError, AssertionError):
        raise ValidationError() from None
    return list(parser.urls)
