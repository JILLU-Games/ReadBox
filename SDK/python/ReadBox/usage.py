"""Authoritative daily quota and request-rate snapshot (usage:read)."""
from .models import UsageSnapshot


class Usage:
    def __init__(self, engine):
        self._engine = engine

    def get(self) -> UsageSnapshot:
        return UsageSnapshot.from_dict(self._engine.request("GET", "/usage").data)
