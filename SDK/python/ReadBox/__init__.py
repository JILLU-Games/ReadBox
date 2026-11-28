"""ReadBox Python SDK foundation (API resource wrappers arrive in Phase 02)."""
from .client import ReadBoxClient
from .config import Config
from .exceptions import (
    ReadBoxError, ConfigurationError, ValidationError, ApiError, InvalidRequestError,
    AuthenticationError, PermissionDeniedError, NotFoundError, MethodNotAllowedError,
    MailboxConflictError, IdempotencyMismatchError, OperationPendingError,
    PayloadTooLargeError, UnsupportedMediaTypeError, RateLimitError, DailyLimitError,
    ServiceUnavailableError, ProtocolError, TransportError, TimeoutError, SecurityError,
    PaginationLimitError, PollTimeoutError, AmbiguousCreateError,
)

__version__ = "0.1.0.dev0"
__all__ = [
    "ReadBoxClient", "Config", "ReadBoxError", "ConfigurationError", "ValidationError",
    "ApiError", "InvalidRequestError", "AuthenticationError", "PermissionDeniedError",
    "NotFoundError", "MethodNotAllowedError", "MailboxConflictError",
    "IdempotencyMismatchError", "OperationPendingError", "PayloadTooLargeError",
    "UnsupportedMediaTypeError", "RateLimitError", "DailyLimitError",
    "ServiceUnavailableError", "ProtocolError", "TransportError", "TimeoutError",
    "SecurityError", "PaginationLimitError", "PollTimeoutError", "AmbiguousCreateError",
]
