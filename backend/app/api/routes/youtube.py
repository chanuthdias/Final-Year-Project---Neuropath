from fastapi import APIRouter, Depends, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.services.youtube_service import search_youtube_videos
from app.db.mongodb import get_database
from app.services.crypto_service import decrypt

router = APIRouter(prefix="/youtube", tags=["youtube"])


@router.get("/search")
async def youtube_search(
    query: str = Query(..., min_length=1),
    neuro_type: str | None = Query(default=None),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    try:
        nt = neuro_type
        if nt and ":" in nt:
            try:
                nt = decrypt(nt)
            except Exception:
                nt = None
        results = await search_youtube_videos(query, max_results=12, neuro_type=nt)
        return results if results else []
    except Exception as exc:
        print(f"[YouTube Route] Error: {exc}")
        return []
