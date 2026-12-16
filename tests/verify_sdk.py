import sys
from pathlib import Path

# Repo root on sys.path: kaedra is importable from the repo tree, not
# installed in the venv, so scripts in tools//tests/ need this bootstrap.
sys.path.insert(0, str(Path(__file__).resolve().parent.parent))

"""Verify the Muse Native SDK types (migrated from the old Gemini SDK verification).

Was: tests/verify_sdk.py, which probed google.genai.types.Part for
thought_signature / function_call serialisation. The native types
(kaedra/core/muse_native.py) are a deliberate subset: Part(text=...),
Content, GenerateContentConfig, ThinkingConfig — no thought signatures,
no function-call wire format. This test verifies what the native SDK
actually provides, and that image/video generation honestly refuses.
"""

from kaedra.core.muse_native import (
    Client,
    MuseNativeUnavailable,
    get_muse_client,
    types,
)

Part = types.Part
Content = types.Content


def verify_serialization():
    print("--- VERIFYING MUSE NATIVE TYPE SERIALIZATION ---")

    print(f"Part dir: {[n for n in dir(Part) if not n.startswith('_')]}")

    # 1. Text Part construction (the shape the repo actually uses)
    try:
        p1 = Part(text="hello")
        print(f"Text Part -> Object: {p1}")
        assert p1.text == "hello"
        print("Text Part -> OK")
    except Exception as e:  # pylint: disable=broad-exception-caught
        print(f"Text Part Failed: {e}")

    # 2. Content wrapping a Part
    try:
        c1 = Content(parts=[Part(text="hello")], role="user")
        print(f"Content -> Object: {c1}")
        assert c1.parts[0].text == "hello"
        print("Content -> OK")
    except Exception as e:  # pylint: disable=broad-exception-caught
        print(f"Content Failed: {e}")

    # 3. GenerateContentConfig with thinking config
    try:
        cfg = types.GenerateContentConfig(
            temperature=0.7,
            thinking_config=types.ThinkingConfig(thinking_level="low"),
            system_instruction="test",
        )
        print(f"GenerateContentConfig -> Object: {cfg}")
        assert cfg.temperature == 0.7
        print("GenerateContentConfig -> OK")
    except Exception as e:  # pylint: disable=broad-exception-caught
        print(f"GenerateContentConfig Failed: {e}")

    # 4. thought_signature is NOT a native Part field — it must fail loudly,
    #    not silently round-trip (the old SDK test's whole point was the wire
    #    format; the native wire format has no such field).
    try:
        Part(text="hello", thought_signature="sig_123")
        print("thought_signature -> UNEXPECTEDLY ACCEPTED (native Part should reject it)")
    except TypeError as e:
        print(f"thought_signature -> correctly rejected: {e}")

    # 5. Image/video generation must raise MuseNativeUnavailable, never fake.
    client = get_muse_client()
    assert isinstance(client, Client)
    for method in ("generate_images", "generate_videos"):
        try:
            getattr(client.models, method)(model="muse-native/gemma3:1b", prompt="test")
            print(f"{method} -> UNEXPECTEDLY SUCCEEDED (must raise MuseNativeUnavailable)")
        except MuseNativeUnavailable as e:
            print(f"{method} -> correctly unavailable: {e}")


if __name__ == "__main__":
    verify_serialization()
