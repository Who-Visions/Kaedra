import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))
import creator_system as cs
CFG = cs.load_config(Path(__file__).parent.parent / "kaedra.config.json")

def post(**kw):
    p = {"topic":"fashion","format":"short","title":"Scarlet desk fit, twelve days in",
         "hook":{"visual":"scarlet dress, desk","text":"663 looks. One face.",
                 "audio":"You loved the red, so I kept it."},
         "disclosure":"ai_label","caption_template":"seam-anchored-move-clear",
         "edit_loop":True,"tokens":2_000_000}
    p.update(kw); return p

def test_news_clip_refused_on_fashion_account():
    r = cs.check_embedding(CFG, "instagram-fashion", post(topic="news"))
    assert not r.ok and any("embedding" in f for f in r.fails)

def test_tiktok_mixed_on_purpose():
    assert cs.check_embedding(CFG, "tiktok-identity", post(topic="news")).ok

def test_config_refuses_mixed_instagram():
    c = json.loads(json.dumps(CFG)); c["accounts"]["instagram-fashion"]["topics"]=["fashion","news"]
    assert not cs.validate_config(c).ok

def test_hook_echo_fails():
    assert not cs.check_hook(post(hook={"visual":"x","text":"I kept the red dress",
                                        "audio":"I kept the red dress"})).ok
def test_hook_layers_pass(): assert cs.check_hook(post()).ok

def test_packaging_money_time_constraint():
    good = post(format="long_form_ledger", topic="memory",
                title="My AI Fleet Runs My Business for $0 a Day",
                subtitle="twelve days on a free plan, I'm one of the agents")
    assert cs.check_packaging(CFG, good).ok
    assert not cs.check_packaging(CFG, post(format="money_story", title="AI agents are great")).ok

def test_disclosure_and_moderation():
    assert not cs.preflight(CFG,"instagram-fashion",post(disclosure=None)).ok
    r = cs.preflight(CFG,"instagram-fashion",post(tags=["swim"]))
    assert r.ok and r.warns
    assert not cs.preflight(CFG,"instagram-fashion",post(tags=["swim"],auto_post=True)).ok
    assert not cs.preflight(CFG,"youtube-desk",post(topic="news",grave=True,disclosure="altered_content")).ok

def test_contract_red_flags():
    r = cs.check_contract({"usage":"perpetual","exclusivity_days":180,"whitelisting":True})
    assert not r.ok and len(r.warns) >= 3
    assert cs.check_contract({"usage_term_days":90,"exclusivity_days":30,"revisions":2,
                              "payment_terms":"net 15"}).ok

def test_outlier_gate_needs_both_halves():
    assert cs.outlier_evidence({"views":613524,"subscribers":9000})["pass"]
    assert not cs.outlier_evidence({"views":613524})["pass"]
    assert not cs.outlier_evidence({"views":4120000,"subscribers":142000})["pass"]

def test_cost_from_real_ledger():
    c = cs.post_cost(CFG, 573749278)
    assert c["flat_api_equivalent_usd"] == 722.52 and c["with_memory_usd"] == 107.80
    assert c["cash_usd"] == 0

def test_profile_email_in_bio_text():
    p = cs.build_profile(CFG, "instagram-fashion")
    assert "@nougenai.com" in p["bio"] and "Virtual Model" in p["name_plate"]

def test_rebrand_is_config_only():
    c = json.loads(json.dumps(CFG)); c["subject"]={"name":"Zara","spine":"Paris, slowly."}
    assert cs.build_profile(c,"instagram-fashion")["name_plate"].startswith("Zara")

def test_packet_never_posts():
    pkt = cs.make_packet(CFG,"instagram-fashion",post())
    assert pkt["ready"] and pkt["posted"] is False and pkt["cost"]["tokens"]==2_000_000

import unittest
def load_tests(loader, suite, pattern):
    s=unittest.TestSuite()
    for n,f in sorted(globals().items()):
        if n.startswith("test_") and callable(f):
            s.addTest(unittest.FunctionTestCase(f))
    return s
if __name__=="__main__": unittest.main()
