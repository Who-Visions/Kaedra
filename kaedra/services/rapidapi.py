"""
RapidAPI service for Kaedra, native and local-first.

Thin wrapper over the shared client at ~/workspace/rapidapi/rapidapi_client.py.
One RapidAPI key covers all nine APIs. The key is read from the
RAPIDAPI_KEY environment variable at call time, never from a file.

UNTESTED LIVE, Dec 7 2026: no RapidAPI key exists yet, no call has been
made, no subscription exists. See the shared client's VERIFICATION table
for which hosts and endpoint paths are verified and which are inferred.

Usage:
    from kaedra.services.rapidapi import RapidAPIService
    svc = RapidAPIService()
    svc.weather_current("London")
    svc.news_search("Golden Globes")
"""

import sys
from pathlib import Path
from typing import Any, Dict, Optional

sys.path.insert(0, str(Path.home() / "workspace" / "rapidapi"))

from rapidapi_client import HOSTS, RapidAPIClient, VERIFICATION  # noqa: E402


class RapidAPIService:
    """Nine RapidAPI APIs behind one key. UNTESTED LIVE."""

    def __init__(self, api_key: Optional[str] = None):
        self._client = RapidAPIClient(api_key=api_key)

    @property
    def hosts(self) -> Dict[str, str]:
        return dict(HOSTS)

    @property
    def verification(self) -> Dict[str, Dict[str, str]]:
        return {k: dict(v) for k, v in VERIFICATION.items()}

    def weather_current(self, query: str) -> Dict[str, Any]:
        return self._client.weather_current(query)

    def weather_forecast(self, query: str, days: int = 3) -> Dict[str, Any]:
        return self._client.weather_forecast(query, days=days)

    def alpha_vantage_quote(self, symbol: str) -> Dict[str, Any]:
        return self._client.alpha_vantage_quote(symbol)

    def alpha_vantage_daily(self, symbol: str,
                            outputsize: str = "compact") -> Dict[str, Any]:
        return self._client.alpha_vantage_daily(symbol, outputsize=outputsize)

    def textflow_send_sms(self, to: str, text: str,
                          path: Optional[str] = None) -> Dict[str, Any]:
        return self._client.textflow_send_sms(to, text, path=path)

    def validect_verify_email(self, email: str) -> Dict[str, Any]:
        return self._client.validect_verify_email(email)

    def news_search(self, query: str, limit: int = 10, country: str = "US",
                    lang: str = "en") -> Dict[str, Any]:
        return self._client.news_search(query, limit=limit, country=country,
                                        lang=lang)

    def news_headlines(self, topic: str, limit: int = 10, country: str = "US",
                       lang: str = "en") -> Dict[str, Any]:
        return self._client.news_headlines(topic, limit=limit, country=country,
                                           lang=lang)

    def numverify_lookup(self, number: str,
                         country_code: Optional[str] = None) -> Dict[str, Any]:
        return self._client.numverify_lookup(number, country_code=country_code)

    def imdb_search(self, query: str) -> Dict[str, Any]:
        return self._client.imdb_search(query)

    def imdb_title(self, imdb_id: str) -> Dict[str, Any]:
        return self._client.imdb_title(imdb_id)

    def celebrity_lookup(self, name: Optional[str] = None,
                         nationality: Optional[str] = None,
                         min_net_worth: Optional[int] = None,
                         max_net_worth: Optional[int] = None,
                         min_height: Optional[float] = None,
                         max_height: Optional[float] = None) -> Dict[str, Any]:
        return self._client.celebrity_lookup(
            name=name, nationality=nationality, min_net_worth=min_net_worth,
            max_net_worth=max_net_worth, min_height=min_height,
            max_height=max_height)

    def tryon_url(self, clothing_image_url: str, avatar_image_url: str,
                  **extra) -> Dict[str, Any]:
        return self._client.tryon_url(clothing_image_url, avatar_image_url,
                                      **extra)

    def tryon_file(self, clothing_path: str, avatar_path: str) -> Dict[str, Any]:
        return self._client.tryon_file(clothing_path, avatar_path)
