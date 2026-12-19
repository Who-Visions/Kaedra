#!/usr/bin/env python3
"""Validate a Kaedra B-roll manifest against the copyright-clean house rules.

Usage:
    python3 checker.py MANIFEST.json [--json] [--strict]

Build scripts should write through write_manifest() below instead of
json.dumps plus a checker run afterwards. It validates first and writes
nothing when the manifest fails, so a bad manifest never reaches disk,
a handoff, or Drive. The command line stays for auditing files that
already exist.

Exit codes: 0 pass (warnings allowed unless --strict), 1 fail, 2 usage or read error.

This is an editorial gate, not legal advice and not a clearance. Credits do
not equal a license. A PASS means the package follows house rules and is
ready for a producer call. A clearance flag means hold that clip.
"""
import argparse
import difflib
import json
import os
import sys

MAX_CLIP_SECONDS = 8.0
MAX_SOURCE_FRACTION = 0.10
MAX_TOTAL_EXCERPT_SECONDS = 30.0

LICENSE_OK = {"licensed", "public_domain", "creative_commons", "press_kit",
              "publisher_provided", "own_work", "platform_library"}
LICENSE_WARN = {"fair_use_news_reporting", "clearance_needed", "clearance_pending"}
LICENSE_FAIL = {"unknown", "unlicensed", "none", ""}
LOGO_OK = {"preserved", "credited", "not_present", "original_card", "kept_visible"}
LOGO_FAIL = {"removed", "hidden", "cropped_out", "blurred", "covered"}
SOCIAL_TYPES = {"social_card", "tweet_card", "post_card"}
CARD_TYPES = {"list_card", "data_card", "title_card", "graphic_card"}
EXCERPT_TYPES = {"excerpt", "video", "trailer_excerpt", "gameplay", "clip", "photo", "still"}


# Every field the rules below read, plus the aliases they accept. A key
# outside these sets is either a new idea, which earns a warning, or a typo
# of a real field, which is an error: `is_the_heart_of_work` sat in a filed
# manifest from Dec 10, 2026 and the clearance rule never saw it.
STORY_FIELDS = {"story_id", "title", "clips", "sources_md_present",
                "sources_md_path", "sources_md", "sources_credits_complete",
                "burned_captions", "bug_overlay", "source_credit_line",
                "footage_credit_line", "narration_or_licensed_bed",
                "licensed_audio_bed", "narration_over_bed"}
CLIP_FIELDS = {"id", "name", "clip_type", "clip_seconds", "source_total_seconds",
               "source_url", "source_credit", "footage_credit", "license_status",
               "logo_handling", "is_full_trailer", "is_heart_of_work",
               "heart_of_work", "original_audio_removed", "original_music_removed",
               "original_dialogue_removed", "commentary_over",
               "caption_title_overlay", "caption_overlay", "title_overlay",
               "burned_caption_overlay", "watermark_removed", "crop_hides_credit",
               "social_handle", "handle", "social_date", "post_date", "date",
               "card_original", "market_substitution_risk", "market_substitution",
               "clearance_flag", "clearance_required", "template_id"}


def _unknown_fields(r, obj, known, name):
    for key in sorted(set(obj) - known):
        near = difflib.get_close_matches(key, known, n=1, cutoff=0.7)
        if near:
            r.error(f"{name}: unknown field {key!r}; did you mean {near[0]!r}? "
                    "The rules never read a misspelled field, so it guards nothing")
        else:
            r.warn(f"{name}: unknown field {key!r} (no rule reads it yet)")


def is_number(v):
    return isinstance(v, (int, float)) and not isinstance(v, bool)


class Report:
    def __init__(self):
        self.errors = []
        self.warnings = []
        self.holds = []

    def error(self, msg):
        self.errors.append(msg)

    def warn(self, msg):
        self.warnings.append(msg)

    def hold(self, msg):
        self.holds.append(msg)
        self.warnings.append("CLEARANCE HOLD: " + msg)


def truthy_field(obj, names):
    for n in names:
        if n in obj:
            return obj[n]
    return None


def check_manifest(data, manifest_dir="."):
    r = Report()
    if not isinstance(data, dict):
        r.error("manifest root must be a JSON object")
        return r, {}
    clips = data.get("clips")
    if not isinstance(clips, list) or not clips:
        r.error("manifest must contain a non-empty 'clips' list")
        clips = clips if isinstance(clips, list) else []

    # Story-level package requirements.
    _unknown_fields(r, data, STORY_FIELDS, "story")
    for field in ("story_id", "title"):
        if field in data and not (isinstance(data[field], str) and data[field].strip()):
            r.error(f"story: {field} must be non-empty text, got {data[field]!r}")
    if not data.get("story_id") and not data.get("title"):
        r.error("story: story_id or title is required")
    sources_path = data.get("sources_md_path") or data.get("sources_md")
    sources_present = data.get("sources_md_present")
    if sources_path:
        full = sources_path if os.path.isabs(sources_path) else os.path.join(manifest_dir, sources_path)
        if not os.path.isfile(full):
            r.error(f"story: SOURCES.md not found at {sources_path}")
    elif sources_present is not True:
        r.error("story: sources_md_present must be true or sources_md_path must point to SOURCES.md")
    if data.get("sources_credits_complete") is not True:
        r.error("story: sources_credits_complete must be true (SOURCES.md credits photographers, "
                "videographers, and editors where fetchable, or states none were named)")
    for field, label in [
        ("burned_captions", "burned captions"),
        ("bug_overlay", "NOUGEN NEWS bug overlay with date"),
        ("source_credit_line", "on-screen source credit line"),
        ("footage_credit_line", "on-screen footage credit line"),
    ]:
        if data.get(field) is not True:
            r.error(f"story: {field} must be true ({label} required)")
    audio_ok = truthy_field(data, ["narration_or_licensed_bed", "licensed_audio_bed",
                                   "narration_over_bed"])
    if audio_ok is not True:
        r.error("story: narration_or_licensed_bed must be true (original audio stripped, "
                "replaced by narration and/or a licensed bed)")

    total_excerpt = 0.0
    seen_ids = {}
    for i, clip in enumerate(clips):
        name = clip.get("id") or clip.get("name") or f"clip[{i}]" if isinstance(clip, dict) else f"clip[{i}]"
        if not isinstance(clip, dict):
            r.error(f"{name}: clip must be a JSON object")
            continue
        ctype = str(clip.get("clip_type") or "excerpt").strip().lower()
        _unknown_fields(r, clip, CLIP_FIELDS, name)
        clip_id = clip.get("id")
        if not (isinstance(clip_id, str) and clip_id.strip()):
            r.error(f"{name}: id must be non-empty text, got {clip_id!r}")
        elif clip_id in seen_ids:
            r.error(f"{name}: id repeats clip[{seen_ids[clip_id]}]; credits and "
                    "clearance holds are tracked by id, so ids must be unique")
        else:
            seen_ids[clip_id] = i

        for field in ["source_url", "footage_credit", "source_credit", "license_status",
                      "logo_handling"]:
            if not str(clip.get(field) or "").strip():
                r.error(f"{name}: {field} is required and must be non-empty")
        url = str(clip.get("source_url") or "")
        if url and not (url.startswith("http://") or url.startswith("https://")):
            r.error(f"{name}: source_url must be an http(s) URL")

        secs = clip.get("clip_seconds")
        total = clip.get("source_total_seconds")
        if not is_number(secs) or secs <= 0:
            r.error(f"{name}: clip_seconds must be a positive number")
            secs = None
        if ctype in EXCERPT_TYPES or ctype not in SOCIAL_TYPES | CARD_TYPES:
            if not is_number(total) or total <= 0:
                if ctype in ("photo", "still"):
                    total = None
                else:
                    r.error(f"{name}: source_total_seconds must be a positive number for excerpts")
                    total = None
        else:
            total = total if is_number(total) and total > 0 else None

        if secs is not None:
            if ctype not in CARD_TYPES:
                total_excerpt += float(secs)
            if secs > MAX_CLIP_SECONDS:
                r.error(f"{name}: clip_seconds {secs} exceeds {MAX_CLIP_SECONDS:.0f}s default limit")
            if total:
                frac = secs / total
                if frac > MAX_SOURCE_FRACTION:
                    r.error(f"{name}: clip is {frac:.1%} of source, exceeds 10% limit "
                            f"({secs}s of {total}s)")
                if secs >= total:
                    r.error(f"{name}: clip uses the whole source; full trailer or full work is banned")
                elif secs >= 0.9 * total:
                    r.error(f"{name}: clip uses {frac:.0%} of source; that is effectively the full work")
        if clip.get("is_full_trailer") is True:
            r.error(f"{name}: is_full_trailer is true; no full trailer, ever")

        if clip.get("original_audio_removed") is not True:
            r.error(f"{name}: original_audio_removed must be true (strip original music, "
                    "dialogue, and game audio)")
        for field in ["original_music_removed", "original_dialogue_removed"]:
            if field in clip and clip[field] is not True:
                r.error(f"{name}: {field} must be true when present")
        if clip.get("commentary_over") is not True:
            r.error(f"{name}: commentary_over must be true (narration or commentary text "
                    "carries the story over the excerpt)")
        overlay = truthy_field(clip, ["caption_title_overlay", "caption_overlay",
                                      "title_overlay", "burned_caption_overlay"])
        if overlay is not True:
            r.error(f"{name}: caption_title_overlay must be true (burned captions and/or "
                    "title overlay on the excerpt)")

        if clip.get("watermark_removed") is not False:
            r.error(f"{name}: watermark_removed must be false; never remove a watermark")
        if clip.get("crop_hides_credit") is True:
            r.error(f"{name}: crop_hides_credit is true; never crop, blur, or cover to hide "
                    "a credit, logo, or watermark")
        logo = str(clip.get("logo_handling") or "").strip().lower()
        if logo in LOGO_FAIL:
            r.error(f"{name}: logo_handling '{logo}' is banned; preserve or credit logos")
        elif logo and logo not in LOGO_OK:
            r.warn(f"{name}: logo_handling '{logo}' is not a known value "
                   f"(use one of {sorted(LOGO_OK)})")

        lic = str(clip.get("license_status") or "").strip().lower()
        if lic in LICENSE_FAIL:
            r.error(f"{name}: license_status '{lic or 'missing'}' cannot air; credits do not "
                    "equal a license, resolve the status first")
        elif lic in LICENSE_WARN:
            r.warn(f"{name}: license_status '{lic}'; keep excerpt short, commentary-led, "
                   "and expect Content ID risk")
        elif lic not in LICENSE_OK:
            r.warn(f"{name}: license_status '{lic}' is not a known value")

        if ctype in SOCIAL_TYPES:
            handle = str(clip.get("social_handle") or clip.get("handle") or "").strip()
            date = str(clip.get("social_date") or clip.get("post_date") or clip.get("date") or "").strip()
            if not handle:
                r.error(f"{name}: social cards require social_handle (for example @MarkRein)")
            if not date:
                r.error(f"{name}: social cards require social_date")
        if ctype in CARD_TYPES and clip.get("card_original") is not True:
            r.error(f"{name}: list/data/title cards must be original (card_original true); "
                    "do not screenshot someone else's graphic as a card")

        heart = clip.get("is_heart_of_work") is True or clip.get("heart_of_work") is True
        subst = str(clip.get("market_substitution_risk") or "").strip().lower()
        subst_high = subst in {"high", "yes", "true"} or clip.get("market_substitution") is True
        flagged = clip.get("clearance_flag") is True or clip.get("clearance_required") is True
        if heart or subst_high:
            reason = "heart of the work" if heart else "market substitution risk"
            if flagged:
                r.hold(f"{name}: {reason}; clearance flag set, hold for producer or Dave call")
            else:
                r.error(f"{name}: {reason} requires clearance_flag true and a producer call")
        elif flagged:
            r.hold(f"{name}: clearance flag set, hold for producer or Dave call")
        if lic in {"clearance_needed", "clearance_pending"} and not flagged:
            r.error(f"{name}: license_status '{lic}' requires clearance_flag true")

    if total_excerpt > MAX_TOTAL_EXCERPT_SECONDS:
        r.error(f"story: total excerpt {total_excerpt:.1f}s exceeds "
                f"{MAX_TOTAL_EXCERPT_SECONDS:.0f}s per story limit")

    summary = {"clips": len(clips), "total_excerpt_seconds": round(total_excerpt, 2),
               "errors": len(r.errors), "warnings": len(r.warnings), "holds": len(r.holds)}
    return r, summary


class ManifestError(ValueError):
    """write_manifest() refused. `errors` is the checker's full list."""

    def __init__(self, errors):
        self.errors = list(errors)
        super().__init__("manifest failed validation, nothing written:\n  "
                         + "\n  ".join(self.errors))


def write_manifest(path, data, strict=False):
    """Validate, then write. Returns (report, summary).

    Raises ManifestError and leaves any existing file untouched when the
    manifest fails, or when strict is set and it carries warnings. A
    clearance hold still writes: a hold is a producer call recorded in the
    manifest, not a malformed record. story_id must match a
    `<story_id>_manifest.json` filename, because handoffs and uploads find
    the file by that name.
    """
    path = os.fspath(path)
    report, summary = check_manifest(data, os.path.dirname(os.path.abspath(path)))
    story_id = data.get("story_id") if isinstance(data, dict) else None
    base = os.path.basename(path)
    if isinstance(story_id, str) and base.endswith("_manifest.json") \
            and base != f"{story_id}_manifest.json":
        report.error(f"story: story_id {story_id!r} does not match filename {base!r}")
        summary["errors"] = len(report.errors)
    if report.errors or (strict and report.warnings):
        raise ManifestError(report.errors or report.warnings)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(data, f, indent=2)
        f.write("\n")
    return report, summary


def main(argv=None):
    p = argparse.ArgumentParser(description="Validate a Kaedra B-roll manifest.")
    p.add_argument("manifest", help="path to manifest JSON")
    p.add_argument("--json", action="store_true", help="machine-readable output")
    p.add_argument("--strict", action="store_true", help="warnings also fail")
    args = p.parse_args(argv)
    try:
        with open(args.manifest, encoding="utf-8") as f:
            data = json.load(f)
    except (OSError, json.JSONDecodeError) as e:
        print(f"FAIL: cannot read manifest: {e}", file=sys.stderr)
        return 2
    report, summary = check_manifest(data, os.path.dirname(os.path.abspath(args.manifest)))
    passed = not report.errors and not (args.strict and report.warnings)
    if args.json:
        print(json.dumps({"pass": passed, "summary": summary, "errors": report.errors,
                          "warnings": report.warnings, "holds": report.holds}, indent=2))
    else:
        for e in report.errors:
            print(f"ERROR: {e}")
        for w in report.warnings:
            print(f"WARN: {w}")
        verdict = "PASS" if passed else "FAIL"
        if passed and report.holds:
            verdict = "PASS WITH CLEARANCE HOLD"
        print(f"{verdict}: {summary['clips']} clips, "
              f"{summary['total_excerpt_seconds']}s total excerpt, "
              f"{summary['errors']} errors, {summary['warnings']} warnings, "
              f"{summary['holds']} holds")
    return 0 if passed else 1


if __name__ == "__main__":
    sys.exit(main())
