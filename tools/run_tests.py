#!/usr/bin/env python3
"""Run every offline test suite in this repo, and refuse a quiet zero.

    python3 tools/run_tests.py [--strict-skips]

Dec 18, 2026 sweep found why this needs to exist. Three suites were written
as plain test_* functions, so unittest collected zero of their 23 tests and
printed NO TESTS RAN, which reads like a pass in a log. The pose-compiler
suite had unittest.main() halfway down the file, so running it as a script
ran 4 of 6, and the root .gitignore blanket-ignored test_*.py, so that suite
never reached the repo at all. Nothing was failing. Nothing was running.

So this runner treats a suite that collects zero tests as a failure, prints
skip counts instead of burying them, and names what it could not run.

What is not here, on purpose: the legacy scripts under tests/, scripts/ and
tools/test_*.py. Most are live probes against Notion, Chroma, LIFX, TTS or
a running backend, they run work at import time, and discovering them would
fire real calls. tests/test_lifx_mock.py needs rich and
tests/test_wispr_monitor.py currently fails on a real wake-word bug
("Hey Kaedra, what time" keeps the comma); both want their own pass rather
than a silent skip in this list.
"""
import argparse
import re
import shutil
import subprocess
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
PY_SUITES = [
    ("wording-compiler", ["-m", "unittest", "discover", "-s", "tools/wording-compiler/tests"]),
    ("color-compiler", ["-m", "unittest", "discover", "-s", "tools/color-compiler/tests"]),
    ("location-compiler", ["-m", "unittest", "discover", "-s", "tools/location-compiler/tests"]),
    ("pose-compiler", ["-m", "unittest", "discover", "-s", "tools/pose-native/compiler/tests"]),
    ("fashion-trends", ["-m", "unittest", "discover", "-s", "tools/fashion-trends/tests"]),
    ("broll-clean", ["-m", "unittest", "discover", "-s", "tools/broll-clean/tests"]),
    ("clock-tower python", ["-m", "unittest", "discover", "-s", "tools/nougen-clock-tower-loop/py"]),
    ("repo guards", ["-m", "unittest", "tests.test_fleet_cron_ack_guard", "tests.test_version_drift"]),
]
# Suites other lanes add under tools/<tool>/tests get picked up without an
# edit here, which is the whole point: a new suite cannot sit unrun.
KNOWN_DIRS = {args[args.index("-s") + 1] for _, args in PY_SUITES if "-s" in args}


def discovered_suites():
    extra = []
    for d in sorted(ROOT.glob("tools/*/tests")) + sorted(ROOT.glob("tools/*/*/tests")):
        rel = d.relative_to(ROOT).as_posix()
        if rel not in KNOWN_DIRS and any(d.glob("test_*.py")):
            extra.append((rel, ["-m", "unittest", "discover", "-s", rel]))
    return extra


def run_python(name, args, strict_skips):
    proc = subprocess.run([sys.executable, *args], cwd=ROOT,
                          capture_output=True, text=True)
    out = proc.stdout + proc.stderr
    ran = re.search(r"^Ran (\d+) tests?", out, re.M)
    skipped = re.search(r"skipped=(\d+)", out)
    count = int(ran.group(1)) if ran else 0
    skips = int(skipped.group(1)) if skipped else 0
    problems = []
    if count == 0:
        problems.append("collected ZERO tests")
    if proc.returncode != 0:
        problems.append(f"exit {proc.returncode}")
    if skips and strict_skips:
        problems.append(f"{skips} skipped")
    label = f"{count} tests" + (f", {skips} skipped" if skips else "")
    print(f"{'FAIL' if problems else 'PASS'} {name}: {label}"
          + (f" ({'; '.join(problems)})" if problems else ""))
    if problems:
        print("\n".join(out.splitlines()[-30:]))
    return count, skips, bool(problems)


def run_node():
    if not shutil.which("node"):
        print("NOT RUN clock-tower js: node is not installed here")
        return 0, 0, False
    proc = subprocess.run("node --test --no-warnings test/*.test.js", shell=True,
                          cwd=ROOT / "tools/nougen-clock-tower-loop",
                          capture_output=True, text=True)
    out = proc.stdout + proc.stderr
    tests = re.search(r"tests (\d+)", out)
    skips = re.search(r"skipped (\d+)", out)
    count = int(tests.group(1)) if tests else 0
    failed = proc.returncode != 0 or count == 0
    print(f"{'FAIL' if failed else 'PASS'} clock-tower js: {count} tests"
          + (" (collected ZERO tests)" if count == 0 else ""))
    if failed:
        print("\n".join(out.splitlines()[-30:]))
    return count, int(skips.group(1)) if skips else 0, failed


def run_rust():
    if not shutil.which("cargo"):
        print("NOT RUN pose-engine rust: cargo is not installed here "
              "(13 integration tests live in tools/pose-engine/tests)")
        return 0, 0, False
    proc = subprocess.run(["cargo", "test", "--quiet"], cwd=ROOT / "tools/pose-engine",
                          capture_output=True, text=True)
    out = proc.stdout + proc.stderr
    counts = [int(n) for n in re.findall(r"test result: \w+\. (\d+) passed", out)]
    count = sum(counts)
    failed = proc.returncode != 0 or count == 0
    print(f"{'FAIL' if failed else 'PASS'} pose-engine rust: {count} tests")
    if failed:
        print("\n".join(out.splitlines()[-30:]))
    return count, 0, failed


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--strict-skips", action="store_true",
                    help="a skipped test fails the run too")
    args = ap.parse_args(argv)
    total = skips = 0
    failures = 0
    for name, cmd in PY_SUITES + discovered_suites():
        count, skipped, failed = run_python(name, cmd, args.strict_skips)
        total += count; skips += skipped; failures += failed
    for runner in (run_node, run_rust):
        count, skipped, failed = runner()
        total += count; skips += skipped; failures += failed
    print(f"\n{total} tests run, {skips} skipped, {failures} suites failing")
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
