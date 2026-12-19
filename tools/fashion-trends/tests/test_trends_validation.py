"""Capture validation for the fashion-trends store.

The malformed cases are the point: each one used to land as a row, or die
deep inside sqlite with a message that named no field. Valid cases cover a
fresh ingest, a repeat sighting, and a stored row shaped like the live
database (all 13 real rows were checked read only on Dec 18, 2026; the
database itself stays out of the repo).
"""
import copy
import sys
import tempfile
import unittest
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
import trends  # noqa: E402


def good(**over):
    rec = trends.normalize_item("Black leather mini skirt", "Versace fitted",
                                "https://example.com/a", "exa", 1.0)
    rec.update(over)
    return rec


class StoreCase(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.store = trends.Store(Path(self.tmp.name) / "trends.db")
        self.version = self.store.migrate()

    def tearDown(self):
        self.store.conn.close()
        self.tmp.cleanup()

    def count(self):
        return self.store.conn.execute("SELECT COUNT(*) FROM trends").fetchone()[0]


class ValidWrites(StoreCase):
    def test_normalized_record_lands_and_row_validates(self):
        row = self.store.upsert_group([good()], 1.0, self.version)
        self.assertEqual(row["garment_type"], "leather mini skirt")
        self.assertEqual(trends.validate_row(row)["id"], row["id"])

    def test_repeat_sighting_updates_instead_of_duplicating(self):
        self.store.upsert_group([good()], 1.0, self.version)
        row = self.store.upsert_group([good(), good()], 1.0, self.version)
        self.assertEqual(self.count(), 1)
        self.assertEqual(row["mention_count"], 3)
        trends.validate_row(row)

    def test_optional_fields_may_be_none(self):
        rec = trends.normalize_item("A coat", "", None, "nougen-news", 0.9)
        self.assertIsNone(rec["color"])
        self.store.upsert_group([rec], 0.9, self.version)
        self.assertEqual(self.count(), 1)


class MalformedWrites(StoreCase):
    def assertRejected(self, group, needle, weight=1.0, version=None):
        with self.assertRaises(trends.ValidationError) as caught:
            self.store.upsert_group(group, weight, self.version if version is None else version)
        self.assertIn(needle, str(caught.exception))
        self.assertEqual(self.count(), 0, "a rejected write still touched the database")

    def test_garment_outside_vocabulary(self):
        self.assertRejected([good(garment_type="sneakerss")], "garment_type")

    def test_typo_field_would_have_been_dropped_silently(self):
        rec = good(); rec["colour"] = rec.pop("color")
        self.assertRejected([rec], "unknown fields ['colour']")

    def test_id_that_is_not_the_hash_of_its_fields(self):
        self.assertRejected([good(color="red")], "not the hash")

    def test_dates_out_of_order_and_unparseable(self):
        self.assertRejected([good(first_seen="2026-12-18", last_seen="2026-12-01")],
                            "is after")
        self.assertRejected([good(last_seen="Dec 18 2026")], "ISO date")

    def test_future_last_seen(self):
        self.assertRejected([good(first_seen="2999-01-01", last_seen="2999-01-02")],
                            "in the future")

    def test_unknown_source_and_bad_url(self):
        self.assertRejected([good(source="tiktok")], "not a known adapter")
        self.assertRejected([good(source_url="javascript:alert(1)")], "http(s)")

    def test_raw_must_carry_the_source_item(self):
        self.assertRejected([good(raw={"title": "x"})], "raw must carry exactly")

    def test_group_mixing_two_ids(self):
        other = trends.normalize_item("Red gown", "", "https://example.com/b", "exa", 1.0)
        self.assertRejected([good(), other], "mixes 2 ids")

    def test_run_level_numbers(self):
        self.assertRejected([good()], "source_weight", weight=7)
        self.assertRejected([good()], "source_weight", weight="high")
        self.assertRejected([good()], "schema_version", version=0)
        self.assertRejected([], "non-empty")

    def test_every_problem_is_named_at_once(self):
        rec = good(garment_type="sneakerss", source_url="nope", last_seen="soon")
        with self.assertRaises(trends.ValidationError) as caught:
            trends.validate_record(rec)
        self.assertGreaterEqual(len(caught.exception.problems), 3)


class StoredRows(StoreCase):
    def test_audit_catches_a_row_edited_by_hand(self):
        row = self.store.upsert_group([good()], 1.0, self.version)
        for field, value, needle in (("verdict", "spicy", "verdict"),
                                     ("hot_score", 412, "hot_score"),
                                     ("mention_count", 0, "mention_count"),
                                     ("raw_json", "{nope", "not valid JSON")):
            broken = copy.deepcopy(row); broken[field] = value
            with self.assertRaises(trends.ValidationError) as caught:
                trends.validate_row(broken)
            self.assertIn(needle, str(caught.exception))


if __name__ == "__main__":
    unittest.main()
