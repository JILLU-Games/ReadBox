"""Authoritative daily quota and request-rate snapshot (usage:read)."""
from .models import UsageSnapshot


class Usage:
    def __init__(self, engine):
        self._engine = engine

    def get(self) -> UsageSnapshot:
        return UsageSnapshot.from_dict(self._engine.request("GET", "/usage").data)

    def daily_limit(self) -> int:
        return self.get().daily_create_limit

    def remaining(self) -> int:
        return self.get().remaining

    def used(self) -> int:
        """Successful creates, not including still-reserved operations."""
        return self.get().successful

    def reserved(self) -> int:
        return self.get().reserved

    def is_exhausted(self) -> bool:
        return self.get().remaining == 0

    def can_create(self) -> bool:
        """Quota only; not authorization, rate limit or mailbox-cap approval."""
        return self.get().remaining > 0

    def reset_at(self) -> str:
        return self.get().reset_at

    def rate_limit(self) -> int:
        return self.get().requests_per_minute
