"""Safe SDK errors; never include server messages, raw bodies or transport causes."""


class ReadBoxError(Exception):
    message = "ReadBox SDK request failed."

    def __init__(self, *, status=None, code=None, request_id=None, retry_after=None, reset_at=None):
        super().__init__(self.message)
        self.status = status
        self.code = code
        self.request_id = request_id
        self.retry_after = retry_after
        self.reset_at = reset_at


class ConfigurationError(ReadBoxError):
    message = "Invalid or missing ReadBox configuration."


class ValidationError(ReadBoxError):
    message = "Invalid SDK request arguments."


class ApiError(ReadBoxError):
    message = "ReadBox API rejected the request."


class InvalidRequestError(ApiError):
    message = "Invalid API request or insecure transport."


class AuthenticationError(ApiError):
    message = "A valid API key is required."


class PermissionDeniedError(ApiError):
    message = "API access is not permitted."


class NotFoundError(ApiError):
    message = "Resource not found or inaccessible."


class MethodNotAllowedError(ApiError):
    message = "API method not allowed."


class MailboxConflictError(ApiError):
    message = "Mailbox creation conflict."


class IdempotencyMismatchError(ApiError):
    message = "Idempotency key was used with different input."


class OperationPendingError(ApiError):
    message = "Previous creation requires reconciliation."


class PayloadTooLargeError(ApiError):
    message = "Request body exceeds the limit."


class UnsupportedMediaTypeError(ApiError):
    message = "JSON media type required."


class RateLimitError(ApiError):
    message = "Request rate limit reached."


class DailyLimitError(ApiError):
    message = "Daily mailbox creation limit reached."


class ServiceUnavailableError(ApiError):
    message = "Service temporarily unavailable."


class ProtocolError(ReadBoxError):
    message = "Invalid or oversized API response."


class TransportError(ReadBoxError):
    message = "API transport failed."


class TimeoutError(TransportError):
    message = "API request or retry budget expired."


class SecurityError(ReadBoxError):
    message = "Unsafe API transport rejected."


class PaginationLimitError(ReadBoxError):
    message = "Pagination budget exhausted."


class PollTimeoutError(TimeoutError):
    message = "Email polling budget exhausted."


class AmbiguousCreateError(ReadBoxError):
    message = "Creation outcome uncertain; reconcile using the original request."
