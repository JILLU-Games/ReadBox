"""Read-only message list and detail (messages:read)."""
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
