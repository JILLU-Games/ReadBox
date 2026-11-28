"""Typed response projections; wire names are preserved by to_dict()."""
from dataclasses import dataclass, field
from copy import deepcopy
from typing import ClassVar, Generic, TypeVar
import re

from .exceptions import ProtocolError, ValidationError


@dataclass(frozen=True)
class Response:
    status: int
    data: dict = field(repr=False, compare=False)
    request_id: str | None = None


_UUID_PATTERN = r"[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}"
# ECMAScript trim whitespace; do not silently accept other control characters.
_TRIM = "\u0009\u000a\u000b\u000c\u000d\u0020\u00a0\u1680\u2000\u2001\u2002\u2003\u2004\u2005\u2006\u2007\u2008\u2009\u200a\u2028\u2029\u202f\u205f\u3000\ufeff"


def _uuid(value):
    if not isinstance(value, str):
        raise ValidationError()
    value = value.strip(_TRIM).lower()
    if not re.fullmatch(_UUID_PATTERN, value):
        raise ValidationError()
    return value


def _page_query(config, page, page_size):
    size = config.page_size if page_size is None else page_size
    if type(page) is not int or not 1 <= page <= 999999 or type(size) is not int or not 1 <= size <= 100:
        raise ValidationError()
    return {"page": page, "pageSize": size}


def _checked(data, key, kind):
    if not isinstance(data, dict) or key not in data:
        raise ProtocolError()
    value = data[key]
    if kind == "uuid":
        valid = isinstance(value, str) and re.fullmatch(_UUID_PATTERN, value, re.ASCII | re.IGNORECASE)
    elif kind == "nullable":
        valid = value is None or isinstance(value, str)
    elif kind == "str":
        valid = isinstance(value, str)
    elif kind == "bool":
        valid = type(value) is bool
    elif kind in ("int", "positive"):
        valid = type(value) is int and value >= (1 if kind == "positive" else 0)
    elif kind == "decimal":
        valid = isinstance(value, str) and re.fullmatch(r"[0-9]+", value)
    elif kind == "addresses":
        valid = isinstance(value, list) and all(isinstance(x, str) for x in value)
    elif kind == "list":
        valid = isinstance(value, list)
    else:
        valid = False
    if not valid:
        raise ProtocolError()
    return tuple(value) if kind == "addresses" else value


class _Projection:
    _wire: ClassVar[tuple] = ()

    @classmethod
    def from_dict(cls, data):
        return cls(**{attr: _checked(data, key, kind) for attr, key, kind in cls._wire})

    def to_dict(self):
        return {key: list(getattr(self, attr)) if kind == "addresses" else getattr(self, attr)
                for attr, key, kind in self._wire}


@dataclass(frozen=True, repr=False)
class Domain(_Projection):
    uuid: str
    name: str
    _wire = (
        ("uuid", "uuid", "uuid"),
        ("name", "name", "str"),
    )

@dataclass(frozen=True, repr=False)
class Mailbox(_Projection):
    uuid: str
    email_address: str
    local_part: str
    domain_uuid: str
    domain_name: str
    status: str
    created_at: str
    _wire = (
        ("uuid", "uuid", "uuid"),
        ("email_address", "emailAddress", "str"),
        ("local_part", "localPart", "str"),
        ("domain_uuid", "domainUuid", "uuid"),
        ("domain_name", "domainName", "str"),
        ("status", "status", "str"),
        ("created_at", "createdAt", "str"),
    )

@dataclass(frozen=True, repr=False)
class CreatedMailbox(_Projection):
    uuid: str
    email_address: str
    local_part: str
    _wire = (
        ("uuid", "uuid", "uuid"),
        ("email_address", "emailAddress", "str"),
        ("local_part", "localPart", "str"),
    )

@dataclass(frozen=True, repr=False)
class MessageSummary(_Projection):
    uuid: str
    sender_name: str
    sender_address: str
    subject: str
    preview: str
    received_at: str | None
    is_read: bool
    has_attachments: bool
    _wire = (
        ("uuid", "uuid", "uuid"),
        ("sender_name", "senderName", "str"),
        ("sender_address", "senderAddress", "str"),
        ("subject", "subject", "str"),
        ("preview", "preview", "str"),
        ("received_at", "receivedAt", "nullable"),
        ("is_read", "isRead", "bool"),
        ("has_attachments", "hasAttachments", "bool"),
    )

@dataclass(frozen=True, repr=False)
class MessageDetail(_Projection):
    uuid: str
    sender_name: str
    sender_address: str
    recipient_addresses: tuple[str, ...]
    cc_addresses: tuple[str, ...]
    subject: str
    received_at: str
    text_body: str
    sanitized_html_body: str
    size_bytes: str
    is_read: bool
    has_attachments: bool
    _raw: dict | None = field(default=None, init=False, compare=False, repr=False)
    _wire = (
        ("uuid", "uuid", "uuid"),
        ("sender_name", "senderName", "str"),
        ("sender_address", "senderAddress", "str"),
        ("recipient_addresses", "recipientAddresses", "addresses"),
        ("cc_addresses", "ccAddresses", "addresses"),
        ("subject", "subject", "str"),
        ("received_at", "receivedAt", "str"),
        ("text_body", "textBody", "str"),
        ("sanitized_html_body", "sanitizedHtmlBody", "str"),
        ("size_bytes", "sizeBytes", "decimal"),
        ("is_read", "isRead", "bool"),
        ("has_attachments", "hasAttachments", "bool"),
    )

    @classmethod
    def from_dict(cls, data):
        result = super().from_dict(data)
        object.__setattr__(result, "_raw", deepcopy(data))
        return result

    def raw_dict(self):
        """Explicit raw authorized JSON copy; treat as sensitive, never log."""
        return deepcopy(self._raw) if self._raw is not None else self.to_dict()

@dataclass(frozen=True, repr=False)
class UsageSnapshot(_Projection):
    daily_create_limit: int
    reserved: int
    successful: int
    remaining: int
    reset_at: str
    approved_domains: int
    requests_per_minute: int
    _wire = (
        ("daily_create_limit", "dailyCreateLimit", "int"),
        ("reserved", "reserved", "int"),
        ("successful", "successful", "int"),
        ("remaining", "remaining", "int"),
        ("reset_at", "resetAt", "str"),
        ("approved_domains", "approvedDomains", "int"),
        ("requests_per_minute", "requestsPerMinute", "positive"),
    )


T = TypeVar("T")


@dataclass(frozen=True, repr=False)
class Page(Generic[T]):
    items: tuple[T, ...]
    page: int
    page_size: int
    total_count: int
    total_pages: int

    @classmethod
    def from_dict(cls, data, item_type):
        items = _checked(data, "items", "list")
        page = _checked(data, "page", "positive")
        size = _checked(data, "pageSize", "positive")
        count = _checked(data, "totalCount", "int")
        pages = _checked(data, "totalPages", "positive")
        if page > 999999 or size > 100 or page > pages or len(items) > size:
            raise ProtocolError()
        return cls(tuple(item_type.from_dict(item) for item in items), page, size, count, pages)

    def to_dict(self):
        return {"items": [item.to_dict() for item in self.items], "page": self.page,
                "pageSize": self.page_size, "totalCount": self.total_count,
                "totalPages": self.total_pages}


@dataclass(frozen=True, repr=False)
class CreateRecovery:
    """Sensitive local metadata. Persist explicitly before retrying the same operation."""
    domain_uuid: str
    local_part: str
    idempotency_key: str

    def to_dict(self):
        return {"domainUuid": self.domain_uuid, "localPart": self.local_part}


@dataclass(frozen=True, repr=False)
class CreateResult:
    mailbox: CreatedMailbox
    replayed: bool
    idempotency_key: str = field(repr=False)
