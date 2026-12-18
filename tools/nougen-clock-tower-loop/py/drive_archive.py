"""Archive copy to Google Drive (Dave, Dec 3: storage is R2 plus Drive).

R2 stays the upload path. Phoebus/Blade pull each verified object, copy it to a Drive folder with a
resumable upload, check Drive's own sha256Checksum against the capture hash, and log an `archive` hop.
A file whose Drive hash doesn't match is trashed and logged as `fail`, never kept as the archive.

Env (names only): CT_LOG_URL, CT_LOG_TOKEN (machine token), CT_DRIVE_FOLDER_ID, and either
GOOGLE_DRIVE_ACCESS_TOKEN or GOOGLE_CLIENT_ID + GOOGLE_CLIENT_SECRET + GOOGLE_REFRESH_TOKEN.

usage: python3 drive_archive.py <session>            # archive every verified upload not yet archived
"""
from __future__ import annotations

import hashlib
import json
import os
import sys
import tempfile
import urllib.parse
import urllib.error
import urllib.request

sys.path.insert(0, os.path.dirname(__file__))
from shards_lite_log import UA, LogClient  # noqa: E402

CHUNK = 32 * 256 * 1024  # 8 MiB, a multiple of 256 KiB as Drive requires
UPLOAD = "https://www.googleapis.com/upload/drive/v3/files?uploadType=resumable&fields=id,sha256Checksum,size"
FILES = "https://www.googleapis.com/drive/v3/files"


class Drive:
    def __init__(self, opener=None, env=os.environ):
        self.open = opener or urllib.request.urlopen
        self.env = env
        self._token = env.get("GOOGLE_DRIVE_ACCESS_TOKEN")

    def token(self) -> str:
        if not self._token:
            body = urllib.parse.urlencode({
                "client_id": self.env["GOOGLE_CLIENT_ID"], "client_secret": self.env["GOOGLE_CLIENT_SECRET"],
                "refresh_token": self.env["GOOGLE_REFRESH_TOKEN"], "grant_type": "refresh_token"}).encode()
            req = urllib.request.Request("https://oauth2.googleapis.com/token", data=body, method="POST",
                                         headers={"content-type": "application/x-www-form-urlencoded", "user-agent": UA})
            with self.open(req, timeout=30) as r:
                self._token = json.loads(r.read())["access_token"]
        return self._token

    def _call(self, url, method="GET", data=None, headers=None):
        h = {"authorization": f"Bearer {self.token()}", "user-agent": UA, **(headers or {})}
        req = urllib.request.Request(url, data=data, method=method, headers=h)
        try:
            with self.open(req, timeout=120) as r:
                return r.status, dict(r.headers), r.read()
        except urllib.error.HTTPError as e:  # 308 Resume Incomplete arrives here
            return e.code, dict(e.headers), e.read()

    def find(self, folder_id: str, sha256: str):
        q = f"'{folder_id}' in parents and trashed=false and appProperties has {{ key='sha256' and value='{sha256}' }}"
        status, _, body = self._call(f"{FILES}?{urllib.parse.urlencode({'q': q, 'fields': 'files(id,sha256Checksum)'})}")
        files = json.loads(body).get("files", []) if status == 200 else []
        return files[0] if files else None

    def upload(self, path: str, name: str, folder_id: str, props: dict) -> dict:
        meta = json.dumps({"name": name, "parents": [folder_id], "appProperties": props}).encode()
        size = os.path.getsize(path)
        status, headers, body = self._call(UPLOAD, "POST", meta, {"content-type": "application/json; charset=UTF-8", "x-upload-content-length": str(size)})
        if status != 200:
            raise RuntimeError(f"drive session start {status}: {body[:200]!r}")
        session_url = headers.get("Location") or headers.get("location")
        offset = 0
        with open(path, "rb") as f:
            for _ in range(10_000):
                f.seek(offset)
                chunk = f.read(CHUNK)
                end = offset + len(chunk) - 1
                status, headers, body = self._call(session_url, "PUT", chunk, {"content-range": f"bytes {offset}-{end}/{size}"})
                if status in (200, 201):
                    return json.loads(body)
                if status != 308:
                    # Ask Drive where it stopped, then resume from there.
                    status, headers, body = self._call(session_url, "PUT", b"", {"content-range": f"bytes */{size}"})
                    if status in (200, 201):
                        return json.loads(body)
                rng = headers.get("Range") or headers.get("range")
                offset = int(rng.split("-")[1]) + 1 if rng else 0
        raise RuntimeError("drive upload did not finish")

    def trash(self, file_id: str) -> None:
        self._call(f"{FILES}/{file_id}", "PATCH", json.dumps({"trashed": True}).encode(), {"content-type": "application/json"})


def archive_session(log: LogClient, drive: Drive, session: str, folder_id: str) -> list[dict]:
    """Archive every verified upload in the session that has no archive entry yet. Returns new entries."""
    chain = log.chain(session)
    done = {e["object"]["key"] for e in chain if e["hop"] == "archive"}
    todo = [e for e in chain if e["hop"] == "upload" and e["object"]["key"] not in done]
    out = []
    for up in todo:
        obj = up["object"]
        name = f"{session}__{obj['key'].split('/')[-1]}"
        props = {"sha256": obj["sha256"], "session": session, "kind": obj["key"].split("/")[0]}
        found = drive.find(folder_id, obj["sha256"])
        if not found:
            pull = log._req("POST", "/v1/pull", {"session": session, "key": obj["key"]})
            with tempfile.NamedTemporaryFile(delete=False) as tmp:
                h = hashlib.sha256()
                with log.open(urllib.request.Request(pull["url"], headers={"user-agent": UA}), timeout=300) as r:
                    for block in iter(lambda: r.read(1 << 20), b""):
                        h.update(block)
                        tmp.write(block)
            try:
                if h.hexdigest() != obj["sha256"]:
                    log.append("fail", session, obj, {"stage": "archive", "reason": "sha256_mismatch", "expected": obj["sha256"], "got": h.hexdigest()})
                    continue
                found = drive.upload(tmp.name, name, folder_id, props)
            finally:
                os.unlink(tmp.name)
        if found.get("sha256Checksum") != obj["sha256"]:
            drive.trash(found["id"])
            log.append("fail", session, obj, {"stage": "archive", "reason": "drive_sha256_mismatch", "expected": obj["sha256"], "got": found.get("sha256Checksum") or "unknown"})
            continue
        out.append(log.append("archive", session, obj, {"drive_file_id": found["id"], "drive_sha256": found["sha256Checksum"], "folder_id": folder_id}))
    return out


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit(__doc__)
    entries = archive_session(LogClient(os.environ["CT_LOG_URL"]), Drive(), sys.argv[1], os.environ["CT_DRIVE_FOLDER_ID"])
    print(json.dumps({"archived": len(entries)}))
