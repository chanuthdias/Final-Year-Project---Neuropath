from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database
from app.services.crypto_service import decrypt
from app.services.learning_path_service import generate_learning_path_payload

router = APIRouter(prefix="/learning-path", tags=["learning-path"])


@router.get("/current")
async def get_current_learning_path(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    doc = await db.learning_paths.find_one({"email": user["email"]}, {"_id": 0})
    return doc or {"journeyTitle": "", "summary": "", "selectedFocus": [], "recommendedJourneys": [], "lessons": []}


@router.get("/all-progress")
async def get_all_lesson_progress(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Return all lesson progress records for the current user."""
    cursor = db.lesson_progress.find({"email": user["email"]}, {"_id": 0})
    docs = await cursor.to_list(length=500)
    # Also check the 'progress' collection for backward compatibility
    cursor2 = db.progress.find({"email": user["email"]}, {"_id": 0})
    docs2 = await cursor2.to_list(length=500)
    # Merge, preferring lesson_progress entries by lessonId/videoId
    seen = set()
    merged = []
    for d in docs:
        key = d.get("lessonId") or d.get("videoId", "")
        if key and key not in seen:
            seen.add(key)
            merged.append(d)
    for d in docs2:
        key = d.get("videoId") or d.get("lessonId", "")
        if key and key not in seen:
            seen.add(key)
            merged.append(d)
    return {"progress": merged}


@router.post("/generate")
async def generate_learning_path(
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    subjects = payload.get("subjects", [])
    comments = payload.get("comments", "")
    if not subjects and not comments:
        raise HTTPException(status_code=400, detail="Please select at least one topic or add comments.")

    neuro_type = user.get("neuroType", "General")
    if isinstance(neuro_type, str) and ":" in neuro_type:
        try:
            neuro_type = decrypt(neuro_type)
        except Exception:
            neuro_type = "General"

    path_vector = user.get("pathVector", {})
    if isinstance(path_vector, str) and ":" in path_vector:
        try:
            path_vector = decrypt(path_vector)
        except Exception:
            path_vector = {}

    data = await generate_learning_path_payload(subjects, comments, neuro_type, path_vector if isinstance(path_vector, dict) else {})
    data["email"] = user["email"]
    data["updatedAt"] = datetime.now(timezone.utc)
    await db.learning_paths.update_one({"email": user["email"]}, {"$set": data}, upsert=True)
    data.pop("email", None)
    return data


@router.get("/progress/{video_id}")
async def get_video_progress(
    video_id: str,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    # Check both collections for backward compatibility
    doc = await db.lesson_progress.find_one({"email": user["email"], "lessonId": video_id}, {"_id": 0})
    if not doc:
        doc = await db.progress.find_one({"email": user["email"], "videoId": video_id}, {"_id": 0})
    return doc or {"videoId": video_id, "timestamp": 0, "lastWatched": None}


@router.post("/progress/{video_id}")
async def save_video_progress(
    video_id: str,
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    timestamp = max(0, float(payload.get("timestamp", 0)))
    doc = {
        "email": user["email"],
        "userId": str(user.get("_id")),
        "videoId": video_id,
        "lessonId": video_id,
        "timestamp": timestamp,
        "lastWatched": datetime.now(timezone.utc),
        "title": payload.get("title", ""),
    }
    # Save to both collections for compatibility
    await db.progress.update_one({"email": user["email"], "videoId": video_id}, {"$set": doc}, upsert=True)
    await db.lesson_progress.update_one({"email": user["email"], "lessonId": video_id}, {"$set": doc}, upsert=True)
    return {"success": True, "videoId": video_id, "timestamp": timestamp}