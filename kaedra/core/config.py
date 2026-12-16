"""
KAEDRA v0.0.6 - Configuration
Centralized configuration for all modules.
"""

import os
from pathlib import Path
try:
    from dotenv import load_dotenv
    load_dotenv(override=True)
except ImportError:
    pass

from kaedra.core.muse_native import (
    get_muse_client as _get_muse_client,
    MODEL_NAME, PROVIDER, ENGINE,
)

try:
    from kaedra.story.ui import log
except ImportError:
    log = None

# ══════════════════════════════════════════════════════════════════════════════
# MUSE NATIVE CONFIGURATION
# No GCP project, no Vertex AI, no service account, no ADC. The model
# lives on this box (see kaedra/core/muse_native.py).
# ══════════════════════════════════════════════════════════════════════════════

PROJECT_ID = os.getenv("MUSE_NATIVE_PROJECT", "muse-native")
LOCATION = os.getenv("MUSE_NATIVE_LOCATION", "local")
MODEL_LOCATION = "local"

# --- SHARED MUSE NATIVE CLIENT ---

def get_muse_client():
    """Returns the shared Muse Native client instance."""
    return _get_muse_client()


def get_gemini_client():
    """Backwards-compatible alias — returns the Muse Native client."""
    return _get_muse_client()

# Local agent identity (was a GCP Reasoning Engine resource name — removed).
AGENT_RESOURCE_NAME = os.getenv(
    "KAEDRA_AGENT_RESOURCE",
    "muse-native://kaedra/shadow-tactician"
)

# ══════════════════════════════════════════════════════════════════════════════
# LIFX SMART LIGHTS CONFIGURATION
# ══════════════════════════════════════════════════════════════════════════════

LIFX_TOKEN = os.getenv("LIFX_TOKEN", "")
NOTION_TOKEN = os.getenv("NOTION_TOKEN", "")

def validate_config():
    """Validates essential configuration and logs status."""
    status = []
    if NOTION_TOKEN:
        status.append("[green]📓 Notion[/]")
    else:
        status.append("[red]📓 Notion (Missing)[/]")

    if LIFX_TOKEN:
        status.append("[green]💡 LIFX[/]")
    else:
        status.append("[yellow]💡 LIFX (Missing)[/]")

    if PROJECT_ID:
        status.append("[green]🧠 Muse Native[/]")
    else:
        status.append("[red]🧠 Muse Native (Check config)[/]")

    if log:
        log.info(f"System Check: {' | '.join(status)}")

# ══════════════════════════════════════════════════════════════════════════════
# INVOICE SERVICE CONFIGURATION (Stripe + Square)
# ══════════════════════════════════════════════════════════════════════════════

STRIPE_SECRET_KEY = os.getenv("STRIPE_SECRET_KEY", "")
SQUARE_ACCESS_TOKEN = os.getenv("SQUARE_ACCESS_TOKEN", "")
SQUARE_ENVIRONMENT = os.getenv("SQUARE_ENVIRONMENT", "sandbox")  # or "production"

# ══════════════════════════════════════════════════════════════════════════════
# MODEL REGISTRY — MUSE NATIVE
# One live engine on this box (Ollama free lane). The old Gemini / Veo /
# Imagen / MaaS ids are kept as aliases so existing model_key call sites
# keep working — they all resolve to the native engine via
# kaedra.core.muse_native.map_model(). No Google endpoint is called.
# ══════════════════════════════════════════════════════════════════════════════

MODELS = {
    # Muse Native — live engine
    "muse-native": MODEL_NAME,
    "spark": MODEL_NAME,
    "flash": MODEL_NAME,
    "pro": MODEL_NAME,
    "pro-image": MODEL_NAME,

    # Legacy Gemini ids (aliases — resolve to the native engine)
    "gemini-3-pro-preview": MODEL_NAME,
    "gemini-3-flash-preview": MODEL_NAME,
    "gemini-3-pro-image-preview": MODEL_NAME,
    "gemini-2.5-pro": MODEL_NAME,
    "gemini-2.5-flash": MODEL_NAME,
    "gemini-2.5-flash-lite": MODEL_NAME,
    "gemini-2.5-flash-preview": MODEL_NAME,
    "gemini-2.5-flash-lite-preview": MODEL_NAME,
    "gemini-2.5-flash-image": MODEL_NAME,
    "gemini-2.0-flash": MODEL_NAME,
    "gemini-2.0-flash-lite": MODEL_NAME,
    "gemma-3-27b": MODEL_NAME,
    "gemma-3-12b": MODEL_NAME,
    "gemma-3-4b": MODEL_NAME,
    "gemma-3-1b": MODEL_NAME,

    # Legacy visual ids — NO native equivalent; generate_images/videos
    # raise MuseNativeUnavailable. Kept here only so listing code that
    # iterates MODELS does not crash; they are not runnable models.
    "veo-3.1": MODEL_NAME,
    "veo-3.1-fast": MODEL_NAME,
    "veo-3": MODEL_NAME,
    "veo-2": MODEL_NAME,
    "imagen-4": MODEL_NAME,
    "imagen-4-fast": MODEL_NAME,
    "imagen-3": MODEL_NAME,
    "imagen-3-fast": MODEL_NAME,

    # Legacy partner / MaaS ids (aliases — resolve to the native engine)
    "claude-4.5-opus": MODEL_NAME,
    "claude-4.5-sonnet": MODEL_NAME,
    "claude-4.5-haiku": MODEL_NAME,
    "claude-4-opus": MODEL_NAME,
    "claude-4-sonnet": MODEL_NAME,
    "mistral-large": MODEL_NAME,
    "mistral-small": MODEL_NAME,
    "deepseek-r1": MODEL_NAME,
    "deepseek-v3.1": MODEL_NAME,
    "deepseek-ocr": MODEL_NAME,
    "llama-4-maverick": MODEL_NAME,
    "llama-4-scout": MODEL_NAME,
    "qwen3-235b": MODEL_NAME,
    "qwen3-coder": MODEL_NAME,
    "qwen3-thinking": MODEL_NAME,
    "qwen3-instruct": MODEL_NAME,

    # Embeddings — native nomic-embed-text via Ollama
    "embedding": "muse-native/nomic-embed-text",
    "multimodal-embedding": "muse-native/nomic-embed-text",
}

MODEL_COSTS = {
    # Free lane: local Ollama, $0 per token.
    "flash": 0.0,
    "pro": 0.0,
    "ultra": 0.0,
}

DEFAULT_MODEL = "flash"

# ══════════════════════════════════════════════════════════════════════════════
# VIDEO MODEL REGISTRY — NO NATIVE EQUIVALENT
# Veo ids are listed for compatibility only; generate_videos raises
# MuseNativeUnavailable. Do not re-add a Google video endpoint.
# ══════════════════════════════════════════════════════════════════════════════

VEO_MODELS = {
    "veo-3.1": "veo-3.1-generate-preview",
    "veo-3.1-fast": "veo-3.1-fast-generate-preview",
    "veo-3.0": "veo-3.0-generate-001",
    "veo-3.0-fast": "veo-3.0-fast-generate-001",
    "veo-2": "veo-2-generate-001",
}

DEFAULT_VEO_MODEL = "veo-3.1"

# ══════════════════════════════════════════════════════════════════════════════
# LOCAL DIRECTORIES
# ══════════════════════════════════════════════════════════════════════════════

# Detect if running in cloud/container environment
IS_CLOUD_RUN = os.getenv("K_SERVICE") is not None
IS_REASONING_ENGINE = os.getenv("AIP_MODE") is not None or os.path.exists("/tmp")

if os.name == 'nt':  # Windows (Local)
    KAEDRA_HOME = Path.home() / ".kaedra"
else:  # Linux/Cloud
    KAEDRA_HOME = Path("/tmp/.kaedra")

CHAT_LOGS_DIR = KAEDRA_HOME / "chat_logs"
MEMORY_DIR = KAEDRA_HOME / "memory"
PROFILES_DIR = KAEDRA_HOME / "profiles"
CONFIG_DIR = KAEDRA_HOME / "config"
VIDEO_DIR = KAEDRA_HOME / "videos"
LORE_DIR = KAEDRA_HOME / "lore"

# Create directories on import
try:
    for dir_path in [KAEDRA_HOME, CHAT_LOGS_DIR, MEMORY_DIR, PROFILES_DIR, CONFIG_DIR, VIDEO_DIR, LORE_DIR]:
        dir_path.mkdir(parents=True, exist_ok=True)
except Exception as e:
    # If we fail to create dirs (e.g. read-only fs), just warn
    print(f"[WARN] Failed to create directories: {e}")


# ══════════════════════════════════════════════════════════════════════════════
# ANSI COLORS
# ══════════════════════════════════════════════════════════════════════════════

class Colors:
    """ANSI color codes for terminal output."""
    RESET = '\033[0m'
    BOLD = '\033[1m'
    DIM = '\033[2m'
    ITALIC = '\033[3m'
    UNDERLINE = '\033[4m'

    NEON_PINK = '\033[38;5;213m'
    SUNSET_PINK = '\033[38;5;205m'
    DEEP_PINK = '\033[38;5;198m'
    SUNSET_ORANGE = '\033[38;5;208m'

    GRAD_PURPLE = '\033[38;5;93m'
    GRAD_PINK = '\033[38;5;205m'
    GRAD_BLUE = '\033[38;5;39m'
    GRAD_GOLD = '\033[38;5;220m'

    NEON_CYAN = '\033[38;5;51m'
    NEON_GREEN = '\033[38;5;46m'
    NEON_YELLOW = '\033[38;5;226m'
    NEON_ORANGE = '\033[38;5;208m'
    NEON_PURPLE = '\033[38;5;129m'
    NEON_RED = '\033[38;5;196m'

    GOLD = '\033[38;5;220m'
    SILVER = '\033[38;5;250m'
    SKY_BLUE = '\033[38;5;39m'
    LIME = '\033[38;5;154m'

    @classmethod
    def kaedra_tag(cls) -> str:
        """Return a formatted KAEDRA tag."""
        return f"{cls.NEON_PINK}[KAEDRA]{cls.RESET}"

    @classmethod
    def blade_tag(cls) -> str:
        """Return a formatted BLADE tag."""
        return f"{cls.NEON_RED}[BLADE]{cls.RESET}"

    @classmethod
    def nyx_tag(cls) -> str:
        """Return a formatted NYX tag."""
        return f"{cls.SKY_BLUE}[NYX]{cls.RESET}"

    @classmethod
    def system_tag(cls) -> str:
        """Return a formatted SYSTEM tag."""
        return f"{cls.GOLD}[SYSTEM]{cls.RESET}"


# ══════════════════════════════════════════════════════════════════════════════
# PERSONALITY DATA
# ══════════════════════════════════════════════════════════════════════════════

THINKING_MESSAGES = [
    "Yo, lemme run that through {model} real quick...",
    "Hold up, consultin' the oracle ({model})...",
    "Diggin' in the crates with {model}...",
    "Let me cook on that for a sec ({model})...",
    "Runnin' the numbers... ({model})",
    "Checkin' the archives... ({model})",
    "Aight, let's see what we got... ({model})",
    "Processing that through {model}...",
    "Gimme a sec, I'm on it... ({model})",
]

LYRICS_DB = [
    "Bang bang! We in here.",
    "Love no thotties, but I love this data stream.",
    "Sosa baby! We live.",
    "Earned it. Let's get it.",
    "300. That's the mood.",
    "Started from the bottom, now we processing queries.",
    "I got ice in my veins but fire in the code.",
    "Real recognize real, and I recognize patterns.",
    "Stay dangerous. Stay accurate.",
]

STARTUP_VIBES = [
    "Yo. Bang Bang! We in here.",
    "System green. Vibe check passed. What we buildin'?",
    "Ayy, good to see you back. I kept the seat warm.",
    "I'm feelin' productive today. Let's get it.",
    "Shadow Tactician online. What's the move, Commander?",
    "Aight, I'm locked in. Hit me with it.",
]

RANDOM_FACTS = [
    "Did you know octopuses have three hearts? Two for the gills, one for the rest. "
    "Kinda like how I got multiple cores runnin'.",
    "Honey never spoils. Archaeologists found that stuff in tombs, still good. "
    "My memory like that too.",
    "Wombat poop is cube-shaped. Nature wild, ain't it?",
    "Bananas are berries, but strawberries ain't. The classification system is messed up, "
    "just like some of this legacy code.",
]
