import os
#!/usr/bin/env python3
"""Run the fixed vision agent twice on the fruit bowl, with baselines.

Saves traces to /tmp/agent-v3-run1.json and /tmp/agent-v3-run2.json
and prints a one-line summary per run.
"""
import json
import sys
import time

sys.path.insert(0, os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/gemma4-local")
import agent as agentmod

IMAGE = os.environ.get("KAEDRA_WORKSPACE", os.path.expanduser("~/workspace")) + "/gemma4-local/test-images/fruit-bowl.jpg"
QUESTION = "Are there more oranges than apples in the image?"

for run_no in (1, 2):
    t0 = time.time()
    trace = agentmod.run(IMAGE, QUESTION, run_baseline=True, verbose=True)
    trace["wall_s"] = round(time.time() - t0, 1)
    out = "/tmp/agent-v3-run%d.json" % run_no
    with open(out, "w") as f:
        json.dump(trace, f, indent=2, default=str)
    print("=== RUN %d wall %.0fs steps %d ===" % (
        run_no, trace["wall_s"], trace["steps_used"]))
    print("raw: %s" % json.dumps(trace.get("raw_counts")))
    print("colour: %s" % json.dumps(trace.get("colour_counts")))
    print("verified: %s" % json.dumps(trace.get("verified_counts")))
    print("LOOP ANSWER: %s" % trace.get("answer"))
    print("GEMMA ALONE: %s" % trace.get("gemma_alone_answer"))
    print("trace saved: %s" % out, flush=True)
