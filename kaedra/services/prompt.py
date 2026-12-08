"""
KAEDRA — Prompt Service (Muse Native).

Handles LLM interactions with the Muse Native client
(kaedra/core/muse_native.py). No Google / Vertex AI / Gemini calls.
Integrates the Smart Router for dual-brain (Flash + Pro) orchestration —
both brains now run on the same native engine; the routing labels and
thinking levels are preserved, the engine underneath is one free lane.
"""

import time
import asyncio
from typing import Optional, Generator, Dict, Any, List
from dataclasses import dataclass

from kaedra.core.muse_native import (
    get_muse_client,
    types,
    MODEL_NAME,
    CHAT_MODEL,
    EMBED_MODEL,
)
from kaedra.core.config import MODELS, PROJECT_ID, DEFAULT_MODEL


@dataclass
class PromptResult:
    """Result from a prompt generation."""
    text: str
    model: str
    latency_ms: float
    grounded: bool = False
    thoughts: Optional[str] = None
    metadata: Optional[Dict] = None


class PromptService:
    """
    Manages LLM prompt generation with Smart Routing.

    Features:
    - Dual-Brain Architecture (Flash fast, Pro deep) — labels kept, one engine
    - Automatic scaling based on query complexity (Smart Router)
    - Thinking Level Support (Minimal, High)
    - No search grounding: the old Google Search tool is gone. Grounding
      is False unless a caller supplies grounded context itself.
    """

    DEEP_THINKING_KEYWORDS = [
        "research", "analyze", "deep dive", "review", "debug",
        "check this code", "plan", "strategy", "step by step",
        "break down", "compare", "evaluate", "investigate", "explain why"
    ]

    def __init__(self,
                 model_key: str = DEFAULT_MODEL,
                 project: str = PROJECT_ID,
                 location: str = "local",
                 enable_grounding: bool = False):
        """Initialize with Muse Native settings."""
        self.project = project
        self.location = location
        self.enable_grounding = False  # No Google Search grounding natively.
        self._default_model_key = model_key
        self._client = None

    def _ensure_client(self):
        """Idempotent client initialization — always succeeds, no creds."""
        if self._client:
            return
        try:
            self._client = get_muse_client()
        except Exception as e:
            print(f"[!] PromptService: Muse Native client init failed: {e}")
            self._client = None

    @property
    def client(self):
        """Lazy-loaded Muse Native client."""
        if not self._client:
            self._ensure_client()
        return self._client

    def __getstate__(self):
        """Exclude client from pickling to avoid thread lock errors."""
        state = self.__dict__.copy()
        if "_client" in state:
            del state["_client"]
        return state

    def __setstate__(self, state):
        """Restore state and re-init client lazily."""
        self.__dict__.update(state)
        self._client = None

    def needs_deep_thinking(self, query: str) -> bool:
        """Detect if query requires Pro reasoning."""
        q_lower = query.lower()
        return any(kw in q_lower for kw in self.DEEP_THINKING_KEYWORDS)

    def _get_config(self, thinking_level: str = "high", media_resolution: str = "media_resolution_high", response_schema: Any = None) -> Any:
        """Build standard generation config (Muse Native types)."""
        config = types.GenerateContentConfig(
            temperature=1.0,
            tools=None,  # No Google Search grounding tool natively.
            thinking_config=types.ThinkingConfig(thinking_level=thinking_level, include_thoughts=True)
        )
        if response_schema:
            config.response_mime_type = "application/json"
            config.response_schema = response_schema
            config.thinking_config.thinking_level = "high"
        return config

    def generate(self,
                 prompt: str,
                 model_key: str = None,
                 system_instruction: str = None,
                 temperature: float = 1.0,
                 max_tokens: int = 4096,
                 response_schema: Dict = None,
                 response_mime_type: str = None) -> PromptResult:
        """Synchronous generation with Smart Routing."""
        return asyncio.run(self.generate_async(
            prompt, model_key, system_instruction,
            temperature, max_tokens, response_schema, response_mime_type
        ))

    async def generate_async(self,
                             prompt: str,
                             model_key: str = None,
                             system_instruction: str = None,
                             temperature: float = 1.0,
                             max_tokens: int = 4096,
                             response_schema: Dict = None,
                             response_mime_type: str = None,
                             thinking_level: Optional[str] = None) -> PromptResult:
        """Async generation with Smart Router logic."""
        if not self.client:
            await asyncio.to_thread(self._ensure_client)
            if not self._client:
                return PromptResult("[!] Muse Native client initialization failed", "N/A", 0)

        # 1. Smart Routing Logic
        target_model_key = model_key or self._default_model_key
        actual_thinking_level = thinking_level or "low"

        # Automatic Scale-up
        if not model_key and not thinking_level and self.needs_deep_thinking(prompt):
            target_model_key = "pro"
            actual_thinking_level = "high"
            print("[*] Smart Router: Escalating to Pro (High Thinking)")
        elif target_model_key == "flash" and not thinking_level and not self.needs_deep_thinking(prompt):
            actual_thinking_level = "minimal"

        model_id = MODELS.get(target_model_key, MODELS[DEFAULT_MODEL])

        # 2. Build Config
        gen_config = self._get_config(actual_thinking_level)
        gen_config.temperature = 1.0
        gen_config.max_output_tokens = max_tokens
        gen_config.system_instruction = system_instruction

        if response_schema:
            gen_config.response_schema = response_schema
            gen_config.response_mime_type = "application/json"
        elif response_mime_type:
            gen_config.response_mime_type = response_mime_type

        # 3. Execution
        start_time = time.time()
        try:
            response = await self.client.aio.models.generate_content(
                model=model_id,
                contents=prompt,
                config=gen_config
            )

            latency = (time.time() - start_time) * 1000

            final_text = ""
            thoughts = ""

            if response.candidates and response.candidates[0].content:
                for part in response.candidates[0].content.parts:
                    if getattr(part, "thought", False):
                        thoughts += part.text or ""
                    elif getattr(part, "text", None):
                        final_text += part.text

            return PromptResult(
                text=final_text or response.text,
                model=MODEL_NAME,
                latency_ms=latency,
                grounded=False,
                thoughts=thoughts if thoughts else None
            )
        except Exception as e:
            latency = (time.time() - start_time) * 1000
            print(f"[!] Generation failed: {e}")
            return PromptResult(f"[ERROR] {e}", MODEL_NAME, latency, metadata={"error": str(e)})

    def generate_stream(self,
                        prompt: str,
                        model_key: str = None,
                        system_instruction: str = None) -> Generator[str, None, None]:
        """Generator for streaming responses (Sync wrapper for aio)."""
        raise NotImplementedError("Use generate_async_stream instead.")

    async def generate_async_stream(self, prompt: str, model_key: str = None, system_instruction: str = None):
        """True async stream handling."""
        target_model_key = model_key or self._default_model_key
        thinking_level = "minimal"
        if not model_key and self.needs_deep_thinking(prompt):
            target_model_key = "pro"
            thinking_level = "high"

        model_id = MODELS.get(target_model_key, MODELS[DEFAULT_MODEL])
        config = self._get_config(thinking_level)
        config.system_instruction = system_instruction

        return await self.client.aio.models.generate_content_stream(
            model=model_id,
            contents=prompt,
            config=config
        )

    async def embed_async(self, text: str, model: str = "muse-native/nomic-embed-text", dimension: Optional[int] = None, task_type: Optional[str] = None, title: Optional[str] = None) -> List[float]:
        """Async version of embed."""
        return await asyncio.to_thread(self.embed, text, model, dimension, task_type, title)

    async def embed_batch_async(self, texts: List[str], model: str = "muse-native/nomic-embed-text", dimension: Optional[int] = None, task_type: Optional[str] = None) -> List[List[float]]:
        """Batch embedding generation (native nomic-embed-text, 768d)."""
        cleaned_texts = [t.strip() for t in texts if t.strip()]
        if not cleaned_texts:
            return []
        if not self.client:
            return []
        try:
            response = await asyncio.to_thread(
                self.client.models.embed_content,
                model=model,
                contents=cleaned_texts,
                config={}
            )
            return [e.values for e in response.embeddings]
        except Exception as e:
            print(f"[!] Batch embedding failed: {e}")
            return []

    def embed(self, text: str, model: str = "muse-native/nomic-embed-text", dimension: Optional[int] = None, task_type: Optional[str] = None, title: Optional[str] = None) -> List[float]:
        """Generate embeddings with the native embed model (768d)."""
        if not text or not text.strip():
            return []
        if not self.client:
            return []
        try:
            response = self.client.models.embed_content(
                model=model,
                contents=text.strip(),
                config={}
            )
            return response.embeddings[0].values
        except Exception as e:
            print(f"[!] Embedding error: {e}")
            return []
