"""Approved-domain listing (domains:read)."""
from .models import Domain, _checked, _uuid
from .helpers import _text


class Domains:
    def __init__(self, engine):
        self._engine = engine

    def list(self) -> "list[Domain]":
        return self._list()

    def _list(self, *, budget=None):
        response = self._engine.request("GET", "/domains", budget=budget)
        return [Domain.from_dict(item) for item in _checked(response.data, "items", "list")]

    def get(self, uuid: str) -> Domain | None:
        identity = _uuid(uuid)
        return next((item for item in self.list() if item.uuid.lower() == identity), None)

    def find(self, name: str) -> Domain | None:
        name = _text(name, normalize=True)
        return next((item for item in self.list() if item.name.strip().lower() == name), None)

    def exists(self, name: str) -> bool:
        return self.find(name) is not None

    def names(self) -> "list[str]":
        return [item.name for item in self.list()]
