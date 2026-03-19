from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database
from app.services.crypto_service import decrypt
from app.services.learning_path_service import generate_learning_path_payload
from app.services.lesson_support_service import duration_text_to_seconds, generate_transcript_segments, generate_video_quiz

router = APIRouter(prefix="/learning-path", tags=["learning-path"])


@router.get("/current")
async def get_current_learning_path(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    doc = await db.learning_paths.find_one({"email": user["email"]}, {"_id": 0})
    return doc or {"journeyTitle": "", "summary": "", "selectedFocus": [], "recommendedJourneys": [], "lessons": []}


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


@router.get("/lesson-progress/{lesson_id}")
async def get_lesson_progress(
    lesson_id: str,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    doc = await db.lesson_progress.find_one({"email": user["email"], "lessonId": lesson_id}, {"_id": 0, "email": 0})
    return doc or {"lessonId": lesson_id, "currentSeconds": 0, "durationSeconds": 0, "completed": False}


@router.post("/lesson-progress/{lesson_id}")
async def save_lesson_progress(
    lesson_id: str,
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    data = {
        "email": user["email"],
        "lessonId": lesson_id,
        "currentSeconds": max(0, int(payload.get("currentSeconds", 0) or 0)),
        "durationSeconds": max(0, int(payload.get("durationSeconds", 0) or 0)),
        "completed": bool(payload.get("completed", False)),
        "updatedAt": datetime.now(timezone.utc),
    }
    await db.lesson_progress.update_one({"email": user["email"], "lessonId": lesson_id}, {"$set": data}, upsert=True)
    return {k: v for k, v in data.items() if k not in {"email", "updatedAt"}}


@router.get("/lesson-transcript/{lesson_id}")
async def get_lesson_transcript(
    lesson_id: str,
    title: str,
    description: str = "",
    channel_title: str = "",
    duration_seconds: int = 0,
    duration: str = "",
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    cached = await db.lesson_assets.find_one({"email": user["email"], "lessonId": lesson_id, "kind": "transcript"}, {"_id": 0, "email": 0})
    if cached and cached.get("segments"):
        return cached
    if not duration_seconds:
        duration_seconds = duration_text_to_seconds(duration)
    segments = await generate_transcript_segments(title=title, description=description, channel_title=channel_title, duration_seconds=duration_seconds)
    doc = {
        "email": user["email"],
        "lessonId": lesson_id,
        "kind": "transcript",
        "durationSeconds": duration_seconds,
        "segments": segments,
        "updatedAt": datetime.now(timezone.utc),
    }
    await db.lesson_assets.update_one({"email": user["email"], "lessonId": lesson_id, "kind": "transcript"}, {"$set": doc}, upsert=True)
    return {k: v for k, v in doc.items() if k not in {"email", "updatedAt"}}


@router.post("/lesson-quiz")
async def get_lesson_quiz(
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    lesson_id = payload.get("lessonId") or payload.get("id")
    if not lesson_id:
        raise HTTPException(status_code=400, detail="lessonId is required")
    title = payload.get("title", "Lesson")
    description = payload.get("description", "")
    duration_seconds = int(payload.get("durationSeconds", 0) or 0)
    transcript_segments = payload.get("transcript") or []
    cached = await db.lesson_assets.find_one({"email": user["email"], "lessonId": lesson_id, "kind": "quiz", "durationSeconds": duration_seconds}, {"_id": 0, "email": 0})
    if cached and cached.get("questions"):
        return cached
    questions = await generate_video_quiz(title=title, description=description, duration_seconds=duration_seconds, transcript_segments=transcript_segments)
    doc = {
        "email": user["email"],
        "lessonId": lesson_id,
        "kind": "quiz",
        "durationSeconds": duration_seconds,
        "questions": questions,
        "updatedAt": datetime.now(timezone.utc),
    }
    await db.lesson_assets.update_one({"email": user["email"], "lessonId": lesson_id, "kind": "quiz", "durationSeconds": duration_seconds}, {"$set": doc}, upsert=True)
    return {k: v for k, v in doc.items() if k not in {"email", "updatedAt"}}
