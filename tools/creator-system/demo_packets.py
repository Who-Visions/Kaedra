"""Prove it on real material. Nothing is created and nothing is posted."""
import json, sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent))
import creator_system as cs
cfg = cs.load_config(Path(__file__).parent/"kaedra.config.json")
reg_path = Path.home()/"workspace/nougengta-improve-20261218/templates/caption-templates.json"
reg = cs.load_caption_registry(reg_path) if reg_path.exists() else None
posts = {
 "instagram-fashion": {"topic":"fashion","format":"short","title":"Scarlet desk fit",
   "hook":{"visual":"scarlet dress, desk, gold N","text":"663 looks. One face.",
           "audio":"You loved the red, so I kept it."},
   "disclosure":"ai_label","caption_template":"seam-anchored-move-clear","edit_loop":True,"tokens":2_000_000},
 "youtube-desk": {"topic":"memory","format":"long_form_ledger",
   "title":"My AI Fleet Runs My Business for $0 a Day",
   "subtitle":"twelve days on a free plan, I'm one of the agents",
   "hook":{"visual":"ledger card in code","text":"573,749,278 tokens",
           "audio":"Other people stage a video where agents fire them."},
   "disclosure":"altered_content","caption_template":"seam-anchored-readable-cards",
   "edit_loop":True,"tokens":40_000_000,
   "outlier":{"views":613524,"subscribers":9000}},
 "tiktok-identity": {"topic":"identity","format":"short","title":"The day recall failed him",
   "hook":{"visual":"junk results on screen","text":"12 results. All junk.",
           "audio":"I went looking for a basic fact in our own shards."},
   "disclosure":"ai_label","caption_template":"seam-anchored-move-clear","edit_loop":True,"tokens":3_000_000},
 "site-memory": {"topic":"memory","format":"page","title":"I'll remember why you came",
   "hook":{"visual":"SHZRDS wordmark","text":"83% receipt pending recompute",
           "audio":"Agents forget you every session."},
   "disclosure":"site_notice","tokens":1_000_000},
}
out={"packets":{a:cs.make_packet(cfg,a,p,reg) for a,p in posts.items()},
     "caught":{
       "news_clip_on_fashion_account": cs.make_packet(cfg,"instagram-fashion",
          {**posts["youtube-desk"],"topic":"news","format":"news_short"},reg)["gates"],
       "swim_auto_post": cs.preflight(cfg,"instagram-fashion",{"tags":["swim"],"auto_post":True,"disclosure":"ai_label"}).as_dict(),
       "hook_echo": cs.check_hook({"hook":{"visual":"x","text":"I kept the red","audio":"I kept the red"}}).as_dict(),
       "perpetual_contract": cs.check_contract({"usage":"perpetual","exclusivity_days":180,"whitelisting":True}).as_dict(),
       "outlier_without_subs": cs.outlier_evidence({"views":1390000}),
       "grave_without_yes": cs.preflight(cfg,"youtube-desk",{"grave":True,"disclosure":"altered_content"}).as_dict()},
     "caption_registry": sorted(reg) if reg else None}
dest=Path.home()/"workspace/your_files/creator-system-packets.json"
dest.write_text(json.dumps(out,indent=2))
for a,p in out["packets"].items():
    print(a,"ready" if p["ready"] else p["gates"]["fails"], p["cost"]["flat_api_equivalent_usd"],"->",p["cost"]["with_memory_usd"],"warns",p["gates"]["warns"]+p["profile"]["check"]["warns"])
print(json.dumps(out["caught"],indent=1))
