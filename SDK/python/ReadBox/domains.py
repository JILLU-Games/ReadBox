"""Approved-domain listing (domains:read)."""
from .models import Domain, _checked


class Domains:
    def __init__(self, engine):
        self._engine = engine

    def list(self) -> list[Domain]:
        return self._list()

    def _list(self, *, budget=None):
        response = self._engine.request("GET", "/domains", budget=budget)
        return [Domain.from_dict(item) for item in _checked(response.data, "items", "list")]
