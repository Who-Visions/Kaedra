"""Shards-lite log client for Phoebus/Blade (and any Python lane). Schema: ../log-schema.md.

- canonical / entry_hash / verify_chain: byte-identical to src/log.js (tested on a shared fixture).
- LogClient: posts hops to the Worker, spools to a local JSONL when offline, flushes later.
- upload_file: resumable upload through the Worker's presigned URLs (drafts, previews).
Tokens come from env vars only (CT_LOG_TOKEN); nothing secret is written to disk.
"""
from __future__ import annotations

import hashlib
import json
import os
import urllib.error
import urllib.request

UNKNOWN = "unknown"
# Cloudflare answers 1010 to urllib's default UA (shard 33287@db7), so send our own.
UA = "nougen-clock-tower/1"


def _check(v):
    if isinstance(v, float):
        raise ValueError("log values must be integers or strings; write fractions as strings")
    if isinstance(v, dict):
        for x in v.values():
            _check(x)
    elif isinstance(v, list):
        for x in v:
            _check(x)


def canonical(v) -> str:
    _check(v)
    return json.dumps(v, sort_keys=True, separators=(",", ":"), ensure_ascii=False)


def entry_hash(entry: dict) -> str:
    body = {k: x for k, x in entry.items() if k != "entry_hash"}
    return hashlib.sha256(canonical(body).encode("utf-8")).hexdigest()


def verify_chain(entries: list[dict]) -> list[str]:
    """Return a list of problems; empty means the chain is intact."""
    problems, prev = [], "genesis"
    for i, e in enumerate(entries, 1):
        if e.get("seq") != i:
            problems.append(f"seq {e.get('seq')} at position {i}")
        if e.get("prev") != prev:
            problems.append(f"seq {e.get('seq')}: prev link broken")
        if entry_hash(e) != e.get("entry_hash"):
            problems.append(f"seq {e.get('seq')}: hash mismatch")
        prev = e.get("entry_hash")
    return problems


def sha256_file(path: str) -> str:
    h = hashlib.sha256()
    with open(path, "rb") as f:
        for chunk in iter(lambda: f.read(1 << 20), b""):
            h.update(chunk)
    return h.hexdigest()


class LogClient:
    def __init__(self, base_url: str, token: str | None = None, spool: str | None = None, opener=None):
        self.base = base_url.rstrip("/")
        self.token = token or os.environ.get("CT_LOG_TOKEN", "")
        self.spool = spool
        self.open = opener or urllib.request.urlopen

    def _req(self, method: str, path: str, body=None, url: str | None = None, data: bytes | None = None, headers=None):
        h = {"user-agent": UA, **(headers or {})}
        if url is None:
            url = self.base + path
            h["authorization"] = f"Bearer {self.token}"
        if body is not None:
            data = json.dumps(body).encode()
            h["content-type"] = "application/json"
        req = urllib.request.Request(url, data=data, method=method, headers=h)
        with self.open(req, timeout=60) as r:
            raw = r.read()
            return json.loads(raw) if raw and r.headers.get("content-type", "").startswith("application/json") else raw

    def append(self, hop: str, session: str, obj: dict, data: dict | None = None, at: str = UNKNOWN) -> dict | None:
        """Post one hop. On a network failure the hop is spooled (if a spool path is set) and None is returned."""
        body = {"hop": hop, "session": session, "at": at, "object": obj, "data": data or {}}
        canonical(body)
        try:
            return self._req("POST", "/v1/log", body)["entry"]
        except (urllib.error.URLError, TimeoutError):
            if not self.spool:
                raise
            with open(self.spool, "a", encoding="utf-8") as f:
                f.write(json.dumps(body, ensure_ascii=False) + "\n")
            return None

    def flush(self) -> int:
        """Re-post spooled hops in order; keeps whatever still fails. Returns how many went."""
        if not self.spool or not os.path.exists(self.spool):
            return 0
        with open(self.spool, encoding="utf-8") as f:
            pending = [json.loads(line) for line in f if line.strip()]
        sent = 0
        for body in pending:
            try:
                self._req("POST", "/v1/log", body)
                sent += 1
            except (urllib.error.URLError, TimeoutError):
                break
        rest = pending[sent:]
        with open(self.spool, "w", encoding="utf-8") as f:
            f.writelines(json.dumps(b, ensure_ascii=False) + "\n" for b in rest)
        return sent

    def chain(self, session: str) -> list[dict]:
        out = self._req("GET", f"/v1/log/{session}")
        problems = verify_chain(out["entries"])
        if problems:
            raise ValueError("chain broken: " + "; ".join(problems))
        return out["entries"]

    def upload_file(self, path: str, session: str, kind: str, filename: str | None = None) -> dict:
        """Resumable upload. Safe to call again after any failure: it resumes missing parts."""
        sha, size = sha256_file(path), os.path.getsize(path)
        init = self._req("POST", "/v1/uploads", {"session": session, "kind": kind, "filename": filename or os.path.basename(path), "sha256": sha, "bytes": size})
        if init.get("already"):
            return init
        uid = urllib.request.quote(init["upload_id"], safe="")
        with open(path, "rb") as f:
            if init["mode"] == "single":
                self._req("PUT", "", url=init["url"], data=f.read(), headers=init["headers"])
            else:
                todo = init["urls"]
                for _ in range(5):
                    for p in todo:
                        f.seek((p["part"] - 1) * init["part_size"])
                        try:
                            self._req("PUT", "", url=p["url"], data=f.read(init["part_size"]))
                        except (urllib.error.URLError, TimeoutError):
                            pass
                    todo = self._req("GET", f"/v1/uploads/{uid}").get("missing", [])
                    if not todo:
                        break
        return self._req("POST", f"/v1/uploads/{uid}/complete")["entry"]
