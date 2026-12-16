"""
KAEDRA, Muse Native Tools Module.

Replaces kaedra/core/google_tools.py. No Google API is called anywhere
in this module: no Custom Search API, no YouTube Data API, no Google
News/Trends RSS, no googleapis.com endpoint.

Native equivalents:
  * web search  -> DuckDuckGo Lite HTML (no key, public web)
  * news        -> DuckDuckGo Lite HTML, news-flavoured query
  * trends      -> no native equivalent (was Google Trends RSS)
  * youtube     -> no native equivalent (was YouTube Data API v3, keyed)
    Returning a clear error beats routing around via another Google
    property (yt-dlp hits youtube.com, which is Google).
"""

from typing import Dict, Any
import re
import html as html_lib
import urllib.parse


def _ddg_search(query: str, num_results: int = 5) -> Dict[str, Any]:
    """Search the web via DuckDuckGo HTML (no API key).

    Note: lite.duckduckgo.com times out through this box's egress proxy,
    so the HTML endpoint is used instead.
    """
    try:
        import requests
        resp = requests.get(
            "https://html.duckduckgo.com/html/",
            params={"q": query},
            headers={"User-Agent": "Kaedra/1.0 (Muse Native)"},
            timeout=20,
        )
        if resp.status_code != 200:
            return {"status": "error", "message": f"Search request failed: {resp.status_code}"}
        results = []
        # HTML endpoint: <a class="result__a" href="...">Title</a> + result__snippet
        links = re.findall(
            r'<a[^>]*class="result__a"[^>]*href="([^"]+)"[^>]*>(.*?)</a>',
            resp.text, re.DOTALL)
        snippets = re.findall(
            r'<a[^>]*class="result__snippet"[^>]*>(.*?)</a>',
            resp.text, re.DOTALL)
        for i, (link, title_html) in enumerate(links[:num_results]):
            title = html_lib.unescape(re.sub(r"<[^>]+>", "", title_html)).strip()
            snippet = ""
            if i < len(snippets):
                snippet = html_lib.unescape(re.sub(r"<[^>]+>", "", snippets[i])).strip()
            # DDG wraps outbound links in /l/?uddg=<url-encoded target>
            if link.startswith("//duckduckgo.com/l/?uddg=") or "/l/?uddg=" in link:
                try:
                    target = urllib.parse.parse_qs(
                        urllib.parse.urlparse("https:" + link if link.startswith("//") else link).query
                    ).get("uddg", [link])[0]
                    link = urllib.parse.unquote(target)
                except Exception:
                    pass
            results.append({"title": title, "link": html_lib.unescape(link),
                            "snippet": snippet, "displayLink": link})
        return {"query": query, "results": results,
                "totalResults": str(len(results)), "status": "success"}
    except Exception as e:  # pylint: disable=broad-exception-caught
        return {"status": "error", "message": str(e)}


class MuseNativeTools:
    """Native web tools. No credentials, no Google."""

    def custom_search(self, query: str, num_results: int = 5) -> Dict[str, Any]:
        """Search the web (DuckDuckGo Lite)."""
        return _ddg_search(query, num_results)

    # Backwards-compatible name used by old call sites.
    web_search = custom_search

    def google_news(self, topic: str = "technology", num_results: int = 5) -> Dict[str, Any]:
        """Fetch news via web search (no Google News RSS)."""
        result = _ddg_search(f"{topic} news", num_results)
        if result.get("status") == "success":
            return {"topic": topic,
                    "articles": [{"title": r["title"], "link": r["link"],
                                  "published": "", "source": r.get("displayLink", "")}
                                 for r in result["results"]],
                    "count": len(result["results"]),
                    "status": "success"}
        return result

    def youtube_search(self, query: str, max_results: int = 5) -> Dict[str, Any]:
        """YouTube search has no Muse Native equivalent (was YouTube Data API)."""
        return {"status": "error",
                "message": "YouTube search is unavailable natively: the YouTube Data API "
                           "is a Google API and has been removed. No results were faked."}

    def youtube_trending(self, category: str = "0", max_results: int = 10) -> Dict[str, Any]:
        """YouTube trending has no Muse Native equivalent."""
        return {"status": "error",
                "message": "YouTube trending is unavailable natively: the YouTube Data API "
                           "is a Google API and has been removed."}

    def google_trends_topics(self) -> Dict[str, Any]:
        """Trending topics have no Muse Native equivalent (was Google Trends RSS)."""
        return {"status": "error",
                "message": "Trending topics are unavailable natively: Google Trends RSS "
                           "is a Google endpoint and has been removed."}


def create_muse_tools() -> Dict[str, Any]:
    """Create and return the Muse Native tools registry."""
    tools = MuseNativeTools()
    return {
        "web_search": tools.custom_search,
        "search": tools.custom_search,
        "news": tools.google_news,
        "youtube_search": tools.youtube_search,
        "youtube_trending": tools.youtube_trending,
        "trends": tools.google_trends_topics,
    }


MUSE_TOOLS = create_muse_tools()

# Backwards-compatible aliases for call sites not yet renamed.
GOOGLE_TOOLS = MUSE_TOOLS
GoogleCloudTools = MuseNativeTools
create_google_tools = create_muse_tools

__all__ = ["MuseNativeTools", "MUSE_TOOLS", "GOOGLE_TOOLS", "create_muse_tools"]
