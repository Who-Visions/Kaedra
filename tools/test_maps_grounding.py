"""RETIRED in the Muse Native migration.

Testing Google Maps grounding (types.Tool(google_maps=...)) is gone:
there is no google-genai client and no Maps grounding tool any more.
Native grounding (web search) is provided by kaedra.core.muse_tools,
not by the model — there is no Maps widget equivalent on this box.

This stub exists so old runbooks fail loudly and clearly instead of
importing a removed Google SDK. It exits 0.
"""

import sys


def main() -> int:
    print("[retired] tools/test_maps_grounding.py — Google Maps grounding is retired.")
    print("           No native equivalent: native grounding lives in kaedra.core.muse_tools,")
    print("           and there is no Maps widget in the Muse Native client.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
