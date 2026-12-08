"""RETIRED in the Muse Native migration.

Testing the Google APIs (Gmail / Calendar / Drive / Docs / Sheets /
Tasks / Contacts via googleapiclient + OAuth token) is gone: those Google
client libraries and the OAuth token flow are removed. Google Workspace
access now goes through the Muse connectors (see
kaedra/services/google_workspace.py, driven by `hatch_gws_cli`).

Native equivalent checks: tools/list_models.py (Muse Native health) and
tools/verify_deployment.py (local server health).

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/test_google_apis.py — Google API tests are retired in the Muse Native migration.")
    print("           Workspace access now goes through the Muse connectors (hatch_gws_cli);")
    print("           native health checks: tools/list_models.py and tools/verify_deployment.py.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
