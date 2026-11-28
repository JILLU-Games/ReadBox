"""Mailbox listing (mailboxes:read) and explicit creation (mailboxes:create)."""
import re
from uuid import uuid4

from . import exceptions as exc
from .models import (Mailbox, Page, CreatedMailbox, CreateResult, CreateRecovery,
                     _uuid, _page_query, _TRIM)

_RESERVED = frozenset(("root", "admin", "administrator", "webmaster", "hostmaster",
                       "mailer-daemon", "noreply", "no-reply", "security", "system",
                       "support-system", "postmaster", "abuse"))


def _local_part(value):
    if not isinstance(value, str) or not 1 <= len(value) <= 64:
        raise exc.ValidationError()
    value = value.strip(_TRIM).lower()
    if not re.fullmatch(r"[a-z0-9](?:[a-z0-9._-]{0,62}[a-z0-9])?", value) or ".." in value or value in _RESERVED:
        raise exc.ValidationError()
    return value


class Mailboxes:
    def __init__(self, engine):
        self._engine = engine

    def list(self, *, page: int = 1, page_size: int | None = None) -> Page[Mailbox]:
        return self._list(page=page, page_size=page_size)

    def _list(self, *, page=1, page_size=None, budget=None):
        query = _page_query(self._engine.config, page, page_size)
        response = self._engine.request("GET", "/mailboxes", query=query, budget=budget)
        return Page.from_dict(response.data, Mailbox)

    def create(self, domain_uuid: str, local_part: str, *, idempotency_key: str | None = None) -> CreateResult:
        """One POST only. For restart safety persist key and input before calling.

        Any request error exposes .recovery; uncertain outcomes raise
        AmbiguousCreateError. Never substitute a new key for reconciliation.
        """
        domain_uuid = _uuid(domain_uuid)
        local_part = _local_part(local_part)
        key = str(uuid4()) if idempotency_key is None else idempotency_key
        if not isinstance(key, str) or not re.fullmatch(r"[A-Za-z0-9._:-]{1,128}", key):
            raise exc.ValidationError()
        recovery = CreateRecovery(domain_uuid, local_part, key)
        failure = None
        try:
            response = self._engine.request("POST", "/mailboxes", body=recovery.to_dict(), idempotency_key=key)
            mailbox = CreatedMailbox.from_dict(response.data)
            if mailbox.local_part != local_part:
                raise exc.ProtocolError(status=response.status, request_id=response.request_id)
            return CreateResult(mailbox, response.status == 200, key)
        except exc.ReadBoxError as error:
            # Preserve server-declared pending/conflict/denial types. Transport,
            # invalid success and server-side failures cannot confirm the outcome.
            if isinstance(error, (exc.TransportError, exc.ProtocolError, exc.SecurityError)) or (error.status is not None and error.status >= 500):
                failure = exc.AmbiguousCreateError(status=error.status, code=error.code,
                    request_id=error.request_id, retry_after=error.retry_after, reset_at=error.reset_at)
            else:
                failure = error
            failure.recovery = recovery
        raise failure
