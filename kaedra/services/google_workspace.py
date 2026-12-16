"""
Muse Workspace Service for Kaedra (replaces the Google Workspace service).

Handles Gmail and Calendar through the Muse connectors — the same
`hatch_gws_cli` the main agent uses. No googleapiclient, no OAuth token
file, no service account, no credentials in this repo. If a connector
is not connected, calls return [] / raise a clear error instead of
pretending to work.

YouTube Data API methods are gone: there is no Muse Native equivalent
(list_channel_videos now raises MuseNativeUnavailable).
"""

import json
import subprocess
from pathlib import Path
from typing import Optional, List, Dict
from datetime import datetime, timedelta

from kaedra.core.muse_native import MuseNativeUnavailable

GWS_CLI = "/opt/hatch/bin/hatch_gws_cli"


class MuseWorkspaceService:
    """Gmail + Calendar via the Muse Google Workspace connectors."""

    def __init__(self, token_path: Optional[Path] = None):
        # token_path accepted for call-site compatibility and ignored:
        # auth lives in the Muse connector, not in a token file.
        self.root = Path(__file__).parent.parent.parent
        self._token_path_str = str(token_path) if token_path else ""
        self._creds = None
        self._services = {}

    @property
    def creds(self):
        """No credentials are held by this service (connector-owned)."""
        return None

    def _run(self, *args: str) -> Dict:
        result = subprocess.run([GWS_CLI, *args], capture_output=True,
                                text=True, timeout=60)
        if result.returncode != 0:
            raise RuntimeError(
                f"Muse Workspace connector failed: {result.stderr.strip()[:300]}")
        try:
            return json.loads(result.stdout) if result.stdout.strip() else {}
        except json.JSONDecodeError:
            return {"raw": result.stdout}

    def __getstate__(self):
        state = self.__dict__.copy()
        state.pop("_creds", None)
        state.pop("_services", None)
        return state

    def __setstate__(self, state):
        self.__dict__.update(state)
        self._creds = None
        self._services = {}

    def list_emails(self, max_results: int = 5) -> list:
        """Fetch recent inbox mail via the Gmail connector."""
        try:
            data = self._run("gmail", "+triage", "--query", "in:inbox",
                             "--max", str(max_results), "--format", "json")
        except Exception as e:  # pylint: disable=broad-exception-caught
            print(f"[!] list_emails failed: {e}")
            return []
        emails = []
        for m in data.get("messages", []):
            emails.append({
                "id": m.get("id", ""),
                "subject": m.get("subject", "No Subject"),
                "from": m.get("from", "Unknown"),
                "date": m.get("date", "Unknown"),
                "snippet": m.get("snippet", ""),
            })
        return emails

    def list_events(self, days: int = 1) -> list:
        """Fetch calendar events for the next X days via the Calendar connector."""
        try:
            data = self._run("calendar", "+agenda", "--format", "json")
        except Exception as e:  # pylint: disable=broad-exception-caught
            print(f"[!] list_events failed: {e}")
            return []
        events = data.get("events", data if isinstance(data, list) else [])
        if not isinstance(events, list):
            return []
        now = datetime.now()
        end = now + timedelta(days=days)
        out = []
        for ev in events:
            start = ev.get("start", {})
            start_raw = start.get("dateTime") or start.get("date") or ""
            try:
                start_dt = datetime.fromisoformat(start_raw.replace("Z", "+00:00"))
            except (ValueError, TypeError):
                out.append(ev)
                continue
            if now - timedelta(days=1) <= start_dt <= end:
                out.append(ev)
        return out

    def list_tasks(self, max_results: int = 10) -> list:
        """Tasks have no Muse connector on this box."""
        print("[!] list_tasks: no Tasks connector — returning []")
        return []

    def list_channel_videos(self, channel_handle: str, max_results: int = 50) -> List[Dict]:
        """YouTube Data API is gone; no Muse Native equivalent."""
        raise MuseNativeUnavailable(
            "YouTube channel lookup is unavailable natively: the YouTube "
            "Data API is a Google API and has been removed."
        )


# Backwards-compatible alias for existing import sites.
GoogleWorkspaceService = MuseWorkspaceService
