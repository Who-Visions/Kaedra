"""write_manifest(): validation on capture for B-roll manifests.

Checked against the real archive on Dec 18, 2026, read only: 453 of the 454
filed B-roll manifests pass the tightened rules. The one failure is real, a
Dec 10 clip carrying `is_the_heart_of_work`, which no rule ever read.
"""
import copy
import json
import sys
import tempfile
import unittest
from pathlib import Path

HERE = Path(__file__).resolve().parents[1]
sys.path.insert(0, str(HERE))
import checker  # noqa: E402

PASS = json.loads((HERE / "examples/pass-manifest.json").read_text())
FAIL = json.loads((HERE / "examples/fail-manifest.json").read_text())


class WriteManifest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.path = Path(self.tmp.name) / f"{PASS['story_id']}_manifest.json"

    def tearDown(self):
        self.tmp.cleanup()

    def test_valid_manifest_writes_and_round_trips(self):
        report, summary = checker.write_manifest(self.path, copy.deepcopy(PASS))
        self.assertEqual(summary["errors"], 0)
        self.assertEqual(json.loads(self.path.read_text()), PASS)

    def test_failing_manifest_writes_nothing(self):
        with self.assertRaises(checker.ManifestError):
            checker.write_manifest(self.path, copy.deepcopy(FAIL))
        self.assertFalse(self.path.exists())

    def test_failed_rewrite_leaves_the_good_file_alone(self):
        checker.write_manifest(self.path, copy.deepcopy(PASS))
        broken = copy.deepcopy(PASS); broken["clips"][0]["watermark_removed"] = True
        with self.assertRaises(checker.ManifestError):
            checker.write_manifest(self.path, broken)
        self.assertEqual(json.loads(self.path.read_text()), PASS)

    def test_misspelled_field_is_an_error_with_the_real_name(self):
        data = copy.deepcopy(PASS)
        clip = data["clips"][0]
        clip["is_the_heart_of_work"] = clip.pop("is_heart_of_work")
        with self.assertRaises(checker.ManifestError) as caught:
            checker.write_manifest(self.path, data)
        self.assertIn("did you mean 'is_heart_of_work'", str(caught.exception))

    def test_duplicate_and_missing_clip_ids(self):
        data = copy.deepcopy(PASS)
        data["clips"][1]["id"] = data["clips"][0]["id"]
        with self.assertRaisesRegex(checker.ManifestError, "ids must be unique"):
            checker.write_manifest(self.path, data)
        data = copy.deepcopy(PASS); del data["clips"][0]["id"]
        with self.assertRaisesRegex(checker.ManifestError, "id must be non-empty"):
            checker.write_manifest(self.path, data)

    def test_story_id_must_match_the_filename(self):
        wrong = Path(self.tmp.name) / "2026-12-18_morning_kaedra_other_manifest.json"
        with self.assertRaisesRegex(checker.ManifestError, "does not match filename"):
            checker.write_manifest(wrong, copy.deepcopy(PASS))

    def test_types_that_used_to_slide_through(self):
        for mutate, needle in (
                (lambda d: d.update(story_id=20261218), "story_id must be non-empty text"),
                (lambda d: d["clips"][0].update(clip_seconds=True), "clip_seconds"),
                (lambda d: d.update(clips=[]), "non-empty 'clips'")):
            data = copy.deepcopy(PASS); mutate(data)
            with self.assertRaises(checker.ManifestError) as caught:
                checker.write_manifest(self.path, data)
            self.assertIn(needle, str(caught.exception))

    def test_clearance_hold_writes_but_strict_refuses_warnings(self):
        data = copy.deepcopy(PASS)
        data["clips"][0].update(is_heart_of_work=True, clearance_flag=True)
        report, _ = checker.write_manifest(self.path, data)
        self.assertTrue(report.holds)
        with self.assertRaises(checker.ManifestError):
            checker.write_manifest(self.path, copy.deepcopy(PASS), strict=True)

    def test_genuinely_new_field_warns_instead_of_blocking(self):
        data = copy.deepcopy(PASS); data["clips"][0]["loudness_lufs"] = -14.0
        report, _ = checker.write_manifest(self.path, data)
        self.assertTrue(any("loudness_lufs" in w for w in report.warnings))


if __name__ == "__main__":
    unittest.main()
