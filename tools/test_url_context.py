"""RETIRED in the Muse Native migration.

Testing the Gemini URL-context tool (types.UrlContext) is gone: there is
no google-genai client and no URL-context tool any more. URL fetching
natively is a plain HTTP fetch / muse_tools concern, not a model tool.

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/test_url_context.py — the Gemini URL-context tool is retired.")
    print("           No native equivalent: URL fetching is a plain HTTP / muse_tools concern now.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
