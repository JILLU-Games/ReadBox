"""Offline helper acceptance using the existing synthetic transport fixtures."""
import json
import unittest
from datetime import datetime, timezone, timedelta
from unittest.mock import patch
from urllib.error import URLError

from ReadBox import ReadBoxClient, Config, extract_otp, extract_links
from ReadBox import exceptions as exc
from test_engine import FakeOpener, Clock, error_response, BASE, KEY
from test_endpoints import D, M, N, TS, DOMAIN, CREATED, MAILBOX, SUMMARY, DETAIL, USAGE, response

M2 = "44444444-4444-4444-8444-444444444444"
N2 = "55555555-5555-4555-8555-555555555555"
N3 = "66666666-6666-4666-8666-666666666666"
BOX2 = dict(MAILBOX, uuid=M2, emailAddress="other@example.test")
MAIL = dict(SUMMARY, senderAddress="notice@example.test", subject="Test message", receivedAt=TS)
MAIL2 = dict(MAIL, uuid=N2)


def page(items, number=1, size=25, count=None, pages=1):
    return response({"items":items, "page":number, "pageSize":size,
                     "totalCount":len(items) if count is None else count, "totalPages":pages})


class HelperTests(unittest.TestCase):
    def make(self, *outcomes, **opts):
        client = ReadBoxClient(Config(BASE, KEY, **opts))
        fake, clock = FakeOpener(*outcomes), Clock()
        client._engine._opener = fake
        client._engine._clock, client._engine._sleep = clock, clock.sleep
        self.addCleanup(client.close)
        return client, fake, clock

    def test_pagination_dedup_and_empty_intermediate(self):
        c, f, _ = self.make(page([MAILBOX], count=2, pages=3),
                            page([], 2, count=2, pages=3),
                            page([dict(MAILBOX, uuid=M.upper()), BOX2], 3, count=2, pages=3))
        self.assertEqual([x.uuid for x in c.mailboxes.list_all()], [M,M2])
        self.assertEqual(len(f.calls),3)
        self.assertTrue(f.calls[2][0].full_url.endswith("page=3&pageSize=25"))

    def test_pagination_clamp_shrink_duplicate_and_incomplete(self):
        for outcomes in (
            (page([MAILBOX],count=2,pages=2),page([MAILBOX],count=1)),
            (page([MAILBOX],count=2,pages=2),page([MAILBOX],2,count=2,pages=2)),
            (page([MAILBOX],count=3,pages=3),page([],2,count=2,pages=2)),
            (page([],count=1),),
            (page([MAILBOX],size=10),),
        ):
            c,f,_ = self.make(*outcomes)
            with self.assertRaises(exc.PaginationLimitError):
                c.mailboxes.list_all()
            self.assertEqual(len(f.calls),len(outcomes))

    def test_pagination_cap_and_validation(self):
        c,f,_ = self.make(page([MAILBOX],count=2,pages=2),max_pages=1)
        it = c.mailboxes.iter_all()
        self.assertEqual(next(it).uuid,M)
        with self.assertRaises(exc.PaginationLimitError):
            next(it)
        self.assertEqual(len(f.calls),1)
        for value in (True,0,2,1.0):
            with self.assertRaises(exc.ValidationError):
                c.mailboxes.list_all(max_pages=value)
        self.assertEqual(len(f.calls),1)

    def test_domain_helpers(self):
        c,f,_ = self.make(*[response({"items":[DOMAIN]}) for _ in range(5)])
        self.assertEqual(c.domains.get(D.upper()).uuid,D)
        self.assertEqual(c.domains.find(" EXAMPLE.TEST ").name,"example.test")
        self.assertTrue(c.domains.exists("example.test"))
        self.assertFalse(c.domains.exists("missing.test"))
        self.assertEqual(c.domains.names(),["example.test"])
        with self.assertRaises(exc.ValidationError):
            c.domains.find(" ")
        self.assertEqual(len(f.calls),5)

    def test_mailbox_lookup_and_count(self):
        c,f,_ = self.make(page([MAILBOX]),page([BOX2]),page([],count=0),page([MAILBOX],count=93,pages=4))
        self.assertEqual(c.mailboxes.get(M.upper()).uuid,M)
        self.assertEqual(c.mailboxes.find(" OTHER@EXAMPLE.TEST ").uuid,M2)
        self.assertFalse(c.mailboxes.exists("notfound@example.test"))
        self.assertEqual(c.mailboxes.count(),93)
        self.assertEqual(len(f.calls),4)

    def test_message_iteration_filters_latest(self):
        other = dict(MAIL2,senderAddress="other@example.test",subject="Unrelated")
        c,f,_ = self.make(page([MAIL,other]),page([MAIL,other]),page([MAIL,other]),page([MAIL]),page([]))
        self.assertEqual([x.uuid for x in c.messages.list_all(M)],[N,N2])
        self.assertEqual([x.uuid for x in c.messages.find_by_sender(M," NOTICE@example.test ")],[N])
        self.assertEqual([x.uuid for x in c.messages.find_by_subject(M,"TEST")],[N])
        self.assertEqual(c.messages.latest(M).uuid,N)
        self.assertIsNone(c.messages.latest(M))
        self.assertEqual(len(f.calls),5)

    def test_formats_exact_no_render_or_network(self):
        detail = dict(DETAIL, extension={"x":[1]})
        c,f,_ = self.make(response(detail),response(detail),response(detail))
        with patch("socket.socket.connect",side_effect=AssertionError("network")), patch("builtins.print",side_effect=AssertionError("logging")):
            self.assertEqual(c.messages.get_html(M,N),DETAIL["sanitizedHtmlBody"])
            self.assertEqual(c.messages.get_text(M,N),"")
            self.assertEqual(c.messages.get_json(M,N),detail)
        self.assertEqual(len(f.calls),3)
        self.assertTrue(all(r.full_url.endswith("/"+N) for r,_ in f.calls))

    def test_poll_excludes_old_and_filters(self):
        old = dict(MAIL,uuid=N)
        stale = dict(MAIL,uuid=N3,receivedAt="2025-12-31T23:59:59Z")
        wrong = dict(MAIL,uuid=M2,senderAddress="other@example.test")
        new = dict(MAIL2,receivedAt="2026-01-01T13:00:00+01:00")
        c,f,clock = self.make(page([old,stale,wrong]),page([old,stale,wrong,new]))
        got=c.messages.wait_for_email(M,exclude_uuids=[N.upper()],sender="NOTICE@example.test",
                  subject_contains="TEST",since=datetime(2026,1,1,12,tzinfo=timezone.utc))
        self.assertEqual(got.uuid,N2)
        self.assertEqual(clock.sleeps,[2])
        self.assertEqual(len(f.calls),2)

    def test_poll_null_and_malformed_timestamp(self):
        c,f,_ = self.make(page([SUMMARY]),page([dict(MAIL,receivedAt="invalid")]))
        with self.assertRaises(exc.ProtocolError):
            c.messages.wait_for_email(M,exclude_uuids=[],since=datetime(2026,1,1,tzinfo=timezone.utc))
        self.assertEqual(len(f.calls),2)

    def test_poll_request_budget_includes_retries(self):
        c,f,clock = self.make(URLError(OSError(KEY)),page([MAIL]),max_poll_requests=2)
        with self.assertRaises(exc.PollTimeoutError):
            c.messages.wait_for_email(M,exclude_uuids=[N])
        self.assertEqual(len(f.calls),2)
        self.assertEqual(clock.sleeps,[1])

    def test_poll_deadline_and_permanent_error(self):
        c,f,clock = self.make(page([]),poll_interval=2)
        with self.assertRaises(exc.PollTimeoutError):
            c.messages.wait_for_email(M,exclude_uuids=[],timeout=1)
        self.assertEqual(clock.sleeps,[])
        self.assertEqual(len(f.calls),1)
        c,f,_ = self.make(error_response(403,"forbidden"))
        with self.assertRaises(exc.PermissionDeniedError):
            c.messages.wait_for_email(M,exclude_uuids=[])
        self.assertEqual(len(f.calls),1)

    def test_poll_page_cap_and_late_result(self):
        c,f,_ = self.make(page([MAIL],count=2,pages=2),max_pages=1)
        with self.assertRaises(exc.PaginationLimitError):
            c.messages.wait_for_email(M,exclude_uuids=[N])
        self.assertEqual(len(f.calls),1)
        c,f,clock = self.make(page([MAIL]))
        original = f.open
        def late(request,timeout):
            clock.now += 2
            return original(request,timeout)
        f.open=late
        with self.assertRaises(exc.PollTimeoutError):
            c.messages.wait_for_email(M,exclude_uuids=[],timeout=1)
        self.assertEqual(len(f.calls),1)

    def test_poll_argument_validation_zero_dispatch(self):
        c,f,_ = self.make()
        for kw in ({"exclude_uuids":N},{"exclude_uuids":[None]},
                   {"exclude_uuids":{}},{"exclude_uuids":[],"timeout":True},
                   {"exclude_uuids":[],"timeout":float("nan")},
                   {"exclude_uuids":[],"since":datetime(2026,1,1)},
                   {"exclude_uuids":[],"sender":" "},
                   {"exclude_uuids":[],"subject_contains":""}):
            with self.assertRaises(exc.ValidationError):
                c.messages.wait_for_email(M,**kw)
        self.assertEqual(f.calls,[])

    def test_otp_unique_ambiguous_and_validation(self):
        self.assertEqual(extract_otp("Code 012345, again 012345"),"012345")
        self.assertIsNone(extract_otp("123456 and 654321"))
        self.assertIsNone(extract_otp("1234567 and １２３４５６"))
        self.assertIsNone(extract_otp("no code"))
        self.assertEqual(extract_otp("Code 0123",digits=4),"0123")
        for digits in (True,3,11,6.0):
            with self.assertRaises(exc.ValidationError):
                extract_otp("123456",digits=digits)

    def test_links_literal_dedup_and_unsafe(self):
        data = ('<a href="https://example.test/a?x=1&amp;y=2">link</a> '
                'https://example.test/a?x=1&amp;y=2 '
                '<a href="https://user:pass@example.test/">bad</a>'
                '<a href="javascript:alert(1)">bad</a>'
                '<a href="https://example.test:99999/">bad</a>'
                '<a href="https://example.test/&#10;x">bad</a>'
                '<a href="//example.test">bad</a> http://example.test/b.')
        with patch("socket.socket.connect",side_effect=AssertionError("network")):
            self.assertEqual(extract_links(data),["https://example.test/a?x=1&y=2","http://example.test/b"])
        self.assertEqual(extract_links("https://example.test/"+"x"*2050),[])
        self.assertEqual(extract_links(""),[])

    def test_usage_authoritative_and_distinct_rate(self):
        c,f,_ = self.make(*[response(USAGE) for _ in range(8)],
                          response(dict(USAGE,dailyCreateLimit=0,remaining=0)),
                          response(dict(USAGE,dailyCreateLimit=0,remaining=0)))
        self.assertEqual(c.usage.daily_limit(),100)
        self.assertEqual(c.usage.remaining(),95)
        self.assertEqual(c.usage.used(),3)
        self.assertEqual(c.usage.reserved(),2)
        self.assertFalse(c.usage.is_exhausted())
        self.assertTrue(c.usage.can_create())
        self.assertEqual(c.usage.reset_at(),TS)
        self.assertEqual(c.usage.rate_limit(),60)
        self.assertTrue(c.usage.is_exhausted())
        self.assertFalse(c.usage.can_create())
        self.assertEqual(len(f.calls),10)

    def test_random_one_create_and_recovery(self):
        local="rb-"+"a"*16
        created=dict(CREATED,localPart=local,emailAddress=local+"@example.test")
        c,f,_ = self.make(response(created,201),error_response(409,"mailbox_conflict"),URLError(OSError(KEY)))
        with patch("ReadBox.mailboxes.secrets.token_hex",return_value="a"*16) as rng:
            result=c.mailboxes.create_random(D,prefix=" RB ",idempotency_key="random-1")
            self.assertEqual(result.mailbox.local_part,local)
            with self.assertRaises(exc.MailboxConflictError):
                c.mailboxes.create_random(D,idempotency_key="random-2")
            with self.assertRaises(exc.AmbiguousCreateError) as ctx:
                c.mailboxes.create_random(D,idempotency_key="random-3")
            self.assertEqual(ctx.exception.recovery.local_part,local)
            self.assertEqual(ctx.exception.recovery.idempotency_key,"random-3")
            self.assertEqual(rng.call_count,3)
            for prefix in ("a"*48,"admin","a..b"):
                with self.assertRaises(exc.ValidationError):
                    c.mailboxes.create_random(D,prefix=prefix)
        self.assertEqual(len(f.calls),3)
        self.assertTrue(all(r.get_method()=="POST" for r,_ in f.calls))

    def test_multiple_clients_independent(self):
        a,fa,_=self.make(response(USAGE))
        b,fb,_=self.make(response(dict(USAGE,remaining=0)))
        self.assertEqual(a.usage.remaining(),95)
        self.assertFalse(b.usage.can_create())
        self.assertEqual((len(fa.calls),len(fb.calls)),(1,1))
