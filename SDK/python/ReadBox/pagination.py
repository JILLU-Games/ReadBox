"""Bounded traversal of moving API pages, not a snapshot guarantee."""
from typing import Iterator, TypeVar

from .engine import _RequestBudget
from .exceptions import PaginationLimitError, ValidationError

T = TypeVar("T")


def _page_limit(config, max_pages):
    if max_pages is None:
        return config.max_pages
    if type(max_pages) is not int or not 1 <= max_pages <= config.max_pages:
        raise ValidationError()
    return max_pages


def _iter_pages(engine, fetch, *, max_pages=None, budget=None) -> Iterator[T]:
    """Deduplicate UUIDs and fail rather than report a known incomplete list.

    A consumer may see a prefix before an exception. Concurrent changes can
    still move records between pages; this is not a consistent snapshot.
    """
    limit = _page_limit(engine.config, max_pages)
    if budget is None:
        budget = _RequestBudget(limit * engine.config.max_attempts,
                                engine._clock() + limit * engine.config.retry_budget)
    seen = set()
    for number in range(1, limit + 1):
        if budget.remaining <= 0 or engine._clock() >= budget.deadline:
            raise PaginationLimitError()
        page = fetch(page=number, budget=budget)
        if engine._clock() >= budget.deadline or page.page != number or page.page_size != engine.config.page_size:
            raise PaginationLimitError()
        for item in page.items:
            if engine._clock() >= budget.deadline:
                raise PaginationLimitError()
            identity = item.uuid.lower()
            if identity not in seen:
                seen.add(identity)
                yield item
        if page.page >= page.total_pages:
            if len(seen) != page.total_count or engine._clock() >= budget.deadline:
                raise PaginationLimitError()
            return
    raise PaginationLimitError()
