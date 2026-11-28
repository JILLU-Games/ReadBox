"""Read-only parity of actual repository routes, projections and OpenAPI."""
import json
from pathlib import Path
import re
import unittest

from ReadBox import API_OPERATION_SCOPES, Domain, Mailbox, CreatedMailbox, MessageSummary, MessageDetail, UsageSnapshot, Page
from ReadBox.engine import _CODES
from ReadBox.mailboxes import _RESERVED
from test_endpoints import MAILBOX, SUMMARY, page

ROOT=Path(__file__).resolve().parents[3]


def source(path):
    return (ROOT/path).read_text(encoding="utf-8")


class ContractTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.spec=json.loads(source("docs/dev/email-api/openapi.yaml"))

    def test_actual_routes_scopes_and_documented_operations(self):
        actual={}
        for path in (ROOT/"src/app/api/v1").rglob("route.ts"):
            route="/"+path.parent.relative_to(ROOT/"src/app/api/v1").as_posix()
            route=re.sub(r"\[([^\]]+)\]",r"{\1}",route)
            for method,scope in re.findall(r'export async function (GET|POST)\(.*?runApi\(request,\s*"([^"]+)"',path.read_text(encoding="utf-8"),re.S):
                actual[(method,route)]=scope
        documented={(method.upper(),path):op["x-required-scope"] for path,ops in self.spec["paths"].items()
                    for method,op in ops.items()}
        self.assertEqual(actual,dict(API_OPERATION_SCOPES))
        self.assertEqual(documented,actual)
        scopes=re.search(r"API_SCOPES\s*=\s*\[(.*?)\]",source("src/core/email-api/contracts.ts"),re.S)
        self.assertEqual(set(re.findall(r'"([^"]+)"',scopes.group(1))),set(actual.values()))
        self.assertEqual(len(actual),6)
        self.assertEqual(len(set(actual.values())),5)

    def test_openapi_models_and_success_examples(self):
        schemas=self.spec["components"]["schemas"]
        for model,name in ((Domain,"Domain"),(Mailbox,"Mailbox"),(CreatedMailbox,"CreatedMailbox"),
                           (MessageSummary,"MessageSummary"),(MessageDetail,"MessageDetail"),(UsageSnapshot,"Usage")):
            self.assertEqual({key for _,key,_ in model._wire},set(schemas[name]["required"]))
            for _,key,kind in model._wire:
                schema=schemas[name]["properties"][key]
                expected={"uuid":"string","str":"string","nullable":"string","bool":"boolean",
                          "addresses":"array","decimal":"string","int":"integer","positive":"integer"}[kind]
                self.assertEqual(schema["type"],expected,(name,key))
                self.assertEqual(schema.get("nullable",False),kind=="nullable")
        for name,model in (("MailboxPage",Mailbox),("MessagePage",MessageSummary)):
            fixture=MAILBOX if model is Mailbox else SUMMARY
            self.assertEqual(set(Page.from_dict(page(fixture),model).to_dict()),set(schemas[name]["required"]))
        for path,ops in self.spec["paths"].items():
            for method,op in ops.items():
                success={code for code in op["responses"] if code.startswith("2")}
                self.assertEqual(success,{"200","201"} if method=="post" else {"200"})
        self.assertEqual(schemas["MessageDetail"]["properties"]["sizeBytes"]["pattern"],"^[0-9]+$")

    def test_source_projections(self):
        service=source("src/core/email-api/service.ts")
        self.assertIn(".map(({uuid,name})=>({uuid,name}))",service)
        for fn,model in (("listApiMailboxes",Mailbox),("listApiMessages",MessageSummary)):
            section=service.split("export async function "+fn,1)[1].split("export async function",1)[0]
            match=re.search(r"items:result\.items\.map\(m=>\(\{([^}]+)\}\)\)",section)
            self.assertIsNotNone(match,fn)
            self.assertEqual(set(re.findall(r"(\w+):m\.\w+",match.group(1))),{key for _,key,_ in model._wire})
        message=source("src/core/messages/service.ts").split("export async function getReadOnlyMessageForApi",1)[1].split("export async function",1)[0]
        self.assertIn("(message.receivedAt ?? message.createdAt).toISOString()",message)
        self.assertIn("sizeBytes: message.sizeBytes.toString()",message)
        for _,key,_ in MessageDetail._wire:
            self.assertRegex(message,r"\b"+key+r"\s*:")
        usage=source("src/core/email-api/usage.ts").split("export async function getUsage",1)[1]
        for _,key,_ in UsageSnapshot._wire:
            self.assertRegex(usage,r"\b"+key+r"\b")

    def test_request_contract_and_error_mapping(self):
        contract=source("src/core/email-api/contracts.ts")
        validators=source("src/core/mailboxes/validators.ts")
        match=re.search(r"RESERVED_LOCAL_PARTS = new Set<string>\(\[(.*?)\]\)",validators,re.S)
        self.assertEqual(set(re.findall(r'"([^"]+)"',match.group(1))),set(_RESERVED))
        self.assertIn("MAX_JSON_BYTES = 16 * 1024",contract)
        self.assertIn("localPart: z.string().min(1).max(64)",contract)
        self.assertIn("^[A-Za-z0-9._:-]{1,128}$",contract)
        self.assertIn("Number(size) > 100",contract)
        route=source("src/app/api/v1/mailboxes/route.ts")
        self.assertIn("status:result.replay?200:201",route)
        self.assertIn('parseIdempotencyKey(request.headers.get("idempotency-key"))',route)
        self.assertIn('request.headers.get("authorization")',source("src/core/email-api/http.ts"))
        self.assertTrue(any(v.get("scheme")=="bearer" and v.get("type")=="http"
                            for v in self.spec["components"]["securitySchemes"].values()))
        for path in ("contracts.ts","http.ts","service.ts","usage.ts"):
            raw=source("src/core/email-api/"+path)
            for status,code in re.findall(r'new ApiError\((\d+),\s*"([^"]+)"',raw):
                self.assertIn((int(status),code),_CODES,(path,status,code))
