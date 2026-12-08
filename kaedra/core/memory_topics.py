"""
KAEDRA v1.0 - Memory Topics
Custom topics for extraction and categorization of memories.

Was: Vertex AI Memory Bank customization config (vertexai types).
Now: plain local dataclasses — memory lives in NouGenShards / the local
JSON store in kaedra.services.memory, not a Google memory bank. Nothing
here calls any Google service; get_customization_config() returns a
plain dict so any caller that consumed the old config shape keeps working
without a Vertex dependency.
"""
from dataclasses import dataclass, field
from typing import List, Dict, Any


@dataclass
class MemoryTopic:
    """One custom extraction topic (local replacement for the Vertex type)."""
    label: str
    description: str


# Define Custom Topics for Extraction
CUSTOM_TOPICS: List[MemoryTopic] = [
    MemoryTopic(
        label="PROJECT_IDEA",
        description="Extract ideas for new applications, websites, scripts, or features."
        " Include proposed name, core problem, stack, and user goals."
        "\n\nExample: \"Project: 'Recall' - a tool to search past "
        "dictations using embeddings.\""
    ),
    MemoryTopic(
        label="SOCIAL_STRATEGY",
        description="Extract strategy, guidelines, or ideas for social media content."
        " Include platforms, themes, specific hooks, and schedules."
        "\n\nExample: \"Post idea: Show how to use Wispr Flow for "
        "coding on Instagram Reels.\""
    ),
    MemoryTopic(
        label="CODE_PATTERN",
        description="Extract preferred coding patterns, technology choices, and"
        " architectural decisions. Include preferred libraries and style guidelines."
        "\n\nExample: \"Use 'npx create-next-app@latest' with TypeScript for new projects.\""
    ),
    MemoryTopic(
        label="BUG_REPORT",
        description="Extract details about software bugs, errors, or issues encountered."
        " Include error messages, affected components, and proposed fixes."
        "\n\nExample: \"Fix for 'NameError: total not defined' in ingest script.\""
    ),
]


def get_customization_config() -> Dict[str, Any]:
    """Returns the topic config as a plain dict (no Vertex types)."""
    return {
        "memory_topics": [
            {"label": t.label, "description": t.description} for t in CUSTOM_TOPICS
        ]
    }
