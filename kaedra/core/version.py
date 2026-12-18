"""
KAEDRA version lines, single source of truth per line.

Two lines genuinely exist and must not be collapsed into one number:

1. Package / agent / API line, ``__version__``. History: 0.0.6 on
   2025-12-14 (625b011), 0.0.7 Memory Bank 2025-12-26, 0.0.8 A2A
   2025-12-29, then the API and skills module moved to 0.0.9 in
   January 2026 (33e52e3, b12308f) while pyproject.toml and this file
   stayed at 0.0.6. Newest in the line wins: 0.0.9. pyproject.toml
   reads this attribute dynamically, so the package cannot drift again.

2. StoryEngine line, ``STORY_ENGINE_VERSION``. History: 7.11/7.15
   world stamps, v7.8 hardening and v8.2 stability on 2026-01-01
   (885b331, eace911), then the modular orchestrator and its banner
   at v8.5. ENGINE_VERSION stayed at 7.15, so new worlds were being
   stamped with a version the engine had left behind. Newest wins: 8.5.

Component versions inside the StoryEngine (Storytime prompt v8.1,
Doctrine Kernel v8.0, DIV Protocol v8.5) version those components,
not the engine, and are deliberately left where they live. The
Flutter app in kaedra_mobile (1.0.0+1) is a third line with its own
pubspec.yaml. Historical docs and changelog entries keep the numbers
that were true when they were written.

tests/test_version_drift.py fails if runtime code hardcodes any of
these numbers again.
"""

__version__ = "0.0.9"
STORY_ENGINE_VERSION = "8.5"
__codename__ = "Shadow Tactician"
__author__ = "Who Visions LLC"
__location__ = "us-central1"
