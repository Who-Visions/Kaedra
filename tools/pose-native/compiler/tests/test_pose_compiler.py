import json, random, sys, tempfile, unittest
from pathlib import Path
sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from generator import ARM_MODES, generate
from pose_compiler import compile_quattro, hand_on_hip_cooldown_active

class HandOnHipVarietyTest(unittest.TestCase):
    def test_arm_pool_expanded(self):
        self.assertGreaterEqual(len(ARM_MODES), 12)
        for mode in ("hand_in_hair","hand_at_collarbone","hand_on_thigh",
                     "extended_side","hand_behind_head","forearm_low_cross"):
            self.assertIn(mode, ARM_MODES)

    def test_generate_can_bar_hand_on_hip(self):
        for seed in range(200):
            _, params = generate(random.Random(seed), "mimic", allow_hand_on_hip=False)
            self.assertFalse(params["hand_on_hip"])
            self.assertNotEqual(params["arm_left"], params["arm_right"])

    def test_quattro_cap_spread_and_cooldown(self):
        with tempfile.TemporaryDirectory() as tmp:
            usage = Path(tmp) / "usage.json"
            saw_hand = False
            previous_hand = False
            for i in range(12):
                doc = compile_quattro(f"test seed {i}", Path(tmp) / f"out{i}", usage_file=usage)
                self.assertLessEqual(doc["hand_on_hip_count"], 1)
                self.assertEqual(doc["hand_on_hip_cap"], 1)
                self.assertEqual(sum(doc["arm_mode_spread"].values()), 8)
                self.assertEqual(doc["arm_modes_distinct"], 8)
                if previous_hand:
                    self.assertTrue(doc["hand_on_hip_cooldown_active"])
                    self.assertEqual(doc["hand_on_hip_count"], 0)
                previous_hand = doc["hand_on_hip_count"] > 0
                saw_hand = saw_hand or previous_hand
            # Availability is retained, just capped and cooled down. With the
            # fixed seeds above at least one eligible run uses it.
            self.assertTrue(saw_hand)

    def test_cooldown_reads_previous_run_only(self):
        usage = [
            {"run_id":"a#0","hand_on_hip":True},
            {"run_id":"b#0","hand_on_hip":False},
        ]
        self.assertFalse(hand_on_hip_cooldown_active(usage, 1))
        self.assertTrue(hand_on_hip_cooldown_active(usage, 2))


class FrequencyLedgerTest(unittest.TestCase):
    def test_overused_mode_penalized(self):
        from pose_compiler import frequency_ledger
        usage=[{"run_id":f"r{i}","arm_left":"down","arm_right":"down","leg_mode":"stride"} for i in range(12)]
        led=frequency_ledger(usage)
        self.assertIn("down",led["overused_arm_modes"])
        self.assertIn("stride",led["overused_leg_modes"])
        self.assertLess(led["arm_weights"]["down"],led["arm_weights"]["overhead"])
        self.assertEqual(led["arm_weights"]["overhead"],1.0)
    def test_window_rolls_off(self):
        from pose_compiler import frequency_ledger
        old=[{"run_id":f"old{i}","arm_left":"down","arm_right":"down"} for i in range(12)]
        new=[{"run_id":f"new{i}","arm_left":"overhead","arm_right":"elbow_out"} for i in range(12)]
        led=frequency_ledger(old+new)
        self.assertEqual(led["arm_counts"].get("down",0),0)


if __name__ == "__main__":
    # Keep this last: it used to sit above FrequencyLedgerTest, so running
    # the file as a script silently ran 4 of the 6 tests.
    unittest.main()
