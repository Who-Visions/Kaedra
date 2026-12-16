"""Debug the Kaedra startup path (migrated to Muse Native).

Was: "Simulating Reasoning Engine Startup" with google.genai /
google.api_core imports. Now: verifies the Muse Native client imports,
instantiates KaedraAgent (lazy mode) with PromptService, and checks
picklability the same way the old script did.
"""

import sys
import os
import logging
from pathlib import Path

# Repo root on sys.path (kaedra is importable from the repo tree, not
# installed in the venv).
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

# Configure logging
logging.basicConfig(level=logging.DEBUG)
logger = logging.getLogger("startup_debug")

print("[*] Simulating Muse Native Startup...")

try:
    # 1. Add current dir to path (mimics local environment)
    sys.path.append(os.getcwd())
    print(f"[*] CWD: {os.getcwd()}")
    print(f"[*] Python Path: {sys.path}")

    # 2. Attempt strict imports of core dependencies
    print("[*] Importing core dependencies...")
    import kaedra.core.muse_native as muse_native
    import pydantic
    print(f"[+] Core dependencies loaded. Muse Native model: {muse_native.MODEL_NAME}")

    # 3. Attempt to import the Agent module
    print("[*] Importing kaedra.agents.kaedra...")
    from kaedra.agents.kaedra import KaedraAgent
    print("[+] Agent module imported.")

    # 4. Attempt Instantiation (Lazy)
    print("[*] Instantiating KaedraAgent (Lazy Mode)...")
    from kaedra.services.prompt import PromptService
    agent = KaedraAgent(prompt_service=PromptService())
    print("[+] Agent instantiated.")

    # 5. Check serialization safety
    print("[*] Checking picklability...")
    import pickle
    try:
        dumped = pickle.dumps(agent)
        print(f"[+] Pickle successful. Size: {len(dumped)} bytes")

        # 6. Unpickle (Simulation of Worker Startup)
        print("[*] Unpickling agent (Worker Simulation)...")
        restored_agent = pickle.loads(dumped)
        print("[+] Agent restored.")

    except Exception as e:
        print(f"[!] PICKLE ERROR: {e}")
        raise e

    print("[SUCCESS] Startup Simulation Passed.")
except ImportError as e:
    print(f"[!] IMPORT ERROR: {e}")
    sys.exit(1)
except Exception as e:
    print(f"[!] RUNTIME ERROR: {e}")
    import traceback
    traceback.print_exc()
    sys.exit(1)
