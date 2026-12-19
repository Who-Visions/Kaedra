import json
import sys
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent.parent))
import location_compiler as lc

NIGHT_EYE = {
    "clock": {"local": "Thursday, December 10, 2026 at 12:49 AM EST",
              "time": "00:49", "date": "2026-12-10", "timezone": "America/New_York"},
    "best_light": {"place": "Palm Beach Island (Worth Ave)", "timezone": "America/New_York",
                   "lat": 26.7056, "lon": -80.0364, "windows": [],
                   "recommendation": "Best light: morning golden hour, 06:58 to 07:32."},
    "sun_position": {"elevation": -80.82, "azimuth": 67.46,
                     "phase": {"label": "Astronomical Night", "code": "night"}},
    "weather": {"conditions": "Clear", "temperatureF": 73.3, "windMph": 5.1,
                "precipitationIn": 0, "alerts": []},
    "reference": {"kind": "satellite", "credit": "Esri World Imagery via EYE satellite_image"},
}


def test_phase_classification():
    assert lc.classify_phase(40) == "day"
    assert lc.classify_phase(6) == "day"
    assert lc.classify_phase(2.6) == "golden"
    assert lc.classify_phase(0) == "golden"
    assert lc.classify_phase(-3.3) == "blue"
    assert lc.classify_phase(-6.1) == "night"
    assert lc.classify_phase(-80.82) == "night"


def test_facing_math():
    assert lc.facing_degrees("silhouette", 67.46) == 67.5 or lc.facing_degrees("silhouette", 67.46) == 67.46
    assert lc.facing_degrees("front", 67.46) == 247.5 or abs(lc.facing_degrees("front", 67.46) - 247.46) < 0.1
    assert abs(lc.facing_degrees("side", 350) - 80) < 0.1
    assert lc.compass(0) == "N" and lc.compass(90) == "E" and lc.compass(247) == "WSW"


def test_night_brief_same_place_varied_placement():
    data = lc.compile_location("2026-12-10 00 test", "palmbeach", NIGHT_EYE, [])
    assert data["phase"] == "night"
    assert data["timecode"] == "00:49"
    facings = [data["slots"][s]["facing_mode"] for s in lc.SLOTS]
    assert sorted(facings) == sorted(lc.FACING_MODES)  # all four, distinct
    anchors = [data["slots"][s]["anchor"] for s in lc.SLOTS]
    assert len(set(anchors)) == 4
    for slot in lc.SLOTS:
        prompt = data["slots"][slot]["prompt_location"]
        assert "Palm Beach Island (Worth Ave)" in prompt
        assert "00:49" in prompt and "night" in prompt
        assert "never lighten skin" in prompt
        assert "practical" in prompt  # night recipe, not daylight guess


def test_site_cooldown_rotation():
    log = [{"site": s} for s in ["palmbeach", "miami", "nyc", "tokyo", "london"]]
    for i in range(20):
        site = lc.pick_site(f"seed-{i}", log)
        assert site not in {"palmbeach", "miami", "nyc", "tokyo", "london"}
    assert lc.pick_site("x", log, forced="palmbeach") == "palmbeach"


def test_signature_cooldown_changes_compilation():
    first = lc.compile_location("seed", "palmbeach", NIGHT_EYE, [])
    log = [{"site": "palmbeach", "signature": first["signature"]}]
    second = lc.compile_location("seed", "palmbeach", NIGHT_EYE, log)
    assert second["signature"] != first["signature"]


def test_wet_weather_covered_anchors():
    eye = json.loads(json.dumps(NIGHT_EYE))
    eye["weather"] = {"conditions": "Rain", "precipitationIn": 0.2, "alerts": []}
    eye["sun_position"] = {"elevation": 20, "azimuth": 180, "phase": {"label": "Day"}}
    data = lc.compile_location("wet", "palmbeach", eye, [])
    assert data["wet"] is True
    for slot in lc.SLOTS:
        assert data["slots"][slot]["anchor"] in lc.ANCHORS["wet"]


def test_brief_render_and_fallback_flag():
    data = lc.compile_location("seed", "palmbeach", NIGHT_EYE, [])
    brief = lc.render_brief(data)
    assert "prompt_location" in brief and "never lighten skin" in brief
    assert "internal visual reference only" in brief
    fb = lc.penthouse_fallback("seed", "boom")
    assert fb["site"] == "penthouse-fallback" and fb["eye_error"] == "boom"


def test_four_corners_distinct_pools_and_sites():
    for i in range(20):
        a = lc.pick_corners(f"seed-{i}", [])
        assert sorted(v["corner"] for v in a.values()) == sorted(lc.CORNERS)
        assert len({v["site"] for v in a.values()}) == 4
    forced = lc.pick_corners("x", [], forced="palmbeach")
    assert forced["mimic"]["site"] == "palmbeach"
    assert forced["mimic"]["corner"] == "americas_south"


def test_compile_quattro_corners_and_destiny():
    assignment = lc.pick_corners("corners-test", [])
    eye_by_slot = {slot: NIGHT_EYE for slot in lc.SLOTS}
    data = lc.compile_quattro("corners-test", assignment, eye_by_slot, [])
    assert len(set(data["sites"])) == 4
    assert sorted(data["corners"][s]["corner"] for s in lc.SLOTS) == sorted(lc.CORNERS)
    facings = [data["corners"][s]["facing_mode"] for s in lc.SLOTS]
    assert sorted(facings) == sorted(lc.FACING_MODES)
    for slot in lc.SLOTS:
        assert "corner of the earth" in data["corners"][slot]["prompt_location"]
        assert "never lighten skin" in data["corners"][slot]["prompt_location"]
    destiny = data["destiny"]
    assert "destiny" in destiny["magnet_tags"] and "magnetized" in destiny["magnet_tags"]
    assert destiny["wishlist"] and destiny["falsifier"] and destiny["falsifier_due_utc"]
    assert "Southern hemisphere" in " ".join(destiny["wishlist"])
    brief = lc.render_brief_corners(data)
    assert "four corners" in brief
    assert "Wishlist to build a destiny" in lc.render_wishlist(data)
    assert "Magnetized shards" in lc.render_destiny(data)


def _eye(weather=None, elevation=-80.0, place="Palm Beach Island (Worth Ave)"):
    eye = json.loads(json.dumps(NIGHT_EYE))
    eye["best_light"]["place"] = place
    eye["sun_position"] = {"elevation": elevation, "azimuth": 67.46,
                           "phase": {"label": "test"}}
    if weather:
        eye["weather"] = weather
    return eye


def test_wishlist_ledger_carry_over_and_check_off():
    ledger = lc.empty_wishlist_ledger()
    wet = {"conditions": "Rain", "precipitationIn": 0.2, "alerts": []}
    a1 = lc.pick_corners("ledger-1", [], ledger=ledger)
    d1 = lc.compile_quattro("ledger-1", a1, {s: _eye(wet) for s in lc.SLOTS}, [], ledger=ledger)
    open_ids = {i["id"] for i in lc.open_wishlist_items(ledger)}
    # wet run creates actionable clear-sky returns, nothing checked off by its own run
    assert any(i.startswith("clear_sky_return:") for i in open_ids)
    assert d1["wishlist_ledger"]["checked_off"] == []
    assert "southern_hemisphere" in open_ids
    # next run: clear + golden everywhere satisfies clear-sky, best-light,
    # golden/blue; southern + camera items persist (carry-over)
    a2 = lc.pick_corners("ledger-2", [], ledger=ledger)
    d2 = lc.compile_quattro("ledger-2", a2,
                            {s: _eye(elevation=2.0) for s in lc.SLOTS}, [], ledger=ledger)
    checked = set(d2["wishlist_ledger"]["checked_off"])
    assert any(i.startswith("clear_sky_return:") for i in checked)
    assert "golden_blue_corner" in checked
    still = {i["id"] for i in lc.open_wishlist_items(ledger)}
    assert "southern_hemisphere" in still and "camera_frames_all_sites" in still
    done = [i for i in ledger["items"] if i["status"] == "done"]
    assert done and all(i["evidence"] and i["satisfied_seed"] == "ledger-2" for i in done)
    # dedupe: generic items appear exactly once despite two runs
    assert [i["id"] for i in ledger["items"]].count("southern_hemisphere") == 1
    assert "Checked off this run" in lc.render_wishlist(d2)
    assert "[x]" in lc.render_wishlist(d2)


def test_clear_sky_return_actionable_despite_cooldown():
    ledger = {"version": 1, "items": [{
        "id": "clear_sky_return:tokyo", "kind": "clear_sky_return", "site": "tokyo",
        "place": "Tokyo", "text": "Clear-sky return to Tokyo", "status": "open",
        "created_at_utc": "2026-12-10T06:00:00+00:00", "actionable": True,
        "cooldown_exception": True}]}
    # tokyo and london both inside the cooldown window
    log = [{"sites": ["tokyo", "london", "dc", "lantana"]}]
    for i in range(10):
        a = lc.pick_corners(f"cool-{i}", log, ledger=ledger)
        east = next(v for v in a.values() if v["corner"] == "east")
        assert east["site"] == "tokyo"  # exception beats cooldown, every seed
        assert east["wishlist_action"] == "clear_sky_return:tokyo"
        assert east["cooldown_exception"] is True
    # without the ledger item, cooldown excludes tokyo from east pool
    for i in range(10):
        a = lc.pick_corners(f"cool-{i}", log)
        east = next(v for v in a.values() if v["corner"] == "east")
        assert east["site"] == "dubai"


def test_wishlist_reopens_when_condition_recurs():
    ledger = lc.empty_wishlist_ledger()
    wet = {"conditions": "Rain", "precipitationIn": 0.2, "alerts": []}
    a = lc.pick_corners("re-1", [], ledger=ledger)
    lc.compile_quattro("re-1", a, {s: _eye(wet) for s in lc.SLOTS}, [], ledger=ledger)
    a = lc.pick_corners("re-2", [], ledger=ledger)
    lc.compile_quattro("re-2", a, {s: _eye() for s in lc.SLOTS}, [], ledger=ledger)
    assert not [i for i in lc.open_wishlist_items(ledger)
                if i["kind"] == "clear_sky_return"]
    a = lc.pick_corners("re-3", [], ledger=ledger)
    d3 = lc.compile_quattro("re-3", a, {s: _eye(wet) for s in lc.SLOTS}, [], ledger=ledger)
    assert d3["wishlist_ledger"]["reopened"]
    assert [i for i in lc.open_wishlist_items(ledger)
            if i["kind"] == "clear_sky_return"]


def test_main_ledger_round_trip(tmp_path=None):
    import tempfile
    tmp = Path(tempfile.mkdtemp())
    ledger_path = tmp / "wishlist-ledger.json"
    wet = _eye({"conditions": "Rain", "precipitationIn": 0.2, "alerts": []})
    fixture = tmp / "wet.json"
    fixture.write_text(json.dumps(wet))
    rc = lc.main(["quattro", "main-ledger-1", "--out", str(tmp / "o1"),
                  "--offline-fixture", str(fixture), "--no-log",
                  "--ledger", str(ledger_path)])
    assert rc == 0 and ledger_path.exists()
    saved = json.loads(ledger_path.read_text())
    assert any(i["kind"] == "clear_sky_return" and i["status"] == "open"
               for i in saved["items"])
    fixture.write_text(json.dumps(_eye()))
    rc = lc.main(["quattro", "main-ledger-2", "--out", str(tmp / "o2"),
                  "--offline-fixture", str(fixture), "--no-log",
                  "--ledger", str(ledger_path)])
    assert rc == 0
    saved = json.loads(ledger_path.read_text())
    # clear-sky sites from run 1 were selected again and checked off
    assert any(i["kind"] == "clear_sky_return" and i["status"] == "done"
               for i in saved["items"])
    assert "Checked off this run" in (tmp / "o2" / "wishlist.md").read_text()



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
    # Stdlib runner so the suite runs without pytest installed.
    import traceback
    names = sorted(n for n, v in globals().items()
                   if n.startswith("test_") and callable(v))
    failed = 0
    for name in names:
        try:
            globals()[name]()
            print(f"PASS {name}")
        except Exception:
            failed += 1
            print(f"FAIL {name}")
            traceback.print_exc()
    print(f"{len(names) - failed}/{len(names)} passed")
    raise SystemExit(1 if failed else 0)
