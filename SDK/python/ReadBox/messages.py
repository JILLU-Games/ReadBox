"""Read-only message list and detail (messages:read)."""
from collections.abc import Collection
from datetime import datetime
from typing import Iterator
import math

from . import exceptions as exc
from .engine import _RequestBudget
from .helpers import _text, _utc, _received_utc
from .pagination import _iter_pages
from .models import MessageSummary, MessageDetail, Page, _uuid, _page_query


class Messages:
    def __init__(self, engine):
        self._engine = engine

    def list(self, mailbox_uuid: str, *, page: int = 1, page_size: int | None = None) -> Page[MessageSummary]:
        return self._list(mailbox_uuid, page=page, page_size=page_size)

    def _list(self, mailbox_uuid, *, page=1, page_size=None, budget=None):
        path = "/mailboxes/" + _uuid(mailbox_uuid) + "/messages"
        query = _page_query(self._engine.config, page, page_size)
        response = self._engine.request("GET", path, query=query, budget=budget)
        return Page.from_dict(response.data, MessageSummary)

    def get(self, mailbox_uuid: str, message_uuid: str) -> MessageDetail:
        path = "/mailboxes/" + _uuid(mailbox_uuid) + "/messages/" + _uuid(message_uuid)
        return MessageDetail.from_dict(self._engine.request("GET", path).data)

    def _iter(self, mailbox_uuid, *, max_pages=None, budget=None):
        identity = _uuid(mailbox_uuid)
        return _iter_pages(self._engine, lambda **kw: self._list(identity, **kw),
                           max_pages=max_pages, budget=budget)

    def iter_all(self, mailbox_uuid: str, *, max_pages: int | None = None) -> Iterator[MessageSummary]:
        return self._iter(mailbox_uuid, max_pages=max_pages)

    def list_all(self, mailbox_uuid: str, *, max_pages: int | None = None) -> "list[MessageSummary]":
        return list(self.iter_all(mailbox_uuid, max_pages=max_pages))

    def latest(self, mailbox_uuid: str) -> MessageSummary | None:
        page = self.list(mailbox_uuid)
        if page.items:
            return page.items[0]
        if page.total_count or page.total_pages > 1:
            raise exc.PaginationLimitError()
        return None

    def get_html(self, mailbox_uuid: str, message_uuid: str) -> str:
        """Return server HTML verbatim; still untrusted, do not render directly."""
        return self.get(mailbox_uuid, message_uuid).sanitized_html_body

    def get_text(self, mailbox_uuid: str, message_uuid: str) -> str:
        return self.get(mailbox_uuid, message_uuid).text_body

    def get_json(self, mailbox_uuid: str, message_uuid: str) -> dict[str, object]:
        return self.get(mailbox_uuid, message_uuid).raw_dict()

    def find_by_sender(self, mailbox_uuid: str, sender: str) -> "list[MessageSummary]":
        sender = _text(sender, normalize=True)
        return [item for item in self.iter_all(mailbox_uuid)
                if item.sender_address.strip().lower() == sender]

    def find_by_subject(self, mailbox_uuid: str, subject_contains: str) -> "list[MessageSummary]":
        subject_contains = _text(subject_contains).casefold()
        return [item for item in self.iter_all(mailbox_uuid)
                if subject_contains in item.subject.casefold()]

    def wait_for_email(self, mailbox_uuid: str, *, exclude_uuids: Collection[str],
                       sender: str | None = None, subject_contains: str | None = None,
                       since: datetime | None = None, timeout: float | None = None) -> MessageSummary:
        """Bounded cooperative poll; snapshot known UUIDs before external delivery.

        An incomplete exclusion set cannot guarantee that a match is new.
        Permanent and exhausted transient errors propagate; no hidden retry loop.
        """
        identity = _uuid(mailbox_uuid)
        if not isinstance(exclude_uuids, Collection) or isinstance(exclude_uuids, (str, bytes, dict)):
            raise exc.ValidationError()
        excluded = {_uuid(value) for value in exclude_uuids}
        sender = _text(sender, normalize=True) if sender is not None else None
        subject = _text(subject_contains).casefold() if subject_contains is not None else None
        since = _utc(since) if since is not None else None
        cfg = self._engine.config
        timeout = cfg.poll_timeout if timeout is None else timeout
        if type(timeout) not in (int, float) or not 0.1 <= timeout <= 900 or not math.isfinite(timeout):
            raise exc.ValidationError()
        budget = _RequestBudget(cfg.max_poll_requests, self._engine._clock() + timeout)
        for _ in range(cfg.max_poll_requests):
            if budget.remaining <= 0 or self._engine._clock() >= budget.deadline:
                raise exc.PollTimeoutError()
            try:
                for item in self._iter(identity, budget=budget):
                    if self._engine._clock() >= budget.deadline:
                        raise exc.PollTimeoutError()
                    if item.uuid.lower() in excluded:
                        continue
                    if sender is not None and item.sender_address.strip().lower() != sender:
                        continue
                    if subject is not None and subject not in item.subject.casefold():
                        continue
                    if since is not None and (item.received_at is None or _received_utc(item.received_at) < since):
                        continue
                    return item
            except (exc.TimeoutError, exc.PaginationLimitError):
                if budget.remaining <= 0 or self._engine._clock() >= budget.deadline:
                    raise exc.PollTimeoutError() from None
                raise
            remaining = budget.deadline - self._engine._clock()
            if budget.remaining <= 0 or remaining <= cfg.poll_interval:
                raise exc.PollTimeoutError()
            self._engine._sleep(cfg.poll_interval)
        raise exc.PollTimeoutError()
