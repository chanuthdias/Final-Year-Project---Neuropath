import html
import re

import httpx
from app.core.config import get_settings

settings = get_settings()

DEFAULT_HEADERS = {
    "User-Agent": "NeuroPath/1.0 (educational app; contact: support@example.com)",
    "Accept": "application/json",
}


async def search_youtube_videos(query: str, max_results: int = 12, neuro_type: str | None = None) -> list[dict]:
    if not settings.youtube_api_key:
        print("[YouTube] ERROR: YOUTUBE_API_KEY is not set!")
        return []

    # Neurotype keyword injection
    neuro_kw = {
        "ADHD": "short explanation visual",
        "ASD": "structured step by step",
        "Dyslexia": "visual aids explained simply",
        "Dyspraxia": "tutorial demonstration",
        "Dyscalculia": "visual math explained",
    }.get(neuro_type or "", "")

    search_query = f"{query} {neuro_kw} educational".strip()
    print(f"[YouTube] Searching: '{search_query}'")

    try:
        async with httpx.AsyncClient(timeout=15.0, headers=DEFAULT_HEADERS, follow_redirects=True) as client:
            # Single search call
            resp = await client.get("https://www.googleapis.com/youtube/v3/search", params={
                "part": "snippet", "maxResults": max_results + 3,
                "q": search_query, "type": "video", "videoDuration": "medium",
                "key": settings.youtube_api_key, "relevanceLanguage": "en", "safeSearch": "strict",
            })

            if resp.status_code == 403:
                print("[YouTube] Quota exceeded or forbidden on search call; returning no videos.")
                return []
            resp.raise_for_status()

            items = resp.json().get("items", [])
            print(f"[YouTube] Found {len(items)} search results")
            if not items:
                return []

            # Get durations
            video_ids = ",".join([i["id"]["videoId"] for i in items if i.get("id", {}).get("videoId")])
            if not video_ids:
                return []

            detail = await client.get("https://www.googleapis.com/youtube/v3/videos", params={
                "part": "contentDetails,snippet", "id": video_ids, "key": settings.youtube_api_key,
            })
            if detail.status_code == 403:
                print("[YouTube] Quota exceeded on details call; returning basic results without durations.")
                # Return basic results without duration filtering
                return [{
                    "id": i["id"]["videoId"],
                    "title": html.unescape(i["snippet"].get("title", "")),
                    "description": html.unescape(i["snippet"].get("description", "")),
                    "thumbnail": i["snippet"].get("thumbnails", {}).get("high", {}).get("url", ""),
                    "channelTitle": i["snippet"].get("channelTitle", ""),
                    "publishTime": i["snippet"].get("publishTime", ""),
                    "duration": "",
                } for i in items if i.get("id", {}).get("videoId")][:max_results]

            detail.raise_for_status()
            results = []
            for v in detail.json().get("items", []):
                dur = _parse_duration(v.get("contentDetails", {}).get("duration", ""))
                if dur < 120:
                    continue
                s = v.get("snippet", {})
                results.append({
                    "id": v["id"],
                    "title": html.unescape(s.get("title", "")),
                    "description": html.unescape(s.get("description", "")),
                    "thumbnail": s.get("thumbnails", {}).get("high", {}).get("url") or s.get("thumbnails", {}).get("medium", {}).get("url", ""),
                    "channelTitle": s.get("channelTitle", ""),
                    "publishTime": s.get("publishedAt", ""),
                    "duration": _format_duration(dur),
                })
            print(f"[YouTube] Returning {len(results)} videos after filtering")
            return results[:max_results]

    except httpx.TimeoutException:
        print("[YouTube] TIMEOUT — API took too long")
        return []
    except Exception as e:
        print(f"[YouTube] ERROR: {e}")
        return []


def _parse_duration(d: str) -> int:
    m = re.match(r'PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?', d)
    return (int(m.group(1) or 0) * 3600 + int(m.group(2) or 0) * 60 + int(m.group(3) or 0)) if m else 0


def _format_duration(s: int) -> str:
    h, r = divmod(s, 3600)
    mi, sec = divmod(r, 60)
    return f"{h}:{mi:02d}:{sec:02d}" if h else f"{mi}:{sec:02d}"
