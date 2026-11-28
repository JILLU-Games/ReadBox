"""Public compatibility and isolation regression tests."""
import ast
import dataclasses
import importlib
from pathlib import Path
import pickle
import sys
import unittest
from typing import get_type_hints
from unittest.mock import patch

import ReadBox
from ReadBox import Config, ReadBoxClient
from test_engine import BASE, KEY, FakeOpener, FakeResponse
from test_endpoints import D, M, N, DETAIL, response


class RegressionTests(unittest.TestCase):
    def test_stdlib_only_imports_and_metadata(self):
        root=Path(ReadBox.__file__).resolve().parent
        for path in root.glob("*.py"):
            for node in ast.walk(ast.parse(path.read_text(encoding="utf-8"))):
                if isinstance(node,ast.Import):
                    names=[alias.name.split(".")[0] for alias in node.names]
                elif isinstance(node,ast.ImportFrom) and node.level==0:
                    names=[node.module.split(".")[0]]
                else:
                    continue
                self.assertTrue(set(names)<=sys.stdlib_module_names,(path.name,names))
        metadata=(root.parent/"pyproject.toml").read_text(encoding="utf-8")
        self.assertRegex(metadata,r'(?m)^dependencies\s*=\s*\[\s*\]\s*$')
        self.assertIn('requires-python = ">=3.10"',metadata)
        self.assertEqual(ReadBox.__version__,"0.1.0.dev0")

    def test_public_annotations_and_exports(self):
        self.assertEqual(len(ReadBox.__all__),len(set(ReadBox.__all__)))
        for name in ReadBox.__all__:
            self.assertTrue(hasattr(ReadBox,name),name)
        for cls,names in ((ReadBox.Domains,("list","names","find")),
                           (ReadBox.Mailboxes,("list","list_all","create","create_random")),
                           (ReadBox.Messages,("list","list_all","find_by_sender","find_by_subject","wait_for_email","get_json")),
                           (ReadBox.Usage,("get","remaining","can_create"))):
            for name in names:
                get_type_hints(getattr(cls,name))

    def test_config_sensitive_and_two_clients(self):
        a=ReadBoxClient(Config(BASE,KEY))
        b=ReadBoxClient(Config("https://other.example.test/api/v1","second-fixture"))
        try:
            a._engine._opener=FakeOpener(FakeResponse())
            b._engine._opener=FakeOpener(FakeResponse())
            self.assertEqual(a.domains.list(),[])
            self.assertEqual(b.domains.list(),[])
            for c,k in ((a,KEY),(b,"second-fixture")):
                req=c._engine._opener.calls[0][0]
                self.assertEqual(req.get_header("Authorization"),"Bearer "+k)
                self.assertTrue(req.full_url.startswith(c.config.base_url+"/"))
                self.assertNotIn(k,repr(c.config))
                self.assertNotIn(k,repr(dataclasses.asdict(c.config)))
                with self.assertRaises(TypeError):
                    pickle.dumps(c.config)
            a.close()
            self.assertFalse(b._engine._closed)
        finally:
            a.close()
            b.close()

    def test_message_copy_and_no_network(self):
        with patch("socket.socket.connect",side_effect=AssertionError("network")):
            c=ReadBoxClient(Config(BASE,KEY))
            c._engine._opener=FakeOpener(response(dict(DETAIL,extension={"items":[1]})))
            detail=c.messages.get(M,N)
            copy=detail.raw_dict()
            copy["extension"]["items"].append(2)
            self.assertEqual(detail.raw_dict()["extension"],{"items":[1]})
            self.assertNotIn(DETAIL["sanitizedHtmlBody"],repr(detail))
            c.close()
