import html
import httpx
from app.core.config import get_settings

settings = get_settings()


async def search_youtube_videos(query: str, max_results: int = 9) -> list[dict]:
    if not settings.youtube_api_key:
        return []

    params = {
        "part": "snippet",
        "maxResults": max_results,
        "q": f"{query} course tutorial education",
        "type": "video",
        "key": settings.youtube_api_key,
    }

    async with httpx.AsyncClient(timeout=20.0) as client:
        response = await client.get("https://www.googleapis.com/youtube/v3/search", params=params)
        response.raise_for_status()
        data = response.json()

    items = data.get("items", [])
    return [
        {
            "id": item["id"]["videoId"],
            "title": html.unescape(item["snippet"]["title"]),
            "description": html.unescape(item["snippet"].get("description", "")),
            "thumbnail": item["snippet"].get("thumbnails", {}).get("high", {}).get("url")
            or item["snippet"].get("thumbnails", {}).get("medium", {}).get("url"),
            "channelTitle": item["snippet"].get("channelTitle"),
            "publishTime": item["snippet"].get("publishTime"),
        }
        for item in items
        if item.get("id", {}).get("videoId")
    ]
