"""Version lines cannot drift silently.

kaedra/core/version.py is the only place runtime version numbers live.
This test fails if package code hardcodes them again, if pyproject
stops deriving its version, or if the README disagrees.
"""
import re
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(ROOT))
from kaedra.core.version import __version__, STORY_ENGINE_VERSION  # noqa: E402

# Component versions (prompt, doctrine, DIV protocol) are not engine
# versions and may keep their numbers where they live.
ALLOW = {("kaedra/story/components/prompts.py", "v8.5 DIV Protocol"),
         ("kaedra/story/components/prompts.py", "v8.1"),
         ("kaedra/story/doctrine.py", "v8.0"),
         ("kaedra/core/engine.py", "v8.1")}
PATTERN = re.compile(r"(?<![\d.])0\.0\.\d+(?![\d.])|(?<![\d.])7\.15(?![\d.])|\bv8\.\d+\b")

def test_runtime_code_hardcodes_no_version():
    bad = []
    for p in (ROOT / "kaedra").rglob("*.py"):
        rel = p.relative_to(ROOT).as_posix()
        if rel == "kaedra/core/version.py":
            continue
        for n, line in enumerate(p.read_text(errors="ignore").splitlines(), 1):
            for m in PATTERN.finditer(line):
                if any(rel == a and b in line for a, b in ALLOW):
                    continue
                bad.append(f"{rel}:{n}: {line.strip()}")
    assert not bad, "hardcoded versions, use kaedra.core.version:\n" + "\n".join(bad)

def test_pyproject_derives_version():
    s = (ROOT / "pyproject.toml").read_text()
    assert 'dynamic = ["version"]' in s
    assert 'version = {attr = "kaedra.core.version.__version__"}' in s
    assert not re.search(r'^version = "', s, re.M)

def test_readme_agrees():
    s = (ROOT / "README.md").read_text()
    assert f"StoryEngine **{STORY_ENGINE_VERSION}**" in s
    assert f"package/API **{__version__}**" in s

def test_api_and_engine_derive():
    assert "from kaedra.core.version import __version__" in (ROOT/"kaedra/api/main.py").read_text()
    assert "ENGINE_VERSION = STORY_ENGINE_VERSION" in (ROOT/"kaedra/story/engine.py").read_text()


def load_tests(loader, tests, pattern):
    """Make the plain test_* functions visible to unittest.

    Without this, `python3 -m unittest` collects zero tests from this
    file and reports NO TESTS RAN, which reads like a pass in a log.
    pytest still collects the functions directly.
    """
    import unittest
    suite = unittest.TestSuite(tests)
    for name, fn in sorted(globals().items()):
        if name.startswith("test_") and callable(fn):
            suite.addTest(unittest.FunctionTestCase(fn))
    return suite

if __name__ == "__main__":
    for name, fn in sorted(globals().items()):
        if name.startswith("test_"):
            fn(); print("PASS", name)
