from fastapi import APIRouter, Depends, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.db.mongodb import get_database
from app.services.content_service import (
    search_wikipedia, search_openstax, search_mit_ocw,
    search_arxiv, search_oer_commons, search_all_content,
)

router = APIRouter(prefix="/content", tags=["content"])


@router.get("/search")
async def search_content(
    query: str = Query(..., min_length=1),
    source: str | None = Query(default=None),
    limit: int = Query(default=5, ge=1, le=20),
):
    """
    Search educational content across multiple free sources.
    
    - source=None → search ALL sources in parallel
    - source=wikipedia → Wikipedia only
    - source=openstax → OpenStax textbooks only
    - source=mit → MIT OpenCourseWare only
    - source=arxiv → arXiv research papers only
    - source=oer → OER Commons only
    """
    if source == "wikipedia":
        return {"results": await search_wikipedia(query, limit), "source": "wikipedia"}
    elif source == "openstax":
        return {"results": await search_openstax(query, limit), "source": "openstax"}
    elif source == "mit":
        return {"results": await search_mit_ocw(query, limit), "source": "mit_ocw"}
    elif source == "arxiv":
        return {"results": await search_arxiv(query, limit), "source": "arxiv"}
    elif source == "oer":
        return {"results": await search_oer_commons(query, limit), "source": "oer_commons"}
    else:
        # Search all sources in parallel
        all_results = await search_all_content(query, limit)
        return {"results": all_results, "source": "all"}


@router.get("/wikipedia/{topic}")
async def get_wikipedia_summary(topic: str):
    """Get a quick Wikipedia summary for a topic."""
    try:
        import httpx
        async with httpx.AsyncClient(timeout=10.0) as client:
            resp = await client.get(f"https://en.wikipedia.org/api/rest_v1/page/summary/{topic}")
            if resp.status_code == 200:
                data = resp.json()
                return {
                    "title": data.get("title", ""),
                    "extract": data.get("extract", ""),
                    "thumbnail": data.get("thumbnail", {}).get("source", ""),
                    "url": data.get("content_urls", {}).get("desktop", {}).get("page", ""),
                }
        return {"title": topic, "extract": "No summary available.", "thumbnail": "", "url": ""}
    except Exception:
        return {"title": topic, "extract": "Unable to fetch summary.", "thumbnail": "", "url": ""}
