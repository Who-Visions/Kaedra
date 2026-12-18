#!/usr/bin/env python3
"""Craft checker for Kaedra's writing. Stdlib only.

Reports proxies for the writing-craft skill
(~/workspace/custom-skills/writing-craft/SKILL.md):
word count, dialogue share, sentence length spread,
sensory-detail density proxy, opening hook presence in the
first 150 words, chapter-break decision check on the last
paragraph. Metrics are proxies; the ear is the judge.

Usage: python3 craft_check.py <text-file> [more files...]
"""

import re
import statistics
import sys

SENSORY_WORDS = {
    "light", "glow", "warm", "warmth", "cold", "cool", "heat", "skin",
    "touch", "hand", "hands", "breath", "pulse", "heart", "sound",
    "music", "voice", "silence", "quiet", "scent", "smell", "taste",
    "gold", "green", "wet", "slow", "sharp", "soft", "rough", "smooth",
    "gaze", "look", "eyes", "smile", "laugh", "dark", "bright",
    "chain", "circuitry", "hair", "throat", "collarbone", "glass",
    "ice", "lens", "camera", "beat", "rhythm", "tempo",
}

HOOK_SIGNALS = {
    "look", "looked", "looking", "eyes", "gaze", "camera", "lens",
    "found", "held", "watch", "watched", "watching", "saw", "seen",
    "then", "until", "before", "suddenly", "interrupted", "cut",
    "dark", "door", "wait", "waiting", "almost", "nearly",
}

DECISION_SIGNALS = {
    "decided", "decide", "decision", "chose", "choose", "choice",
    "yes", "no", "stay", "leave", "left", "go", "went", "picked",
    "answer", "answered", "asked", "question", "whether", "or",
    "tomorrow", "thursday", "next", "will", "would",
}


def words_of(text):
    return re.findall(r"[A-Za-z']+", text)


def sentences_of(text):
    parts = re.split(r"[.!?]+", text)
    return [words_of(p) for p in parts if words_of(p)]


def dialogue_share(text):
    quoted = re.findall(r'"([^"]*)"', text)
    quoted += re.findall(r"\u201c([^\u201d]*)\u201d", text)
    total = len(words_of(text))
    if total == 0:
        return 0.0, 0
    dq = sum(len(words_of(q)) for q in quoted)
    return dq / total, len(quoted)


def check(path):
    with open(path, encoding="utf-8") as fh:
        text = fh.read()
    # Strip markdown headers and rules so metrics measure prose.
    lines = [ln for ln in text.splitlines()
             if not ln.lstrip().startswith("#") and ln.strip() != "---"]
    prose = "\n".join(lines)
    words = words_of(prose)
    lower = [w.lower() for w in words]
    sents = sentences_of(prose)
    sent_lens = [len(s) for s in sents]
    share, exchanges = dialogue_share(prose)
    sensory = sum(1 for w in lower if w in SENSORY_WORDS)
    first150 = lower[:150]
    hook_hits = sorted({w for w in first150 if w in HOOK_SIGNALS})
    paragraphs = [p.strip() for p in re.split(r"\n\s*\n", prose) if p.strip()]
    last = paragraphs[-1] if paragraphs else ""
    last_words = {w.lower() for w in words_of(last)}
    decision_hits = sorted(last_words & DECISION_SIGNALS)
    ends_on_question = last.rstrip().endswith("?")

    print(f"== {path}")
    print(f"words: {len(words)}  sentences: {len(sents)}  paragraphs: {len(paragraphs)}")
    if sent_lens:
        print(
            "sentence length: mean %.1f  median %d  min %d  max %d  stdev %.1f"
            % (statistics.mean(sent_lens), statistics.median(sent_lens),
               min(sent_lens), max(sent_lens),
               statistics.pstdev(sent_lens) if len(sent_lens) > 1 else 0.0)
        )
    print(f"dialogue share: {share:.1%} of words in {exchanges} quoted lines")
    density = (sensory / len(words) * 100) if words else 0.0
    print(f"sensory density proxy: {sensory} sensory words, {density:.1f} per 100 words")
    print(f"hook in first 150 words: {'yes' if len(hook_hits) >= 2 else 'weak'} "
          f"(signals: {', '.join(hook_hits) if hook_hits else 'none'})")
    verdict = "yes" if (decision_hits or ends_on_question) else "no"
    print(f"chapter break ends on decision/question: {verdict} "
          f"(signals: {', '.join(decision_hits) if decision_hits else 'none'}"
          f"{', ends on ?' if ends_on_question else ''})")
    print(f"last paragraph: {last[:160]}{'...' if len(last) > 160 else ''}")
    print()


def main(argv):
    if len(argv) < 2:
        print(__doc__)
        return 2
    for path in argv[1:]:
        check(path)
    return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv))
