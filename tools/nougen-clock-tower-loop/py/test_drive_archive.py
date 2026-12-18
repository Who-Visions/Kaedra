import hashlib
import json
import os
import sys
import unittest

sys.path.insert(0, os.path.dirname(__file__))
import drive_archive as da  # noqa: E402
import shards_lite_log as sl  # noqa: E402

DATA = os.urandom(600 * 1024)
SHA = hashlib.sha256(DATA).hexdigest()


def chain_with(*bodies):
    out, prev = [], "genesis"
    for i, (hop, key, data) in enumerate(bodies, 1):
        e = {"v": 1, "chain": "session/s1", "seq": i, "prev": prev, "ts": "2026-12-06T22:00:00.000Z", "at": "unknown", "hop": hop,
             "session": "s1", "actor": {"kind": "device", "id": "a17"}, "object": {"key": key, "sha256": SHA, "bytes": len(DATA)}, "data": data}
        e["entry_hash"] = sl.entry_hash(e)
        prev = e["entry_hash"]
        out.append(e)
    return out


class Resp:
    def __init__(self, status=200, body=b"", headers=None):
        self.status, self._b, self.headers = status, body, headers or {}
    def read(self, n=-1):
        if n is None or n < 0:
            b, self._b = self._b, b""
            return b
        b, self._b = self._b[:n], self._b[n:]
        return b
    def __enter__(self): return self
    def __exit__(self, *a): return False


class FakeWorld:
    def __init__(self, chain, drive_sha=SHA):
        self.chain, self.drive_sha, self.logged, self.drive_bytes, self.trashed = chain, drive_sha, [], b"", []
    def __call__(self, req, timeout=None):
        url, m = req.full_url, req.get_method()
        if url.endswith("/v1/log/s1"):
            return Resp(body=json.dumps({"entries": self.chain}).encode(), headers={"content-type": "application/json"})
        if url.endswith("/v1/pull"):
            return Resp(body=json.dumps({"url": "https://r2.test/obj", "sha256": SHA}).encode(), headers={"content-type": "application/json"})
        if url == "https://r2.test/obj":
            return Resp(body=DATA)
        if url.endswith("/v1/log") and m == "POST":
            self.logged.append(json.loads(req.data))
            return Resp(body=b'{"entry":{"ok":1}}', headers={"content-type": "application/json"})
        if url.startswith(da.FILES) and m == "GET":
            return Resp(body=b'{"files":[]}')
        if url.startswith(da.FILES) and m == "PATCH":
            self.trashed.append(url.rsplit("/", 1)[1])
            return Resp(body=b"{}")
        if url.startswith("https://www.googleapis.com/upload/"):
            assert json.loads(req.data)["appProperties"]["sha256"] == SHA
            return Resp(headers={"Location": "https://drive.test/session"})
        if url == "https://drive.test/session":
            start = int(req.headers["Content-range"].split(" ")[1].split("-")[0])
            assert start == len(self.drive_bytes), "resumed at the right offset"
            self.drive_bytes += req.data
            if len(self.drive_bytes) < len(DATA):
                return Resp(308, headers={"Range": f"bytes=0-{len(self.drive_bytes) - 1}"})
            return Resp(200, json.dumps({"id": "drv1", "sha256Checksum": self.drive_sha, "size": str(len(DATA))}).encode())
        raise AssertionError(f"unexpected {m} {url}")


class TestDriveArchive(unittest.TestCase):
    def setUp(self):
        da.CHUNK = 256 * 1024

    def run_once(self, world):
        log = sl.LogClient("https://photos.test", token="m", opener=world)
        drive = da.Drive(opener=world, env={"GOOGLE_DRIVE_ACCESS_TOKEN": "t"})
        return da.archive_session(log, drive, "s1", "folder1")

    def test_copies_verifies_and_logs(self):
        w = FakeWorld(chain_with(("upload", "raw/s1/IMG_1.CR3", {"verified_sha256": SHA})))
        self.assertEqual(len(self.run_once(w)), 1)
        self.assertEqual(w.drive_bytes, DATA)
        self.assertEqual(w.logged[0]["hop"], "archive")
        self.assertEqual(w.logged[0]["data"]["drive_sha256"], SHA)

    def test_skips_already_archived(self):
        w = FakeWorld(chain_with(("upload", "raw/s1/IMG_1.CR3", {}), ("archive", "raw/s1/IMG_1.CR3", {})))
        self.assertEqual(self.run_once(w), [])
        self.assertEqual(w.drive_bytes, b"")

    def test_drive_hash_mismatch_is_trashed_and_logged(self):
        w = FakeWorld(chain_with(("upload", "raw/s1/IMG_1.CR3", {})), drive_sha="0" * 64)
        self.assertEqual(self.run_once(w), [])
        self.assertEqual(w.trashed, ["drv1"])
        self.assertEqual(w.logged[0]["hop"], "fail")
        self.assertEqual(w.logged[0]["data"]["reason"], "drive_sha256_mismatch")


if __name__ == "__main__":
    unittest.main()
