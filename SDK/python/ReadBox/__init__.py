"""ReadBox Python SDK v1 API integration."""
from .client import ReadBoxClient
from .config import Config
from .domains import Domains
from .mailboxes import Mailboxes
from .messages import Messages
from .usage import Usage
from .models import (Domain, Mailbox, CreatedMailbox, MessageSummary, MessageDetail,
                     UsageSnapshot, Page, CreateResult, CreateRecovery)
from .engine import API_OPERATION_SCOPES
from .helpers import extract_otp, extract_links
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
    "Domains", "Mailboxes", "Messages", "Usage", "Domain", "Mailbox", "CreatedMailbox",
    "MessageSummary", "MessageDetail", "UsageSnapshot", "Page", "CreateResult",
    "CreateRecovery", "API_OPERATION_SCOPES", "extract_otp", "extract_links",
    "ReadBoxClient", "Config", "ReadBoxError", "ConfigurationError", "ValidationError",
    "ApiError", "InvalidRequestError", "AuthenticationError", "PermissionDeniedError",
    "NotFoundError", "MethodNotAllowedError", "MailboxConflictError",
    "IdempotencyMismatchError", "OperationPendingError", "PayloadTooLargeError",
    "UnsupportedMediaTypeError", "RateLimitError", "DailyLimitError",
    "ServiceUnavailableError", "ProtocolError", "TransportError", "TimeoutError",
    "SecurityError", "PaginationLimitError", "PollTimeoutError", "AmbiguousCreateError",
]
