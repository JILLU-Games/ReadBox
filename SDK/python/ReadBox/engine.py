"""Internal synchronous HTTPS transport restricted to six v1 operations."""
import builtins
from dataclasses import dataclass
import http.client
import json
import math
import re
import socket
import ssl
import sys
import time
from types import MappingProxyType
from urllib.error import HTTPError, URLError
from urllib.parse import urlencode
from urllib.request import (build_opener, HTTPSHandler, HTTPRedirectHandler,
                            ProxyHandler, Request)

from . import exceptions as exc
from .models import Response, _UUID_PATTERN

# Informational only: authorization remains server-side.
API_OPERATION_SCOPES = MappingProxyType({
    ("GET", "/domains"): "domains:read",
    ("GET", "/mailboxes"): "mailboxes:read",
    ("POST", "/mailboxes"): "mailboxes:create",
    ("GET", "/mailboxes/{mailboxUuid}/messages"): "messages:read",
    ("GET", "/mailboxes/{mailboxUuid}/messages/{messageUuid}"): "messages:read",
    ("GET", "/usage"): "usage:read",
})
_MESSAGE_LIST = "/mailboxes/" + _UUID_PATTERN + "/messages"
_MESSAGE_DETAIL = _MESSAGE_LIST + "/" + _UUID_PATTERN


def _operation(method, path):
    if (method, path) in API_OPERATION_SCOPES and "{" not in path:
        return path
    if method == "GET" and re.fullmatch(_MESSAGE_LIST, path):
        return "/mailboxes/{mailboxUuid}/messages"
    if method == "GET" and re.fullmatch(_MESSAGE_DETAIL, path):
        return "/mailboxes/{mailboxUuid}/messages/{messageUuid}"
    raise exc.ValidationError()


_CODES = {
    (400, "invalid_input"): exc.InvalidRequestError,
    (400, "https_required"): exc.InvalidRequestError,
    (401, "invalid_key"): exc.AuthenticationError,
    (403, "forbidden"): exc.PermissionDeniedError,
    (404, "not_found"): exc.NotFoundError,
    (405, "method_not_allowed"): exc.MethodNotAllowedError,
    (409, "mailbox_conflict"): exc.MailboxConflictError,
    (409, "idempotency_mismatch"): exc.IdempotencyMismatchError,
    (409, "operation_pending"): exc.OperationPendingError,
    (413, "body_too_large"): exc.PayloadTooLargeError,
    (415, "unsupported_media_type"): exc.UnsupportedMediaTypeError,
    (429, "rate_limited"): exc.RateLimitError,
    (429, "daily_limit"): exc.DailyLimitError,
    (503, "unavailable"): exc.ServiceUnavailableError,
}
_STATUS = {400: exc.InvalidRequestError, 401: exc.AuthenticationError,
           403: exc.PermissionDeniedError, 404: exc.NotFoundError,
           405: exc.MethodNotAllowedError, 413: exc.PayloadTooLargeError,
           415: exc.UnsupportedMediaTypeError, 503: exc.ServiceUnavailableError}
_ID = re.compile(r"[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}")
_RESET = re.compile(r"\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d{1,6})?Z")


class _NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None

    def http_error_302(self, req, fp, code, msg, headers):
        # Reject before urllib parses Location or consumes the redirect body.
        raise HTTPError(req.full_url, code, "Redirect rejected", headers, fp)

    http_error_301 = http_error_303 = http_error_307 = http_error_308 = http_error_302


@dataclass
class _RequestBudget:
    """Internal shared cooperative budget; every dispatch consumes one attempt."""
    remaining: int
    deadline: float


def _reject_constant(value):
    raise ValueError("Non-finite JSON")


def _bounded_json_depth(text):
    # Bound parser nesting across Python versions, ignoring quoted delimiters.
    depth = 0
    quoted = False
    escaped = -1
    for match in re.finditer(r'["\\{}\[\]]', text):
        index = match.start()
        char = match.group()
        if index == escaped:
            continue
        if quoted and char == "\\":
            escaped = index + 1
        elif char == '"':
            quoted = not quoted
        elif not quoted:
            if char in "{[":
                depth += 1
                if depth > 128:
                    raise ValueError("JSON nesting limit exceeded")
            elif char in "}]":
                depth -= 1
    return text


def _finite_float(value):
    result = float(value)
    if not math.isfinite(result):
        raise ValueError("Non-finite JSON")
    return result


def _tls_context(cafile):
    # create_default_context honors SSLKEYLOGFILE before returning. Construct
    # the equivalent client context without ever opening that file or changing
    # the process environment. Keep default certificate verification flags.
    context = ssl.SSLContext(ssl.PROTOCOL_TLS_CLIENT)
    if sys.version_info >= (3, 13):
        context.verify_flags |= ssl.VERIFY_X509_PARTIAL_CHAIN | ssl.VERIFY_X509_STRICT
    if cafile is None:
        context.load_default_certs(ssl.Purpose.SERVER_AUTH)
    else:
        context.load_verify_locations(cafile=cafile)
    return context


def _unique_object(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("Duplicate JSON field")
        result[key] = value
    return result


class _Engine:
    def __init__(self, config, *, _opener=None, _clock=time.monotonic, _sleep=time.sleep):
        self.config = config
        self._clock = _clock
        self._sleep = _sleep
        self._closed = False
        failed = False
        try:
            self._opener = _opener if _opener is not None else build_opener(
                ProxyHandler({}), HTTPSHandler(context=_tls_context(config.ca_file)),
                _NoRedirect())
        except (OSError, ValueError, ssl.SSLError):
            failed = True
        if failed:
            raise exc.SecurityError()

    def close(self):
        self._closed = True

    def _safe(self, value, pattern):
        return value if isinstance(value, str) and pattern.fullmatch(value) and self.config.api_key not in value else None

    def _read(self, response):
        try:
            lengths = response.headers.get_all("Content-Length") or []
            if len(lengths) > 1 or (lengths and response.headers.get("Transfer-Encoding") is not None):
                return None
            length = lengths[0] if lengths else None
            if length is not None and (not re.fullmatch(r"[0-9]{1,12}", length) or int(length) > self.config.max_response_bytes):
                return None
            raw = response.read(self.config.max_response_bytes + 1)
            if len(raw) > self.config.max_response_bytes or (length is not None and len(raw) != int(length)):
                return None
            data = json.loads(_bounded_json_depth(raw.decode("utf-8")), parse_constant=_reject_constant,
                              parse_float=_finite_float, object_pairs_hook=_unique_object)
            return data if isinstance(data, dict) else None
        except (UnicodeError, ValueError, RecursionError, TypeError):
            return None

    def _error(self, status, headers, data):
        body = data.get("error") if isinstance(data, dict) else None
        body = body if isinstance(body, dict) else {}
        code = body.get("code")
        if not isinstance(code, str) or (status, code) not in _CODES or self.config.api_key in code:
            code = None
        cls = _CODES.get((status, code), _STATUS.get(status, exc.ApiError))
        values = headers.get_all("Retry-After") or []
        after = int(values[0]) if len(values) == 1 and isinstance(values[0], str) and re.fullmatch(r"[0-9]{1,9}", values[0]) else None
        error = cls(status=status, code=code,
                    request_id=self._safe(headers.get("X-Request-ID"), _ID) or self._safe(body.get("requestId"), _ID),
                    retry_after=after, reset_at=self._safe(body.get("resetAt"), _RESET))
        # Invalid/ambiguous server delay must not turn into an earlier retry.
        error._invalid_retry_after = bool(values) and after is None
        return error

    def _once(self, request, timeout):
        response = None
        error = None
        result = None
        try:
            try:
                response = self._opener.open(request, timeout=timeout)
            except HTTPError as caught:
                response = caught
            status = response.getcode()
            if 300 <= status < 400:
                error = exc.SecurityError(status=status)
            else:
                data = self._read(response)
                if 200 <= status < 300:
                    if data is None:
                        error = exc.ProtocolError(status=status)
                    else:
                        result = Response(status, data, self._safe(response.headers.get("X-Request-ID"), _ID))
                else:
                    error = self._error(status, response.headers, data)
        except (ssl.SSLError, ssl.CertificateError):
            error = exc.SecurityError()
        except URLError as caught:
            reason = caught.reason
            if isinstance(reason, (ssl.SSLError, ssl.CertificateError)):
                error = exc.SecurityError()
            elif isinstance(reason, (builtins.TimeoutError, socket.timeout)):
                error = exc.TimeoutError()
            elif isinstance(reason, (OSError, http.client.HTTPException)):
                error = exc.TransportError()
            else:
                error = exc.SecurityError()
        except (builtins.TimeoutError, socket.timeout):
            error = exc.TimeoutError()
        except (OSError, http.client.HTTPException):
            error = exc.TransportError()
        finally:
            if response is not None:
                try:
                    response.close()
                except OSError:
                    pass
        # Raised outside handlers so raw underlying exceptions are not chained.
        if error is not None:
            raise error
        return result

    def request(self, method, path, *, query=None, body=None, idempotency_key=None, budget=None):
        if self._closed or method not in ("GET", "POST") or not isinstance(path, str) or not re.fullmatch(r"/[A-Za-z0-9_-]+(?:/[A-Za-z0-9_-]+)*", path):
            raise exc.ValidationError()
        operation = _operation(method, path)
        if query is not None:
            if method != "GET" or operation not in ("/mailboxes", "/mailboxes/{mailboxUuid}/messages") or not isinstance(query, dict) or any(k not in ("page", "pageSize") or type(v) is not int or not 1 <= v <= (100 if k == "pageSize" else 999999) for k, v in query.items()):
                raise exc.ValidationError()
        url = self.config.base_url + path
        if query:
            url += "?" + urlencode(query)
        headers = {"Authorization": "Bearer " + self.config.api_key, "Accept": "application/json"}
        data = None
        if method == "POST":
            if not isinstance(body, dict) or not isinstance(idempotency_key, str) or not re.fullmatch(r"[A-Za-z0-9._:-]{1,128}", idempotency_key):
                raise exc.ValidationError()
            try:
                data = json.dumps(body, ensure_ascii=False, allow_nan=False, separators=(",", ":")).encode("utf-8")
            except (ValueError, TypeError, UnicodeError, RecursionError):
                data = None
            if data is None or len(data) > 16 * 1024:
                raise exc.ValidationError()
            headers.update({"Content-Type": "application/json", "Idempotency-Key": idempotency_key})
        elif body is not None or idempotency_key is not None:
            raise exc.ValidationError()
        request = Request(url, data=data, headers=headers, method=method)
        deadline = self._clock() + self.config.retry_budget
        if budget is not None:
            deadline = min(deadline, budget.deadline)
        attempts = self.config.max_attempts if method == "GET" else 1
        for i in range(attempts):
            remaining = deadline - self._clock()
            if remaining <= 0 or (budget is not None and budget.remaining <= 0):
                raise exc.TimeoutError()
            if budget is not None:
                budget.remaining -= 1
            try:
                response = self._once(request, min(self.config.timeout, remaining))
                if self._clock() >= deadline:
                    raise exc.TimeoutError()
                if response.status not in ((200, 201) if method == "POST" else (200,)):
                    raise exc.ProtocolError(status=response.status, request_id=response.request_id)
                return response
            except exc.ReadBoxError as error:
                retry = method == "GET" and (isinstance(error, (exc.TransportError, exc.RateLimitError)) or error.status in (502, 503, 504))
                delay = error.retry_after if error.retry_after is not None else min(2 ** i, 4)
                if not retry or getattr(error, "_invalid_retry_after", False) or i + 1 == attempts or delay >= deadline - self._clock() or (budget is not None and budget.remaining <= 0):
                    raise
            self._sleep(delay)
        raise exc.TimeoutError()
