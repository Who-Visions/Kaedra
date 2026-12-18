import sys
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import color_compiler as cc


class TestColorMath(unittest.TestCase):
    def test_hex_roundtrip(self):
        self.assertEqual(cc.rgb_to_hex(cc.hex_to_rgb("#7c3aed")), "#7c3aed")

    def test_wcag_black_white(self):
        self.assertAlmostEqual(cc.contrast_ratio("#000000", "#ffffff"), 21.0, places=1)
        self.assertEqual(cc.wcag_grade(21), "AAA")
        self.assertEqual(cc.wcag_grade(2.9), "fail")

    def test_delta_e_2000_sharma_pair1(self):
        # Sharma, Wu, Dalal supplementary test data, pair 1: expected 2.0425
        d = cc.delta_e_2000((50.0, 2.6772, -79.7751), (50.0, 0.0, -82.7485))
        self.assertAlmostEqual(d, 2.0425, places=3)

    def test_delta_e_identity(self):
        self.assertAlmostEqual(cc.delta_e_hex("#7c3aed", "#7c3aed"), 0.0, places=6)

    def test_oklch_roundtrip(self):
        for hx in ("#7c3aed", "#22c55e", "#d4af37", "#5a3428", "#f5f0e6"):
            L, C, H = cc.rgb_to_oklch(cc.hex_to_rgb(hx))
            self.assertLess(cc.delta_e_hex(hx, cc.oklch_to_hex(L, C, H)), 1.5, hx)

    def test_gamut_mapping_preserves_hue(self):
        hx = cc.oklch_to_hex(0.6, 0.35, 292)  # out of sRGB gamut chroma
        _, _, H = cc.rgb_to_oklch(cc.hex_to_rgb(hx))
        self.assertLess(abs(H - 292), 4)


class TestHarmonies(unittest.TestCase):
    def test_all_harmonies_generate(self):
        import random
        for name in cc.HARMONIES:
            sw = cc.harmony_swatches(random.Random(1), "#8a3324", name,
                                     [("dominant", 60), ("secondary", 30), ("accent", 10)], "t")
            self.assertEqual(len(sw), 3, name)
            for s in sw:
                self.assertRegex(s.hex, r"^#[0-9a-f]{6}$")

    def test_complementary_opposite_hue(self):
        import random
        sw = cc.harmony_swatches(random.Random(0), "#7c3aed", "complementary",
                                 [("dominant", 60), ("secondary", 30)], "t")
        diff = abs((sw[1].oklch[2] - sw[0].oklch[2] + 180) % 360 - 180)
        self.assertGreater(diff, 160)


class TestTrio(unittest.TestCase):
    def test_quattro_distinct_and_canon(self):
        r = cc.compile_trio("argyle knit", ["#5b3a29", "#e8dcc3", "#6e1423"],
                            "test seed 1", cooldown=0, log=False)
        doms = [next(s["hex"] for s in p["swatches"] if s["role"] == "dominant")
                for p in r["palettes"].values()]
        for i in range(4):
            for j in range(i + 1, 4):
                self.assertGreater(cc.delta_e_hex(doms[i], doms[j]), 12)
        harmonies = {p["harmony"] for p in r["palettes"].values()}
        self.assertEqual(len(harmonies), 4)
        self.assertIn("lingerie", r["palettes"])
        premium_sources = {s["source"] for s in r["palettes"]["premium"]["swatches"]}
        self.assertIn("canon:circuitry_green", premium_sources)
        self.assertIn("canon:gold", premium_sources)
        for p in r["palettes"].values():
            self.assertIn("skin_separation", p["checks"])
            self.assertIn("Colorway", p["prompt_color"])

    def test_runtime_diversity(self):
        sigs = set()
        for hour in range(12):
            r = cc.compile_trio("cape dress", ["#1f3a5f", "#c9a227"],
                                f"2026-12-09 {hour:02d} cape", cooldown=0, log=False)
            sigs.update(r["signatures"])
        self.assertGreaterEqual(len(sigs), 40)  # 48 palettes, near all unique

    def test_cooldown_rejects_repeat(self):
        import tempfile
        with tempfile.TemporaryDirectory() as td:
            old = cc.USAGE_LOG
            cc.USAGE_LOG = Path(td) / "usage.jsonl"
            try:
                r1 = cc.compile_trio("cape", ["#1f3a5f"], "same seed", cooldown=72, log=True)
                r2 = cc.compile_trio("cape", ["#1f3a5f"], "same seed", cooldown=72, log=True)
                self.assertTrue(set(r1["signatures"]).isdisjoint(r2["signatures"]))
            finally:
                cc.USAGE_LOG = old


class TestExtraction(unittest.TestCase):
    def test_extract_synthetic(self):
        import tempfile
        from PIL import Image
        img = Image.new("RGB", (90, 30))
        for x in range(90):
            color = (124, 58, 237) if x < 45 else (34, 197, 94) if x < 75 else (212, 175, 55)
            for y in range(30):
                img.putpixel((x, y), color)
        with tempfile.TemporaryDirectory() as td:
            p = Path(td) / "t.png"
            img.save(p)
            out = cc.extract_colors(str(p), k=3)
        self.assertEqual(len(out), 3)
        self.assertGreater(out[0]["weight"], out[-1]["weight"])


if __name__ == "__main__":
    unittest.main()

class TestFrequencyLedger(unittest.TestCase):
    def test_overused_harmony_penalized_and_rolls(self):
        import json, tempfile
        with tempfile.TemporaryDirectory() as td:
            old=cc.USAGE_LOG; cc.USAGE_LOG=Path(td)/"usage.jsonl"
            try:
                rows=[{"signatures":["triadic:0/120/240"]*4} for _ in range(12)]
                cc.USAGE_LOG.write_text("\n".join(json.dumps(r) for r in rows)+"\n")
                led=cc.frequency_ledger()
                self.assertIn("triadic",led["overused_harmonies"])
                self.assertLess(led["harmony_weights"]["triadic"],led["harmony_weights"]["analogous"])
                rows+=[{"harmonies":{"mimic":"analogous","premium":"analogous","two_piece":"analogous","lingerie":"analogous"}} for _ in range(12)]
                cc.USAGE_LOG.write_text("\n".join(json.dumps(r) for r in rows)+"\n")
                self.assertEqual(cc.frequency_ledger()["harmony_counts"]["triadic"],0)
            finally: cc.USAGE_LOG=old
