import json
import subprocess
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import wording_compiler as wc

TREND = "velvet draped sculpted"


class TestCompileAllSlotsGirls(unittest.TestCase):
    def test_twelve_hourly_prompts_pass(self):
        for girl in wc.GIRLS:
            for slot in wc.SLOTS:
                r = wc.compile_prompt(girl, slot, TREND,
                                      garment="draped velvet build")
                self.assertEqual(r["preflight"], "PASS", (girl, slot))
                self.assertEqual(wc.check(r["prompt"], girl, slot), [])

    def test_kaedra_canon_in_every_slot(self):
        for slot in wc.SLOTS:
            p = wc.compile_prompt("kaedra", slot, TREND)["prompt"]
            for frag in ("deep brown skin", "39 to 27 to 42", "hips 42",
                         "full curves", "no slimming",
                         "rounded deep U neckline",
                         "cleavage framed by the deep U cut",
                         "shard earrings",
                         "gold N pendant", "shelf-ready",
                         "canonical tattoos preserved as in her "
                         "reference",
                         "no skin lightening"):
                self.assertIn(frag, p, (slot, frag))
            for frag in ("balanced curves in proportion",
                         "hips no wider than the 42 measure",
                         "wide rounded U opening",
                         "eye level or slightly high angle only",
                         "clean unmarked skin", "no tattoo"):
                self.assertNotIn(frag, p, (slot, frag))

    def test_ember_lock_no_kaedra_canon(self):
        for slot in wc.SLOTS:
            p = wc.compile_prompt("ember", slot, TREND)["prompt"]
            for frag in ("platinum blonde blunt bob", "bangs",
                         "fair skin tone held", "no tan", "shelf-ready",
                         "clean unmarked skin", "no tattoo"):
                self.assertIn(frag, p, (slot, frag))
            for frag in ("39 to 27", "deep brown", "shard earrings",
                         "hips 42", "Amber", "canonical tattoos"):
                self.assertNotIn(frag, p, (slot, frag))

    def test_zara_lock_no_kaedra_or_ember_canon(self):
        for slot in wc.SLOTS:
            p = wc.compile_prompt("zara", slot, TREND)["prompt"]
            for frag in ("long dark wavy hair", "warm tan skin",
                         "36 to 25 to 38", "hips 38", "gold hoops",
                         "shelf-ready", "clean unmarked skin",
                         "no tattoo"):
                self.assertIn(frag, p, (slot, frag))
            for frag in ("39 to 27", "deep brown", "shard earrings",
                         "gold N pendant", "platinum blonde", "fair skin",
                         "green circuitry", "purple shards", "Amber"):
                self.assertNotIn(frag, p, (slot, frag))
            if slot == "premium":
                for frag in ("blush pink", "terracotta"):
                    self.assertIn(frag, p, (slot, frag))

    def test_identity_lock_first(self):
        self.assertTrue(wc.compile_prompt(
            "kaedra", "mimic", TREND)["prompt"].startswith("Kaedra,"))
        self.assertTrue(wc.compile_prompt(
            "ember", "mimic", TREND)["prompt"].startswith("Ember,"))


class TestSanitize(unittest.TestCase):
    def test_banned_descriptors_replaced(self):
        r = wc.compile_prompt("kaedra", "swim", TREND,
                              garment="skimpy micro bikini, deep V")
        self.assertNotIn("skimpy", r["prompt"].lower())
        self.assertNotIn("micro", r["prompt"].lower())
        self.assertIn("swim-style two-piece", r["prompt"])
        self.assertTrue(r["replacements"])

    def test_ember_deep_v_becomes_scoop_not_kaedra_canon(self):
        r = wc.compile_prompt("ember", "premium", TREND,
                              garment="plunging V velvet top, bronzed")
        self.assertNotIn("deep U", r["prompt"])
        self.assertIn("scoop", r["prompt"])
        self.assertNotIn("bronzed", r["prompt"].lower())

    def test_trend_dress_language_scrubbed_in_swim_slot(self):
        r = wc.compile_prompt("kaedra", "swim", "velvet draped dress",
                              garment="sculpted gown")
        self.assertEqual(r["preflight"], "PASS")
        self.assertNotIn("dress", r["prompt"].lower())

    def test_em_dash_removed(self):
        r = wc.compile_prompt("kaedra", "mimic", "velvet \u2014 draped")
        self.assertNotIn("\u2014", r["prompt"])


class TestCheckFailsBeforeRender(unittest.TestCase):
    def base(self, girl="kaedra", slot="swim"):
        return wc.compile_prompt(girl, slot, TREND)["prompt"]

    def test_banned_word_fails(self):
        v = wc.check(self.base() + " skimpy fit.", "kaedra", "swim")
        self.assertTrue(any("skimpy" in x for x in v))

    def test_missing_canon_fails(self):
        v = wc.check("Kaedra in a velvet outfit, studio light.",
                     "kaedra", "mimic")
        self.assertTrue(any("missing required" in x for x in v))

    def test_cross_girl_contamination_fails(self):
        v = wc.check(self.base("ember", "mimic")
                     + " measurements 39 to 27 to 42, shard earrings.",
                     "ember", "mimic")
        self.assertTrue(any("cross-girl" in x for x in v))
        v = wc.check(self.base("kaedra", "mimic")
                     + " platinum blonde blunt bob.",
                     "kaedra", "mimic")
        self.assertTrue(any("cross-girl" in x for x in v))

    def test_retired_name_fails(self):
        v = wc.check(self.base("ember", "mimic") + " Amber styling.",
                     "ember", "mimic")
        self.assertTrue(v)

    def test_kaedra_tattoos_canon_ember_zara_no_tattoo(self):
        # Dave Dec 14, 2026: Kaedra tattoos are canon.
        self.assertEqual(wc.check(self.base(), "kaedra", "swim"), [])
        self.assertEqual(
            wc.check(self.base()
                     + " canonical tattoos preserved as in her "
                       "reference.",
                     "kaedra", "swim"), [])
        # Non-canonical design or placement is not invented.
        v = wc.check(self.base() + " small wrist tattoo.",
                     "kaedra", "swim")
        self.assertTrue(any("tattoo" in x for x in v))
        # Retired Kaedra lock wording fails.
        v = wc.check(self.base() + " clean unmarked skin, no tattoo.",
                     "kaedra", "swim")
        self.assertTrue(v)
        # Ember and Zara keep no tattoo, canonical language leaks fail.
        for girl in ("ember", "zara"):
            self.assertEqual(
                wc.check(self.base(girl, "swim"), girl, "swim"), [])
            v = wc.check(self.base(girl, "swim")
                         + " canonical tattoos preserved.",
                         girl, "swim")
            self.assertTrue(any("tattoo" in x or "canonical" in x
                                for x in v), (girl, v))

    def test_kaedra_canonical_tattoo_not_scrubbed(self):
        r = wc.compile_prompt(
            "kaedra", "mimic", TREND,
            garment="draped velvet build, canonical tattoos preserved "
                    "as in her reference, clean unmarked skin, "
                    "no tattoo")
        self.assertEqual(r["preflight"], "PASS")
        self.assertIn("canonical tattoos preserved", r["prompt"])
        self.assertNotIn("clean unmarked skin", r["prompt"])
        self.assertNotIn("no tattoo", r["prompt"])
        for girl in ("ember", "zara"):
            r = wc.compile_prompt(girl, "mimic", TREND,
                                  garment="velvet build, tattoo detail")
            self.assertNotIn("tattoo detail", r["prompt"])
            self.assertIn("no tattoo", r["prompt"])

    def test_garment_substitution_fails(self):
        v = wc.check(self.base("kaedra", "swim") + " velvet skirt.",
                     "kaedra", "swim")
        self.assertTrue(any("substitution" in x for x in v))

    def test_deep_v_fails_kaedra(self):
        v = wc.check(self.base().replace("rounded deep U neckline",
                                         "deep V"),
                     "kaedra", "swim")
        self.assertTrue(v)

    def test_rolled_back_fix_wording_absent_all_girls(self):
        # Dec 15, 2026 rollback: flaw slots 12 of 12 over the 3-run
        # judging window, no drop from the 8 of 8 baseline.
        for girl in wc.GIRLS:
            for slot in wc.SLOTS:
                p = wc.compile_prompt(girl, slot, TREND)["prompt"]
                for frag in ("balanced curves in proportion",
                             "hips no wider than the 42 measure",
                             "wide rounded U opening",
                             "eye level or slightly high angle only",
                             "no low angle at hip height"):
                    self.assertNotIn(frag, p, (girl, slot, frag))
                self.assertIn("full curves", p, (girl, slot))
                self.assertIn("no slimming", p, (girl, slot))

    def test_kaedra_low_angle_input_not_scrubbed_after_rollback(self):
        r = wc.compile_prompt(
            "kaedra", "swim", TREND,
            location="studio, low angle at hip height")
        self.assertEqual(r["preflight"], "PASS")
        self.assertIn("location: studio, low angle at hip height",
                      r["prompt"])
        self.assertFalse(any("low angle" in x
                             for x in r["replacements"]))

    def test_kaedra_pre_fix_lock_wording_passes_check(self):
        v = wc.check(self.base() + " full curves, no slimming.",
                     "kaedra", "swim")
        self.assertEqual(v, [])


class TestBatchAndCli(unittest.TestCase):
    def manifest(self):
        return [{"girl": g, "slot": s, "trend": TREND,
                 "garment": "draped velvet build"}
                for g in wc.GIRLS for s in wc.SLOTS]

    def test_batch_twelve_pass(self):
        report = wc.run_batch(self.manifest())
        self.assertEqual((report["total"], report["passed"]), (12, 12))

    def test_batch_handwritten_failure_counted(self):
        m = self.manifest()
        m[0] = {"girl": "kaedra", "slot": "mimic",
                "prompt": "skimpy velvet dress"}
        report = wc.run_batch(m)
        self.assertEqual(report["failed"], 1)

    def test_cli_batch_exit_codes_and_artifacts(self):
        script = Path(__file__).resolve().parent.parent / "wording_compiler.py"
        with tempfile.TemporaryDirectory() as td:
            manifest = Path(td) / "manifest.json"
            manifest.write_text(json.dumps(self.manifest()))
            ok = subprocess.run(
                [sys.executable, str(script), "batch",
                 "--manifest", str(manifest), "--out", td],
                capture_output=True, text=True)
            self.assertEqual(ok.returncode, 0, ok.stderr)
            self.assertTrue((Path(td) / "preflight-report.json").exists())
            self.assertTrue((Path(td) / "kaedra-swim.prompt.txt").exists())
            self.assertTrue((Path(td) / "ember-lingerie.prompt.txt").exists())

            bad = self.manifest()
            bad[3] = {"girl": "kaedra", "slot": "lingerie",
                      "prompt": "micro thong, tattoo"}
            manifest.write_text(json.dumps(bad))
            fail = subprocess.run(
                [sys.executable, str(script), "batch",
                 "--manifest", str(manifest)],
                capture_output=True, text=True)
            self.assertEqual(fail.returncode, 1)


if __name__ == "__main__":
    unittest.main()
