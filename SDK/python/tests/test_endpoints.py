"""Synthetic contract tests for all six v1 operations; no real network."""
import json
import unittest
from unittest.mock import patch
from urllib.error import URLError

from ReadBox import (ReadBoxClient, Config, Domain, Mailbox, CreatedMailbox,
                     MessageSummary, MessageDetail, UsageSnapshot, API_OPERATION_SCOPES)
from ReadBox import exceptions as exc
from ReadBox.engine import _RequestBudget
from test_engine import FakeResponse, FakeOpener, Clock, error_response, BASE, KEY

D = "11111111-1111-4111-8111-111111111111"
M = "22222222-2222-4222-8222-222222222222"
N = "33333333-3333-4333-8333-333333333333"
TS = "2026-01-01T12:00:00.000Z"
MP = "/mailboxes/" + M + "/messages"
DOMAIN = {"uuid": D, "name": "example.test"}
CREATED = {"uuid": M, "emailAddress": "sample@example.test", "localPart": "sample"}
MAILBOX = dict(CREATED, domainUuid=D, domainName="example.test", status="active", createdAt=TS)
SUMMARY = {"uuid": N, "senderName": "", "senderAddress": "", "subject": "(No subject)",
           "preview": "", "receivedAt": None, "isRead": False, "hasAttachments": True}
DETAIL = {"uuid": N, "senderName": "", "senderAddress": "", "subject": "", "receivedAt": TS,
          "recipientAddresses": ["sample@example.test"], "ccAddresses": [], "textBody": "",
          "sanitizedHtmlBody": "<p>synthetic</p>", "sizeBytes": "9007199254740993",
          "isRead": False, "hasAttachments": True}
USAGE = {"dailyCreateLimit": 100, "reserved": 2, "successful": 3, "remaining": 95,
         "resetAt": TS, "approvedDomains": 1, "requestsPerMinute": 60}


def page(item, number=1, size=25, count=1, pages=1):
    return {"items": [item], "page": number, "pageSize": size, "totalCount": count, "totalPages": pages}


def response(data, status=200):
    return FakeResponse(status, json.dumps(data).encode())


class EndpointTests(unittest.TestCase):
    def make(self, *outcomes, **options):
        client = ReadBoxClient(Config(BASE, KEY, **options))
        fake, clock = FakeOpener(*outcomes), Clock()
        client._engine._opener = fake
        client._engine._clock, client._engine._sleep = clock, clock.sleep
        self.addCleanup(client.close)
        return client, fake, clock

    def test_all_six_operations_and_scopes(self):
        expected = {("GET", "/domains"): "domains:read",
                    ("GET", "/mailboxes"): "mailboxes:read",
                    ("POST", "/mailboxes"): "mailboxes:create",
                    ("GET", "/mailboxes/{mailboxUuid}/messages"): "messages:read",
                    ("GET", "/mailboxes/{mailboxUuid}/messages/{messageUuid}"): "messages:read",
                    ("GET", "/usage"): "usage:read"}
        self.assertEqual(dict(API_OPERATION_SCOPES), expected)
        self.assertEqual(len(set(API_OPERATION_SCOPES.values())), 5)
        c, f, _ = self.make(response({"items": [DOMAIN]}), response(page(MAILBOX)),
            response(CREATED, 201), response(page(SUMMARY)), response(DETAIL), response(USAGE))
        self.assertEqual(f.calls, [])
        self.assertEqual(c.domains.list()[0].to_dict(), DOMAIN)
        self.assertEqual(c.mailboxes.list().to_dict(), page(MAILBOX))
        result = c.mailboxes.create(D, "sample", idempotency_key="fixture-create")
        self.assertEqual(result.mailbox.to_dict(), CREATED)
        self.assertFalse(result.replayed)
        self.assertEqual(c.messages.list(M).to_dict(), page(SUMMARY))
        self.assertEqual(c.messages.get(M, N).to_dict(), DETAIL)
        self.assertEqual(c.usage.get().to_dict(), USAGE)
        self.assertEqual([(r.get_method(), r.full_url) for r, _ in f.calls], [
            ("GET", BASE+"/domains"), ("GET", BASE+"/mailboxes?page=1&pageSize=25"),
            ("POST", BASE+"/mailboxes"), ("GET", BASE+MP+"?page=1&pageSize=25"),
            ("GET", BASE+MP+"/"+N), ("GET", BASE+"/usage")])
        for req, _ in f.calls:
            self.assertEqual(req.get_header("Authorization"), "Bearer "+KEY)
            self.assertNotIn(KEY, req.full_url)
        self.assertEqual(json.loads(f.calls[2][0].data), {"domainUuid": D, "localPart": "sample"})
        self.assertEqual(f.calls[2][0].get_header("Idempotency-key"), "fixture-create")
        self.assertEqual(f.calls[2][0].get_header("Content-type"), "application/json")
        self.assertTrue(all(req.data is None for req, _ in f.calls if req.get_method()=="GET"))

    def test_pagination_defaults_clamp_and_shared_budget(self):
        c, f, _ = self.make(response(page(MAILBOX, size=10)), response(page(SUMMARY, size=100)), page_size=10)
        budget = _RequestBudget(2, 30)
        self.assertEqual(c.mailboxes._list(page=999999, budget=budget).page, 1)
        self.assertEqual(c.messages._list(M, page_size=100, budget=budget).page_size, 100)
        self.assertEqual(budget.remaining, 0)
        self.assertTrue(f.calls[0][0].full_url.endswith("page=999999&pageSize=10"))
        self.assertTrue(f.calls[1][0].full_url.endswith("page=1&pageSize=100"))
        with self.assertRaises(exc.TimeoutError):
            c.messages._list(M, budget=budget)
        self.assertEqual(len(f.calls), 2)

    def test_missing_wrong_types_and_extra_fields(self):
        for cls, payload in ((Domain, DOMAIN), (Mailbox, MAILBOX), (CreatedMailbox, CREATED),
                              (MessageSummary, SUMMARY), (MessageDetail, DETAIL), (UsageSnapshot, USAGE)):
            with self.subTest(model=cls.__name__):
                self.assertEqual(cls.from_dict(dict(payload, futureField="extension")).to_dict(), payload)
                for key in payload:
                    missing = dict(payload)
                    del missing[key]
                    with self.assertRaises(exc.ProtocolError):
                        cls.from_dict(missing)
                    with self.assertRaises(exc.ProtocolError):
                        cls.from_dict(dict(payload, **{key: {"bad": True}}))

    def test_message_nullable_empty_decimal_and_raw_copy(self):
        self.assertIsNone(MessageSummary.from_dict(SUMMARY).received_at)
        for patch_data in ({"receivedAt":None}, {"sizeBytes":1}, {"sizeBytes":"1.2"},
                           {"isRead":0}, {"recipientAddresses":["ok",1]}, {"textBody":None}):
            with self.assertRaises(exc.ProtocolError):
                MessageDetail.from_dict(dict(DETAIL, **patch_data))
        payload = dict(DETAIL, extension={"list":[1]})
        detail = MessageDetail.from_dict(payload)
        self.assertEqual(detail.size_bytes, "9007199254740993")
        self.assertEqual(detail.text_body, "")
        self.assertNotIn("synthetic", repr(detail))
        self.assertEqual(detail.to_dict(), DETAIL)
        payload["extension"]["list"].append(2)
        raw = detail.raw_dict()
        raw["extension"]["list"].append(3)
        self.assertEqual(detail.raw_dict()["extension"], {"list":[1]})

    def test_page_and_usage_type_constraints(self):
        for update in ({"page":True}, {"pageSize":101}, {"totalCount":-1}, {"totalPages":0},
                       {"items":{}}, {"page":2}):
            c, f, _ = self.make(response(dict(page(MAILBOX), **update)))
            with self.assertRaises(exc.ProtocolError):
                c.mailboxes.list()
            self.assertEqual(len(f.calls), 1)
        for update in ({"remaining":False}, {"reserved":-1}, {"requestsPerMinute":0}):
            with self.assertRaises(exc.ProtocolError):
                UsageSnapshot.from_dict(dict(USAGE, **update))
        self.assertEqual(UsageSnapshot.from_dict(dict(USAGE, dailyCreateLimit=0, remaining=0)).remaining, 0)

    def test_invalid_public_arguments_zero_dispatch(self):
        c, f, _ = self.make()
        for value in ("", "not-uuid", D.replace("-4111-", "-0111-"), D.replace("-8111-", "-7111-"),
                      D+"/messages", D+"?page=1", None, True):
            with self.subTest(value=value), self.assertRaises(exc.ValidationError):
                c.mailboxes.create(value, "sample")
            with self.assertRaises(exc.ValidationError):
                c.messages.list(value)
            with self.assertRaises(exc.ValidationError):
                c.messages.get(M, value)
        for local in ("", " "*2, "a"*65, "a"*64+" ", ".x", "x-", "a..b", "a b", "a/b",
                      "a\\b", "a@b", "ADMIN", "postmaster", "abuse", "é", None):
            with self.subTest(local=local), self.assertRaises(exc.ValidationError):
                c.mailboxes.create(D, local)
        for key in ("", "a"*129, "a b", "a\r\n", "é", True):
            with self.assertRaises(exc.ValidationError):
                c.mailboxes.create(D, "sample", idempotency_key=key)
        for args in ({"page":0},{"page":True},{"page":1000000},{"page":1.0},
                     {"page_size":0},{"page_size":101},{"page_size":False}):
            with self.assertRaises(exc.ValidationError):
                c.mailboxes.list(**args)
            with self.assertRaises(exc.ValidationError):
                c.messages.list(M, **args)
        self.assertEqual(f.calls, [])

    def test_all_reserved_names_rejected(self):
        c, f, _ = self.make()
        for name in ("root","admin","administrator","webmaster","hostmaster","mailer-daemon",
                     "noreply","no-reply","security","system","support-system","postmaster","abuse"):
            with self.assertRaises(exc.ValidationError):
                c.mailboxes.create(D, name)
        self.assertEqual(f.calls, [])

    def test_normalized_replay_and_generated_key(self):
        c, f, _ = self.make(response(CREATED,201),response(CREATED,200),response(CREATED,201))
        first = c.mailboxes.create(" "+D.upper()+" ", " Sample ", idempotency_key="key-1:._")
        replay = c.mailboxes.create(D, "sample", idempotency_key=first.idempotency_key)
        generated = c.mailboxes.create(D, "sample")
        self.assertFalse(first.replayed)
        self.assertTrue(replay.replayed)
        self.assertEqual(f.calls[0][0].data, f.calls[1][0].data)
        self.assertEqual(f.calls[0][0].get_header("Idempotency-key"), f.calls[1][0].get_header("Idempotency-key"))
        self.assertRegex(generated.idempotency_key, r"^[a-f0-9-]{36}$")
        self.assertEqual(f.calls[2][0].get_header("Idempotency-key"),generated.idempotency_key)
        self.assertNotIn("key-1:._",repr(first))

    def test_ambiguous_create_preserves_key_and_payload(self):
        for outcome in (URLError(OSError(KEY)), response({},201), response(CREATED,202),
                        response(dict(CREATED,localPart="other"),201), error_response(503,"unavailable")):
            c, f, clock = self.make(outcome, response(CREATED,200))
            with self.assertRaises(exc.AmbiguousCreateError) as ctx:
                c.mailboxes.create(D, " Sample ")
            recovery = ctx.exception.recovery
            self.assertEqual(recovery.to_dict(), {"domainUuid":D,"localPart":"sample"})
            self.assertEqual(recovery.idempotency_key, f.calls[0][0].get_header("Idempotency-key"))
            self.assertNotIn(recovery.idempotency_key,repr(recovery))
            self.assertNotIn(KEY,repr(ctx.exception))
            self.assertEqual(len(f.calls),1)
            self.assertEqual(clock.sleeps,[])
            result = c.mailboxes.create(recovery.domain_uuid,recovery.local_part,idempotency_key=recovery.idempotency_key)
            self.assertTrue(result.replayed)
            self.assertEqual(f.calls[0][0].data,f.calls[1][0].data)
            self.assertEqual(f.calls[0][0].get_header("Idempotency-key"),f.calls[1][0].get_header("Idempotency-key"))

    def test_conflicts_and_quota_preserve_typed_errors(self):
        for status,code,cls in ((409,"idempotency_mismatch",exc.IdempotencyMismatchError),
                                (409,"operation_pending",exc.OperationPendingError),
                                (409,"mailbox_conflict",exc.MailboxConflictError),
                                (429,"daily_limit",exc.DailyLimitError),
                                (429,"rate_limited",exc.RateLimitError),
                                (403,"forbidden",exc.PermissionDeniedError)):
            c,f,clock = self.make(error_response(status,code))
            with self.assertRaises(cls) as ctx:
                c.mailboxes.create(D,"sample",idempotency_key="recover-key")
            self.assertEqual(ctx.exception.recovery.idempotency_key,"recover-key")
            self.assertEqual(len(f.calls),1)
            self.assertEqual(clock.sleeps,[])

    def test_operation_allowlist_and_query_boundary(self):
        c,f,_ = self.make()
        for method,path,query in (("GET","/admin",None),("POST","/domains",None),
                                   ("GET","/usage",{"page":1}),("GET",MP+"/"+N,{"page":1}),
                                   ("GET","/mailboxes/bad/messages",None),("GET","/mailboxes/{mailboxUuid}/messages",None),
                                   ("DELETE","/mailboxes",None)):
            with self.assertRaises(exc.ValidationError):
                c._engine.request(method,path,query=query)
        self.assertEqual(f.calls,[])

    def test_exact_read_status_and_closed_client(self):
        c,f,_ = self.make(response({"items":[DOMAIN]},201))
        with self.assertRaises(exc.ProtocolError):
            c.domains.list()
        c.close()
        for call in (c.domains.list,c.mailboxes.list,c.usage.get,lambda:c.messages.get(M,N)):
            with self.assertRaises(exc.ValidationError):
                call()
        self.assertEqual(len(f.calls),1)
