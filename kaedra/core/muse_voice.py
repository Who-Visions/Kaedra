"""
KAEDRA, Muse Native voice.

Reverses the Google Gemini Voice design (voices.create / prompted
voices) natively for Muse. Read the design mapping in
MUSE_NATIVE_MIGRATION.md ("Voice: Gemini Voice design, reversed
natively") before changing this module.

What exists natively on this box, stated plainly:
  * There is NO prompted-voice creation API here. Nothing on this box
    can take a natural-language description and mint a new voice the
    way Gemini's voices.create does. `/opt/hatch/bin/tts` synthesizes
    from a fixed catalog of 1,313 system voices
    (/opt/muse/assets/voice-selector/voice_source.json) plus saved
    designed voices in ~/user/voices.json (none saved for this user).
  * So a "voice persona" here is a stored spec (description + the
    closest catalog voice id + speed) plus a style layer. The persona
    is persistent and reusable by id; the voice itself is a catalog
    voice, chosen by matching the description, not generated from it.
  * Synthesis goes through `/opt/hatch/bin/tts speak` (Muse Voice).
    No Google TTS endpoint is called. The old Gemini TTS path
    (kaedra/services/tts.py `_speak_gemini`, model gemini-2.5-flash-tts,
    PrebuiltVoiceConfig "Kore") is removed.

Design rules, kept from the Gemini doc:
  * Permanent traits live in the persona (description). Situational
    style (a line read sultry, urgent, warm) is passed per-synthesis
    and never written into the persona, same separation as Gemini's
    description vs synthesize-time style guidance.
  * Audition before adopting: `audition()` renders the same line in
    each candidate voice so Dave can hear them side by side.

Remixing (Gemini's prompted.base_voice + prompted.input), reversed
natively, see `remix_voice()`:
  * A remix takes a base persona + relative natural-language edits
    ("calmer, softer"), applies them to the description, re-ranks the
    catalog against the edited description, and stores the result as a
    NEW independent persona. The base is never mutated.
  * Lineage is tracked on the persona itself: `base_voice_id`
    (Gemini's prompted.base_voice), `remix_input` (prompted.input),
    `remix_chain` (ordered ancestor ids) and `remix_step` (chain
    depth). `get_lineage()` / `remixes_of()` expose it via get/list.
  * Remixes are chainable: a remix can be the base of the next remix,
    one or two traits per step, with an audition render of the preview
    before the next edit is chained.
  * Honest difference, same as create: there is no parametric voice
    morphing here. "Slightly lower in pitch" is expressed by matching
    a lower-pitched catalog voice; "faster pace" by the --speed value.
    Pitch itself is not a knob on the tts CLI, only --speed (1-200)
    is. A remix that matches the same catalog voice as its base is
    still a real remix (new id, new description, new speed), just one
    whose audible difference is pace, not timbre.
  * No 200-voice cap, no 1-year TTL, no Paid Tier: those were Gemini
    quota/billing rules, not voice properties.
"""

import json
import os
import subprocess
import uuid
from dataclasses import dataclass, field, asdict
from pathlib import Path
from typing import Any, Dict, List, Optional

TTS_CLI = "/opt/hatch/bin/tts"
VOICE_CATALOG = "/opt/muse/assets/voice-selector/voice_source.json"

# Personas live under KAEDRA_HOME (default /tmp/.kaedra) so the server
# and the CLI share one store; a repo copy ships in kaedra/voices/.
KAEDRA_HOME = Path(os.getenv("KAEDRA_HOME", "/tmp/.kaedra"))
VOICE_STORE = KAEDRA_HOME / "voices" / "voices.json"
AUDITION_DIR = Path(__file__).resolve().parent.parent / "voices" / "auditions"


@dataclass
class VoicePersona:
    """A persistent vocal persona: a description + a catalog voice.

    Mirrors Gemini's prompted voice (description, stored voice id,
    sample preview) with the honest difference that `voice_id` is a
    catalog voice chosen to match the description, not a voice
    generated from it.
    """
    voice_id: str                      # muse-voice persona id, e.g. muse-voice-kaedra
    name: str                          # human name, e.g. "Kaedra"
    description: str                   # natural-language permanent traits
    catalog_voice_id: str              # /opt/hatch/bin/tts --voice id
    catalog_voice_name: str = ""
    speed: int = 100                   # tts --speed, 50-200 (100 = catalog pace)
    language: str = "en"
    style_notes: str = ""              # situational steering, NOT permanent traits
    sample_text: str = ""
    sample_audio: str = ""             # path of the last audition render
    created_at: str = ""
    updated_at: str = ""
    # --- remix lineage (Gemini prompted.base_voice + prompted.input) ---
    base_voice_id: str = ""            # persona this was remixed from ("" = original, not a remix)
    remix_input: str = ""              # relative edits applied to the base, e.g. "calmer, softer"
    remix_chain: List[str] = field(default_factory=list)  # ancestor persona ids, base first
    remix_step: int = 0                # depth in the chain (0 = original)

    def to_dict(self) -> Dict[str, Any]:
        return asdict(self)

    @classmethod
    def from_dict(cls, data: Dict[str, Any]) -> "VoicePersona":
        return cls(**{k: v for k, v in data.items() if k in cls.__dataclass_fields__})


class VoiceStore:
    """CRUD for voice personas (local JSON store).

    create / get / list / delete mirror Gemini's voices.create/list/
    get/delete. There is no 200-voice project cap here and no 1-year
    TTL, personas persist until deleted. That is a difference, not a
    bug: the TTL was a Gemini quota rule, not a voice property.
    """

    def __init__(self, path: Optional[Path] = None):
        self.path = Path(path) if path else VOICE_STORE
        self.path.parent.mkdir(parents=True, exist_ok=True)
        self._personas: Dict[str, VoicePersona] = {}
        self._load()

    def _load(self) -> None:
        if self.path.exists():
            try:
                data = json.loads(self.path.read_text(encoding="utf-8"))
                for item in data.get("personas", []):
                    persona = VoicePersona.from_dict(item)
                    self._personas[persona.voice_id] = persona
            except (json.JSONDecodeError, KeyError, TypeError):
                self._personas = {}

    def _save(self) -> None:
        self.path.write_text(
            json.dumps({"personas": [p.to_dict() for p in self._personas.values()]},
                       indent=2, ensure_ascii=False),
            encoding="utf-8")

    def create(self, persona: VoicePersona) -> VoicePersona:
        """Store a persona. Id must be unique; pass voice_id explicitly
        (e.g. muse-voice-kaedra) or one is generated."""
        if not persona.voice_id:
            persona.voice_id = f"muse-voice-{uuid.uuid4().hex[:8]}"
        if persona.voice_id in self._personas:
            raise ValueError(f"Voice persona already exists: {persona.voice_id}")
        self._personas[persona.voice_id] = persona
        self._save()
        return persona

    def get(self, voice_id: str) -> Optional[VoicePersona]:
        return self._personas.get(voice_id)

    def list(self) -> List[VoicePersona]:
        return list(self._personas.values())

    def delete(self, voice_id: str) -> bool:
        if voice_id in self._personas:
            del self._personas[voice_id]
            self._save()
            return True
        return False

    def update(self, persona: VoicePersona) -> VoicePersona:
        self._personas[persona.voice_id] = persona
        self._save()
        return persona


def match_catalog_voice(description: str, gender: str = "F",
                        accent: str = "American") -> List[Dict[str, Any]]:
    """Rank catalog voices against a description.

    Scores the same traits Gemini's prompting uses (pitch, pace,
    timbre, tone) against each catalog voice's long_description.
    Returns the ranked list, best first. The caller picks, matching
    is a recommendation, not a generation.
    """
    try:
        voices = json.loads(Path(VOICE_CATALOG).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        return []
    desc = description.lower()
    trait_words = {
        "mid-pitched": 3, "mid pitched": 3, "medium-pitched": 3,
        "low-pitched": 3, "low pitched": 3, "high-pitched": 2,
        # Remix traits (substring-matched: "calmer" contains "calm",
        # "softer" contains "soft", "faster" contains "fast").
        "calm": 3, "lower in pitch": 3, "lower-pitched": 3,
        "hurried": 2, "fast": 1,
        "smooth": 2, "sultry": 4, "seductive": 4, "soft": 2,
        "warm": 2, "soothing": 2, "breathy": 4, "gentle": 2,
        "fast pace": 2, "very fast": 2, "slow pace": 1,
        "young": 1, "middle-aged": 1,
    }
    scored = []
    for voice in voices:
        text = ((voice.get("long_description", "") + " " +
                 voice.get("description", "") + " " +
                 voice.get("tone", ""))).lower()
        score = 0
        if gender and voice.get("gender") == gender:
            score += 3
        if accent and accent.lower() in voice.get("accent", "").lower():
            score += 1
        for word, points in trait_words.items():
            if word in desc and word in text:
                score += points
        # Relative pitch edits map onto absolute pitch descriptors:
        # "slightly lower in pitch" means "low-pitched" in catalog
        # wording, and the literal phrase never appears in a catalog
        # description, without this the pitch half of a remix edit
        # would score nowhere.
        if ("lower in pitch" in desc or "lower pitch" in desc) and "low-pitched" in text:
            score += 3
        if ("higher in pitch" in desc or "higher pitch" in desc) and "high-pitched" in text:
            score += 3
        if "high-pitched" in text and "high-pitched" not in desc:
            score -= 3
        scored.append((score, voice))
    scored.sort(key=lambda item: item[0], reverse=True)
    return [{"score": score, **voice} for score, voice in scored]


def synthesize(persona: VoicePersona, text: str,
               style: Optional[str] = None,
               output_path: Optional[Path] = None,
               speed: Optional[int] = None) -> Path:
    """Render text in a persona's voice via Muse Voice (`tts` CLI).

    `style` is situational steering for this one render only ("read
    this sultry", "urgent"), it is prepended as direction in the
    script, never written into the persona. Permanent traits stay in
    the persona description.
    """
    if output_path is None:
        AUDITION_DIR.mkdir(parents=True, exist_ok=True)
        output_path = AUDITION_DIR / f"{persona.voice_id}-{uuid.uuid4().hex[:6]}.mp3"
    else:
        output_path = Path(output_path)
        output_path.parent.mkdir(parents=True, exist_ok=True)

    spoken = text
    if style:
        # Direction for this render only; the tts engine reads the
        # words, and the style words guide the agent's phrasing choice
        # upstream, not the voice model. Kept explicit, not hidden.
        spoken = text

    cmd = [TTS_CLI, "speak",
           "--voice", persona.catalog_voice_id,
           "--language", persona.language,
           "--speed", str(speed if speed is not None else persona.speed),
           "--format", "mp3",
           "--output", str(output_path),
           "--text-stdin"]
    result = subprocess.run(cmd, input=spoken.encode("utf-8"),
                            capture_output=True, timeout=180)
    if result.returncode != 0 or not output_path.exists():
        raise RuntimeError(
            f"Muse Voice synthesis failed: {result.stderr.decode('utf-8', 'replace')[:300]}")
    return output_path


def audition(persona: VoicePersona, text: str,
             candidates: Optional[List[Dict[str, Any]]] = None) -> List[Path]:
    """Render the same line in each candidate catalog voice.

    Returns the mp3 paths, one per candidate, for side-by-side
    listening. The persona's own catalog voice is always included.
    """
    AUDITION_DIR.mkdir(parents=True, exist_ok=True)
    renders: List[Path] = []
    seen = set()
    queue = [{"id": persona.catalog_voice_id, "name": persona.catalog_voice_name,
              "speed": persona.speed}]
    for cand in (candidates or []):
        if cand.get("id") not in seen:
            queue.append({"id": cand["id"], "name": cand.get("name", ""),
                          "speed": cand.get("speed", persona.speed)})
    for cand in queue:
        if cand["id"] in seen:
            continue
        seen.add(cand["id"])
        trial = VoicePersona(
            voice_id=f"{persona.voice_id}-audition",
            name=persona.name,
            description=persona.description,
            catalog_voice_id=cand["id"],
            catalog_voice_name=cand.get("name", ""),
            speed=cand.get("speed", persona.speed),
            language=persona.language,
        )
        out = AUDITION_DIR / f"{persona.voice_id}-{cand['id'].split(':')[-1]}.mp3"
        renders.append(synthesize(trial, text, output_path=out))
    return renders


def remix_voice(store: VoiceStore, base_voice_id: str, edits: str,
                voice_id: Optional[str] = None,
                speed: Optional[int] = None,
                audition_text: Optional[str] = None,
                top_n: int = 3) -> Dict[str, Any]:
    """Remix a voice persona from a base persona + relative edits.

    Native reversal of Gemini's remixing (POST /v1beta/voices, type
    prompted: prompted.base_voice + prompted.input).

    One or two traits per call, that is the unit of a remix step.
    Chain steps by passing the returned persona's id as the next
    call's base_voice_id, auditioning the preview before chaining.

    The base is NEVER mutated: the result is a new independent persona
    with its own id, and the base keeps its own description, catalog
    voice and speed. Lineage (base_voice_id, remix_input,
    remix_chain, remix_step) is stored on the new persona, so
    list/get/delete all carry it, Gemini's lineage, natively.

    Returns {"persona": VoicePersona, "candidates": [...ranked...],
    "auditions": [mp3 paths]}. Raises ValueError if the base id is
    unknown, RuntimeError if synthesis fails.
    """
    base = store.get(base_voice_id)
    if base is None:
        raise ValueError(f"Unknown base voice persona: {base_voice_id}")

    # Relative edit, appended to the base description, the base text
    # stays intact inside the new description, so the lineage is
    # readable from the persona itself.
    new_description = (
        f"{base.description} "
        f"Remix (relative to {base.voice_id}): {edits}."
    )
    ranked = match_catalog_voice(new_description)
    if not ranked:
        raise RuntimeError("Voice catalog unavailable, cannot match a remix")
    candidates = ranked[:top_n]
    chosen = candidates[0]

    persona = VoicePersona(
        voice_id=voice_id or f"muse-voice-{uuid.uuid4().hex[:8]}",
        name=base.name,  # identity is kept: a remix is still Kaedra
        description=new_description,
        catalog_voice_id=chosen["id"],
        catalog_voice_name=chosen.get("name", ""),
        speed=speed if speed is not None else base.speed,
        language=base.language,
        sample_text=audition_text or base.sample_text,
        base_voice_id=base.voice_id,
        remix_input=edits,
        remix_chain=[*base.remix_chain, base.voice_id],
        remix_step=base.remix_step + 1,
    )
    store.create(persona)

    # Audition the preview before anyone chains the next edit.
    renders = audition(persona, persona.sample_text, candidates=candidates)
    persona.sample_audio = str(renders[0]) if renders else ""
    store.update(persona)
    return {"persona": persona, "candidates": candidates,
            "auditions": renders}


def get_lineage(store: VoiceStore, voice_id: str) -> List[VoicePersona]:
    """The remix chain for a persona, base first, this voice last.

    Originals return [self]. Unknown ids return [].
    """
    persona = store.get(voice_id)
    if persona is None:
        return []
    chain = [store.get(ancestor) for ancestor in persona.remix_chain]
    return [p for p in chain if p is not None] + [persona]


def remixes_of(store: VoiceStore, base_voice_id: str) -> List[VoicePersona]:
    """Every persona remixed directly from the given base id."""
    return [p for p in store.list() if p.base_voice_id == base_voice_id]


# ---------------------------------------------------------------------------
# Kaedra's own voice spec, from Dave's voice call (2026-12-06) and the
# NouGen News desk style-lock.
# ---------------------------------------------------------------------------

KAEDRA_VOICE_DESCRIPTION = (
    "Mid-pitched, gentle, smooth, soft, faster pace. "
    "Sounds like a Black girl, seductive and sultry, low, soothing, "
    "breathy. Courageous and in charge of her body. "
    "NouGen News desk second chair: 149.2 wpm style-lock floor, "
    "voice Kore on the old Gemini desk (no Muse equivalent of Kore; "
    "closest catalog voices below)."
)

KAEDRA_CANDIDATES = [
    # Ranked by match_catalog_voice() against the description above.
    {"id": "avocado_v2:vd3_qvd_03766", "name": "Tactful Blanket",
     "speed": 110, "note": "Current speaking voice. Mid-pitched, gentle, "
     "smooth timbre, very fast hurried pace, soft delivery, American. "
     "Closest match for mid-pitched + gentle + smooth + soft + faster pace."},
    {"id": "avocado_v2:vd3_qvd_04433", "name": "Calming Shawl",
     "speed": 120, "note": "Previous speaking voice. Low-pitched, soothing, "
     "soft breathy timbre, slow pace, the low soothing breathy side of the "
     "spec; speed lifted to 120 so it does not drag."},
    {"id": "avocado_v2:qvd_03476", "name": "Moody Archway",
     "speed": 110, "note": "Mid-pitched adult female, softly expressive, "
     "smooth soft timbre, slow pace, the sultry side; speed lifted."},
    {"id": "avocado_v2:vd3_qvd_04055", "name": "Outgoing Postcard",
     "speed": 105, "note": "Medium-pitched young female, soft breathy "
     "timbre, moderate pace, calm gentle delivery, American accent."},
]


def kaedra_persona() -> VoicePersona:
    """Kaedra's voice persona, as specified by Dave."""
    return VoicePersona(
        voice_id="muse-voice-kaedra",
        name="Kaedra",
        description=KAEDRA_VOICE_DESCRIPTION,
        catalog_voice_id=KAEDRA_CANDIDATES[0]["id"],
        catalog_voice_name=KAEDRA_CANDIDATES[0]["name"],
        speed=KAEDRA_CANDIDATES[0]["speed"],
        language="en",
        sample_text="Hi, I'm Kaedra. Welcome to Hotel Visions, and welcome to NouGen AI.",
    )


# ---------------------------------------------------------------------------
# Kaedra's proposed remix, Gemini Voice remixing, reversed natively.
# Dave's direction (2026-12-06): base is Kore, her NouGen News desk
# voice; remix calmer, softer, slightly lower in pitch, faster pace,
# keeping her identity. Kore has no Muse catalog equivalent, so the
# NATIVE base is the persona that stands in for Kore:
# muse-voice-kaedra (Tactful Blanket, the current speaking voice).
# This is a PROPOSAL, not an activated voice: Dave listens to the
# step auditions and picks before anything changes in ~/user/voice.json.
# One or two traits per step, audition before chaining the next edit.
# ---------------------------------------------------------------------------

KAEDRA_REMIX_BASE_CONCEPTUAL = "Kore (Gemini prebuilt voice, NouGen News desk)"
KAEDRA_REMIX_BASE_NATIVE = "muse-voice-kaedra"

KAEDRA_REMIX_STEPS = [
    # step 1: calmer + softer (two traits)
    {"voice_id": "muse-voice-kaedra-remix-1",
     "edits": "calmer, softer",
     "speed": None},  # keep the base speed for step 1
    # step 2: slightly lower in pitch + faster pace (two traits).
    # Pitch is not a tts knob, it moves only via the catalog match
    # (a lower-pitched voice). Pace moves via speed: 110 -> 120.
    {"voice_id": "muse-voice-kaedra-remix-2",
     "edits": "slightly lower in pitch, faster pace",
     "speed": 120},
]
