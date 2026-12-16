"""RETIRED in the Muse Native migration.

Google OAuth (google_auth_oauthlib / google.oauth2) is gone: Gmail and
Calendar auth now lives in the Muse connectors, not in a token file in
this repo. There is nothing to run here — use the connected Gmail /
Calendar connectors (see kaedra/services/google_workspace.py, which
drives them through `hatch_gws_cli`).

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/google_auth.py — Google OAuth is retired in the Muse Native migration.")
    print("           Gmail/Calendar auth now lives in the Muse connectors (hatch_gws_cli);")
    print("           see kaedra/services/google_workspace.py. No token file is used.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
