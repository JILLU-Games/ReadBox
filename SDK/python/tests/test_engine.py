import io
import json
import ssl
import unittest
from email.message import Message
from unittest.mock import patch
from urllib.error import HTTPError, URLError
from urllib.request import HTTPSHandler, ProxyHandler, Request

from ReadBox import Config, exceptions as exc
from ReadBox.engine import _Engine, _NoRedirect, _RequestBudget
from ReadBox.models import Response

BASE = "https://readbox.example.test/api/v1"
KEY = "synthetic-fixture-secret"
RID = "11111111-1111-4111-8111-111111111111"


class FakeResponse(io.BytesIO):
    def __init__(self, status=200, body=b'{"items":[]}', headers=None):
        super().__init__(body)
        self.status = status
        self.headers = Message()
        for key, value in (headers or {}).items():
            self.headers[key] = value

    def getcode(self):
        return self.status


class FakeOpener:
    def __init__(self, *outcomes):
        self.outcomes = list(outcomes)
        self.calls = []

    def open(self, request, timeout):
        self.calls.append((request, timeout))
        outcome = self.outcomes.pop(0)
        if isinstance(outcome, Exception):
            raise outcome
        return outcome


class Clock:
    now = 0.0

    def __init__(self):
        self.sleeps = []

    def __call__(self):
        return self.now

    def sleep(self, delay):
        self.sleeps.append(delay)
        self.now += delay


def error_response(status, code, **headers):
    return FakeResponse(status, json.dumps({"error": {"code": code, "message": KEY, "requestId": RID,
                                  "resetAt": "2026-01-01T00:00:00.000Z"}}).encode(), headers)


class EngineTests(unittest.TestCase):
    def make(self, *outcomes, **options):
        fake = FakeOpener(*outcomes)
        clock = Clock()
        return _Engine(Config(BASE, KEY, **options), _opener=fake, _clock=clock, _sleep=clock.sleep), fake, clock

    def test_real_opener_policy_without_network(self):
        with patch.dict("os.environ", {"HTTPS_PROXY": "https://proxy.example.test:8443"}):
            engine = _Engine(Config(BASE, KEY))
        handlers = engine._opener.handlers
        self.assertTrue(any(isinstance(x, _NoRedirect) for x in handlers))
        self.assertFalse(any(isinstance(x, ProxyHandler) and x.proxies for x in handlers))
        context = next(x._context for x in handlers if isinstance(x, HTTPSHandler))
        self.assertTrue(context.check_hostname)
        self.assertEqual(context.verify_mode, ssl.CERT_REQUIRED)
        self.assertIsNone(_NoRedirect().redirect_request(Request(BASE), None, 302, "", {}, BASE + "/domains"))

    def test_headers_timeout_and_response_close(self):
        r = FakeResponse(headers={"X-Request-ID": RID})
        e, f, c = self.make(r)
        out = e.request("GET", "/mailboxes", query={"page": 1, "pageSize": 25})
        req, timeout = f.calls[0]
        self.assertEqual(req.full_url, BASE + "/mailboxes?page=1&pageSize=25")
        self.assertEqual(req.get_header("Authorization"), "Bearer " + KEY)
        self.assertEqual(timeout, 10)
        self.assertEqual(out, Response(200, {"items": []}, RID))
        self.assertEqual(out.data, {"items": []})
        self.assertTrue(r.closed)
        self.assertNotIn("private-body", repr(Response(200, {"body": "private-body"})))

    def test_unsafe_paths_and_query(self):
        e, f, _ = self.make()
        for path in ("https://evil.test", "//evil.test", "/../x", "/x%2fy", "/x?token=x", "/x#f", "/x\\y", "/x\n"):
            with self.subTest(path=path), self.assertRaises(exc.ValidationError):
                e.request("GET", path)
        for query in ({"key": KEY}, {"page": True}, {"pageSize": 101}):
            with self.assertRaises(exc.ValidationError):
                e.request("GET", "/domains", query=query)
        self.assertEqual(f.calls, [])

    def test_redirect_no_retry(self):
        for status in (301, 302, 303, 307, 308):
            r = FakeResponse(status, headers={"Location": BASE + "/elsewhere"})
            e, f, _ = self.make(r)
            with self.assertRaises(exc.SecurityError):
                e.request("GET", "/domains")
            self.assertEqual(len(f.calls), 1)
            self.assertTrue(r.closed)

    def test_http_error_object_and_redaction(self):
        h = Message()
        h["X-Request-ID"] = RID
        body = io.BytesIO(json.dumps({"error": {"code": "invalid_key", "message": KEY}}).encode())
        e, f, _ = self.make(HTTPError(BASE + "/domains", 401, KEY, h, body))
        with self.assertRaises(exc.AuthenticationError) as ctx:
            e.request("GET", "/domains")
        self.assertEqual(ctx.exception.request_id, RID)
        self.assertEqual(ctx.exception.code, "invalid_key")
        self.assertNotIn(KEY, repr(ctx.exception))
        self.assertIsNone(ctx.exception.__context__)
        self.assertTrue(body.closed)
        self.assertEqual(len(f.calls), 1)

    def test_known_errors(self):
        for status, code, cls in ((400, "invalid_input", exc.InvalidRequestError),
             (403, "forbidden", exc.PermissionDeniedError), (404, "not_found", exc.NotFoundError),
             (405, "method_not_allowed", exc.MethodNotAllowedError),
             (409, "mailbox_conflict", exc.MailboxConflictError),
             (409, "idempotency_mismatch", exc.IdempotencyMismatchError),
             (409, "operation_pending", exc.OperationPendingError),
             (413, "body_too_large", exc.PayloadTooLargeError),
             (415, "unsupported_media_type", exc.UnsupportedMediaTypeError),
             (429, "daily_limit", exc.DailyLimitError)):
            with self.subTest(status=status, code=code):
                e, f, _ = self.make(error_response(status, code))
                with self.assertRaises(cls) as ctx:
                    e.request("GET", "/domains")
                self.assertEqual(ctx.exception.status, status)
                self.assertEqual(len(f.calls), 1)
                self.assertNotIn(KEY, repr(ctx.exception))

    def test_unknown_metadata_is_discarded(self):
        r = FakeResponse(401, json.dumps({"error":{"code":KEY,"requestId":KEY,"resetAt":KEY}}).encode(), {"X-Request-ID":KEY})
        e, _, _ = self.make(r)
        with self.assertRaises(exc.AuthenticationError) as ctx:
            e.request("GET", "/domains")
        self.assertIsNone(ctx.exception.code)
        self.assertIsNone(ctx.exception.request_id)
        self.assertIsNone(ctx.exception.reset_at)

    def test_malformed_json(self):
        for raw in (b"not json", b"[]", b'{"x":NaN}', b'{"x":1,"x":2}', b"\xff"):
            r = FakeResponse(body=raw)
            e, f, _ = self.make(r)
            with self.assertRaises(exc.ProtocolError):
                e.request("GET", "/domains")
            self.assertEqual(len(f.calls), 1)
            self.assertTrue(r.closed)

    def test_response_size_bound(self):
        for r in (FakeResponse(body=b"x"*(1024*1024+1)),
                  FakeResponse(headers={"Content-Length": str(1024*1024+1)})):
            e, f, _ = self.make(r, max_response_bytes=1024*1024)
            with self.assertRaises(exc.ProtocolError):
                e.request("GET", "/domains")
            self.assertTrue(r.closed)

    def test_transient_get_and_shared_budget(self):
        e, f, clock = self.make(URLError(OSError(KEY)), error_response(429,"rate_limited", **{"Retry-After":"2"}), FakeResponse())
        budget = _RequestBudget(3, 10)
        self.assertEqual(e.request("GET", "/domains", budget=budget).status, 200)
        self.assertEqual(clock.sleeps, [1, 2])
        self.assertEqual(budget.remaining, 0)
        with self.assertRaises(exc.TimeoutError):
            e.request("GET", "/domains", budget=budget)
        self.assertEqual(len(f.calls), 3)

    def test_retry_budget_and_attempt_limit(self):
        e, f, clock = self.make(error_response(429,"rate_limited", **{"Retry-After":"60"}))
        with self.assertRaises(exc.RateLimitError):
            e.request("GET", "/domains")
        self.assertEqual(clock.sleeps, [])
        self.assertEqual(len(f.calls), 1)
        e, f, clock = self.make(*[error_response(503,"unavailable") for _ in range(3)])
        with self.assertRaises(exc.ServiceUnavailableError):
            e.request("GET", "/domains")
        self.assertEqual(len(f.calls), 3)
        self.assertEqual(clock.sleeps, [1, 2])

    def test_timeout_and_non_json_http(self):
        import builtins
        e, f, clock = self.make(builtins.TimeoutError(KEY), FakeResponse(), timeout=4, retry_budget=5)
        self.assertEqual(e.request("GET", "/domains").status, 200)
        self.assertEqual([v for _, v in f.calls], [4, 4])
        self.assertEqual(clock.sleeps, [1])
        e, f, _ = self.make(FakeResponse(403, b"<html>private</html>"))
        with self.assertRaises(exc.PermissionDeniedError):
            e.request("GET", "/domains")
        self.assertEqual(len(f.calls), 1)

    def test_tls_failure_no_retry(self):
        for error in (ssl.SSLError(KEY), URLError(ssl.SSLCertVerificationError(KEY))):
            e, f, _ = self.make(error)
            with self.assertRaises(exc.SecurityError) as ctx:
                e.request("GET", "/domains")
            self.assertNotIn(KEY, repr(ctx.exception))
            self.assertEqual(len(f.calls), 1)

    def test_post_never_retries(self):
        for outcome in (URLError(OSError(KEY)), error_response(503,"unavailable"), error_response(429,"rate_limited")):
            e, f, clock = self.make(outcome)
            with self.assertRaises(exc.ReadBoxError):
                e.request("POST", "/mailboxes", body={"localPart":"example"}, idempotency_key="fixture-1")
            self.assertEqual(len(f.calls), 1)
            self.assertEqual(clock.sleeps, [])
            req = f.calls[0][0]
            self.assertEqual(req.get_header("Idempotency-key"), "fixture-1")
            self.assertEqual(json.loads(req.data), {"localPart":"example"})

    def test_post_validation_zero_dispatch(self):
        e, f, _ = self.make()
        for body, key in (({}, "bad\r\n"), ({"x": "x"*17000}, "safe"), ({"x": float("nan")}, "safe")):
            with self.assertRaises(exc.ValidationError):
                e.request("POST", "/mailboxes", body=body, idempotency_key=key)
        self.assertEqual(f.calls, [])
