"""Foundation response metadata, not endpoint-specific models."""
from dataclasses import dataclass, field


@dataclass(frozen=True)
class Response:
    status: int
    data: dict = field(repr=False, compare=False)
    request_id: str | None = None
