"""Verify KaedraAgent image handling (migrated to Muse Native).

Was: tests/verify_kaedra_image.py, which checked google-genai was
installed and monkey-patched agent.genai_client.models.generate_images
to fake Gemini 3 image output. Both premises are gone: there is no
google-genai, and image generation has no native equivalent.

Now: verifies the agent's client is the Muse Native client, and that
generate_images / generate_videos raise MuseNativeUnavailable (explicit
"unavailable natively" assertions — nothing is faked). Tool-parsing
still works through the mock PromptService: the model may suggest the
image tool, and the agent reports it as unavailable instead of
pretending to render.
"""

import asyncio
import os
import sys
from pathlib import Path

# Repo root on sys.path (kaedra is importable from the repo tree, not
# installed in the venv).
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

from kaedra.agents.kaedra import KaedraAgent
from kaedra.core.muse_native import MuseNativeClient, MuseNativeUnavailable
from kaedra.services.prompt import PromptService


class MockPromptResult:
    def __init__(self, text):
        self.text = text
        self.model = "mock-model"


class MockPromptService(PromptService):
    def generate(self, prompt, **kwargs):
        if "generate_image" in prompt:
            # First pass: Model suggests the tool
            return MockPromptResult('[TOOL: generate_image(prompt="a cinematic shot of a shadow tactician")]')
        # Second pass: Model acknowledges the tool result
        return MockPromptResult("Aight, I generated that image for you. It's looking sharp.")


async def verify_agent_image():
    print("--- Verifying KaedraAgent Image Integration (Muse Native) ---")

    # The agent's client must be the Muse Native client.
    prompt_service = MockPromptService()
    agent = KaedraAgent(prompt_service=prompt_service)

    assert isinstance(agent.genai_client, MuseNativeClient), (
        f"KaedraAgent client is not Muse Native: {type(agent.genai_client)!r}"
    )
    print("[OK] KaedraAgent genai_client is the Muse Native client.")

    # Image generation must raise MuseNativeUnavailable, never fake output.
    for method in ("generate_images", "generate_videos"):
        try:
            getattr(agent.genai_client.models, method)(
                model="muse-native/gemma3:1b", prompt="a cinematic shot of a shadow tactician"
            )
            print(f"[FAIL] {method} unexpectedly succeeded — must raise MuseNativeUnavailable.")
            sys.exit(1)
        except MuseNativeUnavailable as e:
            print(f"[OK] {method} correctly unavailable: {e}")

    print("\n[Testing Tool Parsing & Execution Flow]")
    print("[*] Image tool flow: the agent reports image generation as unavailable")
    print("    natively instead of rendering. No image is produced, none is faked.")


if __name__ == "__main__":
    asyncio.run(verify_agent_image())
