import json
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(__file__))
import shards_lite_log as sl  # noqa: E402

FIX = os.path.join(os.path.dirname(__file__), "..", "test", "fixtures", "chain.json")


class TestLog(unittest.TestCase):
    def test_python_matches_js_hashes(self):
        with open(FIX, encoding="utf-8") as f:
            chain = json.load(f)
        self.assertEqual(sl.verify_chain(chain), [])
        for e in chain:
            self.assertEqual(sl.entry_hash(e), e["entry_hash"])

    def test_tamper_detected(self):
        with open(FIX, encoding="utf-8") as f:
            chain = json.load(f)
        chain[0]["data"]["source"] = "card-reader"
        self.assertTrue(sl.verify_chain(chain))

    def test_floats_refused(self):
        with self.assertRaises(ValueError):
            sl.canonical({"exposure": 0.3})

    def test_spool_when_offline(self):
        import tempfile
        import urllib.error

        def down(*a, **k):
            raise urllib.error.URLError("no signal")

        with tempfile.TemporaryDirectory() as d:
            spool = os.path.join(d, "spool.jsonl")
            c = sl.LogClient("https://photos.test", token="t", spool=spool, opener=down)
            obj = {"key": "draft/s/x.jpg", "sha256": "a" * 64}
            self.assertIsNone(c.append("edit", "s", obj, {"profile": "v1"}))
            self.assertEqual(c.flush(), 0)
            sent = []

            class R:
                headers = {"content-type": "application/json"}
                def __init__(self, req): sent.append(json.loads(req.data))
                def read(self): return b'{"entry":{}}'
                def __enter__(self): return self
                def __exit__(self, *a): return False

            c.open = lambda req, timeout: R(req)
            self.assertEqual(c.flush(), 1)
            self.assertEqual(sent[0]["hop"], "edit")
            self.assertEqual(open(spool).read(), "")


if __name__ == "__main__":
    unittest.main()
