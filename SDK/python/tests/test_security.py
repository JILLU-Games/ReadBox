"""Synthetic transport security negatives; no network or real credentials."""
import builtins
import io
import json
import os
from pathlib import Path
import ssl
import tempfile
import unittest
from email.message import Message
from unittest.mock import patch, Mock
from urllib.error import HTTPError, URLError
from urllib.request import HTTPSHandler, Request

from ReadBox import Config, ReadBoxClient, exceptions as exc
from ReadBox.engine import _Engine, _NoRedirect
from test_engine import BASE, KEY, RID, Clock, FakeOpener, FakeResponse, error_response
from test_endpoints import D


class SecurityTests(unittest.TestCase):
    def make(self, *outcomes, **opts):
        clock = Clock()
        fake = FakeOpener(*outcomes)
        return _Engine(Config(BASE, KEY, **opts), _opener=fake, _clock=clock, _sleep=clock.sleep), fake, clock

    def test_bracketed_hostname_strict_independent_of_parser(self):
        from urllib.parse import SplitResult
        invalid = ("[bad]", "[abc.def]", "[127.0.0.1]", "[1:2:3]",
                   "[::gg]", "[:::1]", "[v1.fe]", "[::1]suffix",
                   "[::1]:0", "[::1]:65536", "[::1]:",
                   "[fe80::1%25eth0]")
        for authority in invalid:
            url = "https://" + authority + "/api/v1"
            with self.subTest(authority=authority):
                with self.assertRaises(exc.ConfigurationError):
                    Config(url, KEY)
                # Simulate permissive urlsplit without relying on OS/version.
                parsed = SplitResult("https", authority, "/api/v1", "", "")
                with patch("ReadBox.config.urlsplit", return_value=parsed):
                    with self.assertRaises(exc.ConfigurationError):
                        Config(url, KEY)

    def test_bracketed_ipv6_valid_and_dns_unchanged(self):
        for authority in ("[::1]", "[2001:db8::1]:8443",
                          "[2001:DB8:0:0:0:0:0:1]", "[::ffff:192.0.2.1]:443",
                          "readbox.example.test", "bad", "192.0.2.1:443"):
            url = "https://" + authority + "/api/v1"
            with self.subTest(authority=authority):
                self.assertEqual(Config(url + "/", KEY).base_url, url)

    def test_keylog_env_no_file_no_mutation(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "must-not-exist.log"
            with patch.dict(os.environ, {"SSLKEYLOGFILE":str(path)}):
                with patch("socket.socket.connect", side_effect=AssertionError("network")):
                    client = ReadBoxClient(Config(BASE, KEY))
                    context = next(h._context for h in client._engine._opener.handlers if isinstance(h, HTTPSHandler))
                self.assertIsNone(context.keylog_filename)
                self.assertEqual(context.verify_mode, ssl.CERT_REQUIRED)
                self.assertTrue(context.check_hostname)
                self.assertEqual(os.environ["SSLKEYLOGFILE"], str(path))
                self.assertFalse(path.exists())
                client.close()

    def test_custom_ca_failure_redacted(self):
        with tempfile.TemporaryDirectory() as directory:
            missing = str(Path(directory)/KEY)
            with self.assertRaises(exc.SecurityError) as ctx:
                _Engine(Config(BASE, KEY, ca_file=missing))
            self.assertNotIn(KEY, str(ctx.exception))
            self.assertIsNone(ctx.exception.__context__)

    def test_redirect_rejected_before_parse_or_read(self):
        for status in (301,302,303,307,308):
            for location in ("https://[bad", "//other.example.test/", "file:///etc/passwd", BASE+"/domains"):
                handler = _NoRedirect()
                handler.parent = Mock()
                headers = Message()
                headers["Location"] = location
                fp = io.BytesIO(b"untrusted")
                with patch.object(fp, "read", side_effect=AssertionError("read")):
                    with self.assertRaises(HTTPError) as ctx:
                        getattr(handler, "http_error_"+str(status))(Request(BASE), fp, status, KEY, headers)
                self.assertEqual(ctx.exception.code, status)
                handler.parent.open.assert_not_called()
                ctx.exception.close()
                self.assertTrue(fp.closed)

    def test_exponent_overflow_nested_and_finite_values(self):
        for raw in (b'{"x":1e999}', b'{"x":[{"y":-1e999}]}', b'{"x":Infinity}', b'{"x":-Infinity}'):
            r = FakeResponse(body=raw)
            engine,fake,_ = self.make(r)
            with self.assertRaises(exc.ProtocolError):
                engine.request("GET","/domains")
            self.assertEqual(len(fake.calls),1)
            self.assertTrue(r.closed)
        e,_,_ = self.make(FakeResponse(body=b'{"x":1e3,"y":-2.5}'))
        self.assertEqual(e.request("GET","/domains").data,{"x":1000.0,"y":-2.5})

    def test_response_framing_mismatch_duplicate_and_conflict(self):
        for length in ("1","999","-1","1,1"):
            r=FakeResponse(headers={"Content-Length":length})
            e,f,_=self.make(r)
            with self.assertRaises(exc.ProtocolError):
                e.request("GET","/domains")
            self.assertEqual(len(f.calls),1)
            self.assertTrue(r.closed)
        for second in ("Content-Length","Transfer-Encoding"):
            r=FakeResponse(headers={"Content-Length":"12"})
            r.headers[second]="12" if second=="Content-Length" else "chunked"
            e,_,_=self.make(r)
            with self.assertRaises(exc.ProtocolError):
                e.request("GET","/domains")
        raw=b'{"items":[]}'
        e,_,_=self.make(FakeResponse(body=raw,headers={"Content-Length":str(len(raw))}))
        self.assertEqual(e.request("GET","/domains").data,{"items":[]})

    def test_malformed_utf8_recursive_and_body_bound(self):
        for raw in (b'\xff',b'{"x":'+b'['*2000+b'0'+b']'*2000+b'}',b'{"x":1,"x":2}',b' '* (1024*1024+1)):
            r=FakeResponse(body=raw)
            e,f,_=self.make(r,max_response_bytes=1024*1024)
            with self.assertRaises(exc.ProtocolError):
                e.request("GET","/domains")
            self.assertTrue(r.closed)
            self.assertEqual(len(f.calls),1)

    def test_json_depth_ignores_quoted_delimiters(self):
        value = {"x": "[{" * 1000 + '\\"' + "}]" * 1000, "nested": [1, {"y": [2]}]}
        e,_,_=self.make(FakeResponse(body=json.dumps(value).encode()))
        self.assertEqual(e.request("GET","/domains").data,value)
        for depth in (127,128):
            raw=b'{"x":'+b'['*depth+b'0'+b']'*depth+b'}'
            e,_,_=self.make(FakeResponse(body=raw))
            if depth==127:
                self.assertEqual(e.request("GET","/domains").status,200)
            else:
                with self.assertRaises(exc.ProtocolError):
                    e.request("GET","/domains")

    def test_invalid_retry_after_does_not_retry_early(self):
        for value in ("9999999999","-1","1.5","invalid",""):
            e,f,c=self.make(error_response(429,"rate_limited",**{"Retry-After":value}))
            with self.assertRaises(exc.RateLimitError) as ctx:
                e.request("GET","/domains")
            self.assertIsNone(ctx.exception.retry_after)
            self.assertEqual(len(f.calls),1)
            self.assertEqual(c.sleeps,[])
        r=error_response(503,"unavailable",**{"Retry-After":"1"})
        r.headers["Retry-After"]="2"
        e,f,c=self.make(r)
        with self.assertRaises(exc.ServiceUnavailableError):
            e.request("GET","/domains")
        self.assertEqual((len(f.calls),c.sleeps),(1,[]))

    def test_http_error_and_network_failure_matrix(self):
        for status, code, kind in ((400,"https_required",exc.InvalidRequestError),
             (401,"invalid_key",exc.AuthenticationError),(403,"forbidden",exc.PermissionDeniedError),
             (404,"not_found",exc.NotFoundError),(405,"method_not_allowed",exc.MethodNotAllowedError),
             (409,"operation_pending",exc.OperationPendingError),(413,"body_too_large",exc.PayloadTooLargeError),
             (415,"unsupported_media_type",exc.UnsupportedMediaTypeError),(429,"daily_limit",exc.DailyLimitError),
             (429,"rate_limited",exc.RateLimitError),(500,"unknown",exc.ApiError),
             (502,"unknown",exc.ApiError),(503,"unavailable",exc.ServiceUnavailableError),(504,"unknown",exc.ApiError)):
            e,f,_=self.make(error_response(status,code),max_attempts=1)
            with self.assertRaises(kind) as ctx:
                e.request("GET","/domains")
            self.assertEqual(ctx.exception.status,status)
            self.assertNotIn(KEY,repr(ctx.exception))
            self.assertIsNone(ctx.exception.__context__)
            self.assertEqual(len(f.calls),1)
        for outcome, kind in ((builtins.TimeoutError(KEY),exc.TimeoutError),
                             (URLError(OSError(KEY)),exc.TransportError),
                             (URLError(ssl.SSLError(KEY)),exc.SecurityError)):
            e,f,_=self.make(outcome,max_attempts=1)
            with self.assertRaises(kind) as ctx:
                e.request("GET","/domains")
            self.assertNotIn(KEY,repr(ctx.exception))
            self.assertIsNone(ctx.exception.__context__)
            self.assertEqual(len(f.calls),1)

    def test_malicious_path_query_key_and_body_no_dispatch(self):
        e,f,_=self.make()
        for path in ("/domains\r\nX: a","/mailboxes/%2e%2e","//other.test","/usage?key=x","/domains/../usage"):
            with self.assertRaises(exc.ValidationError):
                e.request("GET",path)
        for key in ("x\r\nAuthorization: y","x\x00", "x"*129):
            with self.assertRaises(exc.ValidationError):
                e.request("POST","/mailboxes",body={},idempotency_key=key)
        for body in ({"x":float("inf")},{"x":"x"*17000}):
            with self.assertRaises(exc.ValidationError):
                e.request("POST","/mailboxes",body=body,idempotency_key="fixture")
        for key in ("x\r\nInjected: yes","x\x00","x\u007f"):
            with self.assertRaises(exc.ConfigurationError):
                Config(BASE,key)
        self.assertEqual(f.calls,[])

    def test_late_get_and_post_recovery(self):
        for method in ("GET","POST"):
            r=FakeResponse()
            e,f,c=self.make(r,retry_budget=1)
            original=f.open
            def late(request, timeout):
                c.now+=2
                return original(request,timeout)
            f.open=late
            with self.assertRaises(exc.TimeoutError):
                e.request(method,"/domains" if method=="GET" else "/mailboxes",
                          **({} if method=="GET" else {"body":{},"idempotency_key":"fixture"}))
            self.assertEqual((len(f.calls),c.sleeps),(1,[]))
            self.assertTrue(r.closed)
        client=ReadBoxClient(Config(BASE,KEY,retry_budget=1))
        c=Clock()
        f=FakeOpener(FakeResponse(201,b'{"uuid":"22222222-2222-4222-8222-222222222222","emailAddress":"sample@example.test","localPart":"sample"}'))
        original=f.open
        def late(request, timeout):
            c.now+=2
            return original(request,timeout)
        f.open=late
        client._engine._opener=f
        client._engine._clock,client._engine._sleep=c,c.sleep
        with self.assertRaises(exc.AmbiguousCreateError) as ctx:
            client.mailboxes.create(D,"sample",idempotency_key="durable-fixture")
        self.assertEqual(ctx.exception.recovery.idempotency_key,"durable-fixture")
        self.assertEqual(len(f.calls),1)
        client.close()
