from fastapi import APIRouter, HTTPException, Query
from app.services.youtube_service import search_youtube_videos

router = APIRouter(prefix="/youtube", tags=["youtube"])


@router.get("/search")
async def youtube_search(query: str = Query(..., min_length=1)):
    try:
        return await search_youtube_videos(query)
    except Exception as exc:
        raise HTTPException(status_code=500, detail=f"Error fetching from YouTube: {exc}")
