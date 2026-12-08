"""
KAEDRA, Muse Native model client.

Replaces every google-genai / Vertex AI / Gemini call in this repo.

What "Muse Native" means on this box, stated plainly:
  * The Muse agent runtime itself is powered by Muse Spark 1.3, but no
    Muse Spark HTTP endpoint is exposed to server code on this VM, there
    is nothing to call at http://127.0.0.1:<port> for Spark, and no
    Spark API key/credential exists here.
  * The native model engine available to this server is the local free
    lane already on the box: Ollama at http://127.0.0.1:11434
    (Rule 0.12, 99/1 Free-Lane Mandate). Chat runs on a local model
    (default gemma3:1b), embeddings on nomic-embed-text (768d).
  * So this module is honest about what it is: model name
    "muse-native/<ollama-model>", engine "ollama", provider "muse-native".
    It never calls a Google endpoint, never imports google-genai, and
    needs no GCP credentials, service account, or ADC.
  * If/when the Muse runtime exposes a Spark endpoint, swap
    _chat_once()/_chat_stream() to point at it and update MODEL_NAME,
    every call site in the repo goes through this one module, so the
    swap is a single-file change.

Public surface deliberately mirrors the google-genai client shape the
repo was written against, so call sites change import + constructor
only:
    client = get_muse_client()
    client.models.generate_content(model=..., contents=..., config=...)
    client.models.embed_content(model=..., contents=..., config=...)
    client.aio.models.generate_content(...) / generate_content_stream(...)
    client.models.generate_images(...)  -> MuseNativeUnavailable
    client.models.generate_videos(...)  -> MuseNativeUnavailable
    from kaedra.core.muse_native import types   # Part/Content/GenerateContentConfig/...
"""

import asyncio
import http.client
import json
import os
import time
import urllib.parse
from dataclasses import dataclass, field
from typing import Any, AsyncIterator, Dict, List, Optional

# ---------------------------------------------------------------------------
# Engine configuration (env-overridable, no secrets involved)
# ---------------------------------------------------------------------------

OLLAMA_URL = os.getenv("MUSE_NATIVE_OLLAMA_URL", "http://127.0.0.1:11434")
CHAT_MODEL = os.getenv("MUSE_NATIVE_CHAT_MODEL", "gemma3:1b")
EMBED_MODEL = os.getenv("MUSE_NATIVE_EMBED_MODEL", "nomic-embed-text")
# The name the API reports for the model. Honest label: Muse Native
# runtime, local Ollama engine. NOT "gemini-*" and NOT "Muse Spark 1.3"
# (Spark powers the Muse agent runtime, not this server process).
MODEL_NAME = f"muse-native/{CHAT_MODEL}"
PROVIDER = "muse-native"
ENGINE = "ollama"

# Legacy Gemini model ids -> Muse Native model. Every old id maps to the
# local chat engine; "pro" keeps its deep-thinking label in routing, but
# it is the same engine underneath (documented, not hidden).
LEGACY_MODEL_MAP = {
    "gemini-3-pro-preview": CHAT_MODEL,
    "gemini-3-flash-preview": CHAT_MODEL,
    "gemini-3-pro-image-preview": CHAT_MODEL,
    "gemini-2.5-pro": CHAT_MODEL,
    "gemini-2.5-flash": CHAT_MODEL,
    "gemini-2.5-flash-lite": CHAT_MODEL,
    "gemini-2.5-flash-preview-09-2025": CHAT_MODEL,
    "gemini-2.5-flash-lite-preview-09-2025": CHAT_MODEL,
    "gemini-2.5-flash-image": CHAT_MODEL,
    "gemini-2.0-flash-001": CHAT_MODEL,
    "gemini-2.0-flash-lite-001": CHAT_MODEL,
    "gemma-3-27b-it": CHAT_MODEL,
    "gemma-3-12b-it": CHAT_MODEL,
    "gemma-3-4b-it": CHAT_MODEL,
    "gemma-3-1b-it": CHAT_MODEL,
    "publishers/google/models/gemma-3-27b-it": CHAT_MODEL,
    "publishers/google/models/gemma-3-12b-it": CHAT_MODEL,
    "publishers/google/models/gemma-3-4b-it": CHAT_MODEL,
    "publishers/google/models/gemma-3-1b-it": CHAT_MODEL,
    "text-embedding-004": EMBED_MODEL,
    "gemini-embedding-001": EMBED_MODEL,
    "multimodalembedding@001": EMBED_MODEL,
}


def map_model(model_id: Optional[str]) -> str:
    """Map any legacy model id to the Muse Native chat model."""
    if not model_id:
        return CHAT_MODEL
    if model_id in LEGACY_MODEL_MAP:
        return LEGACY_MODEL_MAP[model_id]
    # Publisher / MaaS ids and anything else: same native engine.
    return CHAT_MODEL


def map_embed_model(model_id: Optional[str]) -> str:
    """Map any legacy embedding model id to the native embed model."""
    if not model_id:
        return EMBED_MODEL
    if model_id in LEGACY_MODEL_MAP and "embed" in model_id:
        return LEGACY_MODEL_MAP[model_id]
    return EMBED_MODEL


class MuseNativeUnavailable(Exception):
    """Raised when a capability has no Muse Native equivalent on this box.

    This is a deliberate, honest failure, the old Google capability is
    gone and nothing is faked in its place.
    """


# ---------------------------------------------------------------------------
# google-genai-compatible data types (local, no Google SDK)
# ---------------------------------------------------------------------------

@dataclass
class Part:
    text: Optional[str] = None
    thought: bool = False
    inline_data: Optional[Dict[str, Any]] = None
    mime_type: Optional[str] = None
    data: Optional[bytes] = None

    @classmethod
    def from_text(cls, text: str) -> "Part":
        return cls(text=text)

    @classmethod
    def from_bytes(cls, data: bytes, mime_type: str = "application/octet-stream") -> "Part":
        return cls(data=data, mime_type=mime_type, inline_data={"mime_type": mime_type})


@dataclass
class Content:
    parts: List[Part] = field(default_factory=list)
    role: str = "user"


@dataclass
class ThinkingConfig:
    thinking_level: str = "minimal"
    include_thoughts: bool = False


@dataclass
class GenerateContentConfig:
    temperature: float = 1.0
    tools: Optional[List[Any]] = None
    thinking_config: Optional[ThinkingConfig] = None
    system_instruction: Optional[Any] = None
    response_mime_type: Optional[str] = None
    response_schema: Optional[Any] = None
    max_output_tokens: Optional[int] = None
    top_p: Optional[float] = None
    top_k: Optional[int] = None

    def __init__(self, temperature: float = 1.0, tools=None, thinking_config=None,
                 system_instruction=None, response_mime_type=None,
                 response_schema=None, max_output_tokens=None, **kwargs):
        self.temperature = temperature
        self.tools = tools
        self.thinking_config = thinking_config
        self.system_instruction = system_instruction
        self.response_mime_type = response_mime_type
        self.response_schema = response_schema
        self.max_output_tokens = max_output_tokens
        for key, value in kwargs.items():
            setattr(self, key, value)


@dataclass
class GoogleSearch:
    """Stub kept so code that builds a search tool does not crash.

    Native grounding (web search) is provided by kaedra.core.muse_tools,
    not by the model. This object carries no behaviour.
    """


@dataclass
class Tool:
    google_search: Optional[Any] = None
    function_declarations: Optional[List[Any]] = None


# Voice / speech config stubs (used by TTS code that builds them).
@dataclass
class PrebuiltVoiceConfig:
    voice_name: str = "Kore"


@dataclass
class VoiceConfig:
    prebuilt_voice_config: Optional[PrebuiltVoiceConfig] = None


@dataclass
class SpeakerVoiceConfig:
    speaker: str = ""
    voice_config: Optional[VoiceConfig] = None


@dataclass
class MultiSpeakerVoiceConfig:
    speaker_voice_configs: List[SpeakerVoiceConfig] = field(default_factory=list)


@dataclass
class SpeechConfig:
    voice_config: Optional[VoiceConfig] = None
    multi_speaker_voice_config: Optional[MultiSpeakerVoiceConfig] = None


# Image / video generation config stubs (accepted, then refused honestly
# by generate_images/generate_videos, no native equivalent on this box).
@dataclass
class GenerateImagesConfig:
    number_of_images: int = 1
    aspect_ratio: Optional[str] = None
    output_mime_type: str = "image/png"


@dataclass
class GenerateVideosConfig:
    number_of_videos: int = 1
    aspect_ratio: Optional[str] = None
    duration_seconds: Optional[int] = None
    person_generation: Optional[str] = None


@dataclass
class WeightedPrompt:
    text: str = ""
    weight: float = 1.0


@dataclass
class VideoGenerationReferenceImage:
    image: Optional[Any] = None
    reference_type: Optional[str] = None


# Cached-content config stubs (accepted and ignored, no native cache API).
@dataclass
class CreateCachedContentConfig:
    model: Optional[str] = None
    contents: Optional[Any] = None
    system_instruction: Optional[Any] = None
    ttl: Optional[str] = None


@dataclass
class UpdateCachedContentConfig:
    ttl: Optional[str] = None


@dataclass
class AutomaticFunctionCallingConfig:
    disable: bool = False


@dataclass
class FunctionResponse:
    name: str = ""
    response: Optional[Dict[str, Any]] = None


@dataclass
class GenerateContentResponse:
    """Mimics google-genai GenerateContentResponse (subset the repo uses)."""
    text: str = ""
    candidates: List[Any] = field(default_factory=list)
    usage_metadata: Optional[Dict[str, Any]] = None
    model_version: str = MODEL_NAME

    def __init__(self, text: str = "", candidates=None, usage_metadata=None,
                 model_version: str = MODEL_NAME, **kwargs):
        self.text = text
        self.candidates = candidates if candidates is not None else []
        self.usage_metadata = usage_metadata
        self.model_version = model_version
        if not self.candidates and text:
            self.candidates = [Candidate(content=Content(parts=[Part(text=text)], role="model"))]


@dataclass
class Candidate:
    content: Optional[Content] = None
    finish_reason: str = "STOP"


class _TypesNamespace:
    """Namespace so `from kaedra.core.muse_native import types` works and
    `types.Part`, `types.GenerateContentConfig`, etc. all resolve."""

    Part = Part
    Content = Content
    ThinkingConfig = ThinkingConfig
    GenerateContentConfig = GenerateContentConfig
    GenerateContentResponse = GenerateContentResponse
    GoogleSearch = GoogleSearch
    Tool = Tool
    PrebuiltVoiceConfig = PrebuiltVoiceConfig
    VoiceConfig = VoiceConfig
    SpeakerVoiceConfig = SpeakerVoiceConfig
    MultiSpeakerVoiceConfig = MultiSpeakerVoiceConfig
    SpeechConfig = SpeechConfig
    GenerateImagesConfig = GenerateImagesConfig
    GenerateVideosConfig = GenerateVideosConfig
    WeightedPrompt = WeightedPrompt
    VideoGenerationReferenceImage = VideoGenerationReferenceImage
    CreateCachedContentConfig = CreateCachedContentConfig
    UpdateCachedContentConfig = UpdateCachedContentConfig
    AutomaticFunctionCallingConfig = AutomaticFunctionCallingConfig
    FunctionResponse = FunctionResponse
    Candidate = Candidate

    @staticmethod
    def guess_type(path: str):
        import mimetypes
        mime, _ = mimetypes.guess_type(path)
        return mime or "application/octet-stream"


types = _TypesNamespace()


# ---------------------------------------------------------------------------
# Ollama transport (raw http.client: no proxy env parsing, no httpx)
# ---------------------------------------------------------------------------

def _ollama_request(path: str, payload: Dict[str, Any], timeout: int = 300) -> Dict[str, Any]:
    parsed = urllib.parse.urlparse(OLLAMA_URL)
    conn = http.client.HTTPConnection(parsed.hostname or "127.0.0.1",
                                      parsed.port or 11434, timeout=timeout)
    try:
        conn.request("POST", path, body=json.dumps(payload),
                     headers={"Content-Type": "application/json"})
        resp = conn.getresponse()
        raw = resp.read()
        if resp.status != 200:
            raise RuntimeError(f"Ollama {path} HTTP {resp.status}: {raw[:300]!r}")
        return json.loads(raw.decode("utf-8"))
    finally:
        conn.close()


def _ollama_stream(path: str, payload: Dict[str, Any]):
    """Yield parsed JSON lines from a streaming Ollama endpoint."""
    parsed = urllib.parse.urlparse(OLLAMA_URL)
    conn = http.client.HTTPConnection(parsed.hostname or "127.0.0.1",
                                      parsed.port or 11434, timeout=300)
    try:
        payload = dict(payload, stream=True)
        conn.request("POST", path, body=json.dumps(payload),
                     headers={"Content-Type": "application/json"})
        resp = conn.getresponse()
        if resp.status != 200:
            raise RuntimeError(f"Ollama {path} HTTP {resp.status}: {resp.read()[:300]!r}")
        buf = b""
        while True:
            chunk = resp.read1(4096) if hasattr(resp, "read1") else resp.read(4096)
            if not chunk:
                break
            buf += chunk
            while b"\n" in buf:
                line, buf = buf.split(b"\n", 1)
                line = line.strip()
                if line:
                    yield json.loads(line.decode("utf-8"))
        if buf.strip():
            yield json.loads(buf.decode("utf-8"))
    finally:
        conn.close()


# ---------------------------------------------------------------------------
# Content normalisation (str / Part / Content / list -> chat messages)
# ---------------------------------------------------------------------------

def _part_text(part: Any) -> str:
    if part is None:
        return ""
    if isinstance(part, str):
        return part
    if isinstance(part, Part):
        if part.text:
            return part.text
        if part.data:
            return f"[binary part: {part.mime_type or 'application/octet-stream'}, " \
                   f"{len(part.data)} bytes, audio/image input is not supported " \
                   f"by the native text engine and was skipped]"
        return ""
    if isinstance(part, dict):
        return str(part.get("text", "") or "")
    return str(getattr(part, "text", "") or "")


def _contents_to_messages(contents: Any, system_instruction: Any = None) -> List[Dict[str, str]]:
    messages: List[Dict[str, str]] = []
    system_text = ""
    if system_instruction:
        if isinstance(system_instruction, str):
            system_text = system_instruction
        elif isinstance(system_instruction, (list, tuple)):
            system_text = "\n".join(_part_text(p) for p in system_instruction)
        else:
            system_text = _part_text(system_instruction) or str(system_instruction)
    if system_text:
        messages.append({"role": "system", "content": system_text})

    def add(role: str, text: str):
        if text:
            messages.append({"role": role, "content": text})

    if contents is None:
        return messages
    if isinstance(contents, str):
        add("user", contents)
        return messages
    if isinstance(contents, Part):
        add("user", _part_text(contents))
        return messages
    if isinstance(contents, Content):
        add(contents.role or "user", "\n".join(_part_text(p) for p in contents.parts))
        return messages
    if isinstance(contents, (list, tuple)):
        for item in contents:
            if isinstance(item, Content):
                add(item.role or "user", "\n".join(_part_text(p) for p in item.parts))
            elif isinstance(item, Part):
                add("user", _part_text(item))
            elif isinstance(item, str):
                add("user", item)
            elif isinstance(item, dict):
                role = item.get("role", "user")
                parts = item.get("parts", [])
                if isinstance(parts, str):
                    add(role, parts)
                else:
                    add(role, "\n".join(_part_text(p) for p in parts))
            else:
                add("user", str(item))
        return messages
    add("user", str(contents))
    return messages


def _config_system_instruction(config: Any) -> Any:
    if config is None:
        return None
    return getattr(config, "system_instruction", None)


def _config_temperature(config: Any) -> float:
    if config is None:
        return 0.8
    temp = getattr(config, "temperature", 1.0)
    try:
        return max(0.0, min(2.0, float(temp)))
    except (TypeError, ValueError):
        return 0.8


def _config_max_tokens(config: Any) -> Optional[int]:
    if config is None:
        return None
    return getattr(config, "max_output_tokens", None)


def _config_json_mode(config: Any) -> bool:
    if config is None:
        return False
    return getattr(config, "response_mime_type", None) == "application/json"


# ---------------------------------------------------------------------------
# The client
# ---------------------------------------------------------------------------

def _chat_once(messages: List[Dict[str, str]], config: Any = None,
               model: Optional[str] = None) -> GenerateContentResponse:
    payload: Dict[str, Any] = {
        "model": map_model(model),
        "messages": messages,
        "stream": False,
        "options": {"temperature": _config_temperature(config)},
    }
    max_tokens = _config_max_tokens(config)
    if max_tokens:
        payload["options"]["num_predict"] = int(max_tokens)
    if _config_json_mode(config):
        payload["format"] = "json"
    started = time.time()
    data = _ollama_request("/api/chat", payload)
    text = (data.get("message") or {}).get("content", "") or ""
    usage = {
        "prompt_token_count": data.get("prompt_eval_count"),
        "candidates_token_count": data.get("eval_count"),
        "total_token_count": (data.get("prompt_eval_count") or 0) + (data.get("eval_count") or 0),
        "latency_ms": int((time.time() - started) * 1000),
        "model": MODEL_NAME,
    }
    return GenerateContentResponse(text=text, usage_metadata=usage, model_version=MODEL_NAME)


async def _chat_once_async(messages, config=None, model=None) -> GenerateContentResponse:
    return await asyncio.to_thread(_chat_once, messages, config, model)


async def _chat_stream_async(messages, config=None, model=None) -> AsyncIterator[GenerateContentResponse]:
    payload: Dict[str, Any] = {
        "model": map_model(model),
        "messages": messages,
        "options": {"temperature": _config_temperature(config)},
    }
    max_tokens = _config_max_tokens(config)
    if max_tokens:
        payload["options"]["num_predict"] = int(max_tokens)
    if _config_json_mode(config):
        payload["format"] = "json"

    def _run():
        full = ""
        for event in _ollama_stream("/api/chat", payload):
            piece = (event.get("message") or {}).get("content", "") or ""
            if piece:
                full += piece
                yield GenerateContentResponse(text=piece)
        return full

    # Stream in a thread and re-yield chunks to the async caller.
    queue: asyncio.Queue = asyncio.Queue()

    def _producer():
        try:
            for chunk in _run():
                queue.put_nowait(chunk)
        except Exception as exc:  # pylint: disable=broad-exception-caught
            queue.put_nowait(exc)
        finally:
            queue.put_nowait(None)

    loop = asyncio.get_running_loop()
    loop.run_in_executor(None, _producer)
    while True:
        item = await queue.get()
        if item is None:
            break
        if isinstance(item, Exception):
            raise item
        yield item


class _Models:
    """Sync model surface: generate_content / embed_content / images / videos."""

    def generate_content(self, model=None, contents=None, config=None, **kwargs) -> GenerateContentResponse:
        messages = _contents_to_messages(contents, _config_system_instruction(config))
        return _chat_once(messages, config=config, model=model)

    def embed_content(self, model=None, contents=None, config=None, **kwargs):
        texts = contents if isinstance(contents, list) else [contents]
        texts = [t if isinstance(t, str) else _part_text(t) for t in texts]
        embeddings = []
        for text in texts:
            data = _ollama_request("/api/embeddings",
                                   {"model": map_embed_model(model), "prompt": text or " "})
            embeddings.append(_Embedding(values=data.get("embedding", [])))
        return _EmbedResponse(embeddings=embeddings)

    def generate_images(self, *args, **kwargs):
        raise MuseNativeUnavailable(
            "Image generation has no Muse Native equivalent on this box: "
            "the old Imagen path is removed and nothing is faked in its place. "
            "Muse Image exists as a service but is not callable from this server."
        )

    def generate_videos(self, *args, **kwargs):
        raise MuseNativeUnavailable(
            "Video generation has no Muse Native equivalent on this box: "
            "the old Veo path is removed and nothing is faked in its place."
        )


@dataclass
class _Embedding:
    values: List[float] = field(default_factory=list)


@dataclass
class _EmbedResponse:
    embeddings: List[_Embedding] = field(default_factory=list)


class _AsyncModels:
    """Async model surface used by PromptService / StoryEngine / agents."""

    async def generate_content(self, model=None, contents=None, config=None, **kwargs) -> GenerateContentResponse:
        messages = _contents_to_messages(contents, _config_system_instruction(config))
        return await _chat_once_async(messages, config=config, model=model)

    async def generate_content_stream(self, model=None, contents=None, config=None, **kwargs):
        messages = _contents_to_messages(contents, _config_system_instruction(config))
        async for chunk in _chat_stream_async(messages, config=config, model=model):
            yield chunk

    async def embed_content(self, model=None, contents=None, config=None, **kwargs):
        return await asyncio.to_thread(_Models().embed_content, model, contents, config)

    def generate_images(self, *args, **kwargs):
        raise MuseNativeUnavailable("Image generation has no Muse Native equivalent on this box.")

    def generate_videos(self, *args, **kwargs):
        raise MuseNativeUnavailable("Video generation has no Muse Native equivalent on this box.")


class _AsyncClient:
    def __init__(self, parent: "MuseNativeClient"):
        self.models = _AsyncModels()
        self.live = _LiveStub()


class _LiveStub:
    """Lyria / live-music sessions have no native equivalent."""

    @property
    def music(self):
        raise MuseNativeUnavailable(
            "Live music generation (Lyria) has no Muse Native equivalent on this box."
        )


class MuseNativeClient:
    """Drop-in replacement for google.genai.Client for this repo."""

    def __init__(self, *args, **kwargs):
        # Accept (and ignore) the old constructor kwargs: vertexai=,
        # project=, location=, api_key=, the native client needs none of them.
        self.models = _Models()
        self.aio = _AsyncClient(self)
        self.model_name = MODEL_NAME
        self.provider = PROVIDER
        self.engine = ENGINE

    def __repr__(self):  # pragma: no cover - debugging aid
        return f"MuseNativeClient(provider={PROVIDER!r}, engine={ENGINE!r}, model={MODEL_NAME!r})"


# Backwards-compatible alias: old code called it genai.Client.
Client = MuseNativeClient

_SHARED_CLIENT: Optional[MuseNativeClient] = None


def get_muse_client() -> MuseNativeClient:
    """Return the shared Muse Native client (never None, needs no creds)."""
    global _SHARED_CLIENT
    if _SHARED_CLIENT is None:
        _SHARED_CLIENT = MuseNativeClient()
    return _SHARED_CLIENT


# Old name kept as an alias so any missed call site still works.
get_gemini_client = get_muse_client


def health_check() -> Dict[str, Any]:
    """Check the native engine is reachable. Returns a status dict."""
    # /api/tags is a GET endpoint.
    try:
        parsed = urllib.parse.urlparse(OLLAMA_URL)
        conn = http.client.HTTPConnection(parsed.hostname or "127.0.0.1",
                                          parsed.port or 11434, timeout=10)
        try:
            conn.request("GET", "/api/tags")
            resp = conn.getresponse()
            body = json.loads(resp.read().decode("utf-8"))
            names = [m.get("name") for m in body.get("models", [])]
            return {"ok": resp.status == 200, "provider": PROVIDER, "engine": ENGINE,
                    "chat_model": CHAT_MODEL, "embed_model": EMBED_MODEL,
                    "ollama_models": names,
                    "chat_model_present": any(n.startswith(CHAT_MODEL) for n in names),
                    "embed_model_present": any(n.startswith(EMBED_MODEL) for n in names)}
        finally:
            conn.close()
    except Exception as exc:  # pylint: disable=broad-exception-caught
        return {"ok": False, "provider": PROVIDER, "engine": ENGINE, "error": str(exc)}
