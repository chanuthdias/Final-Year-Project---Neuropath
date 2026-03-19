from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database
from app.services.crypto_service import decrypt, encrypt

router = APIRouter(prefix="/stats", tags=["stats"])

ACHIEVEMENT_DEFS = [
    {"id": "first_video", "title": "First Steps", "desc": "Watched your first video", "icon": "Play", "threshold": 1, "key": "completedTasks"},
    {"id": "five_videos", "title": "Getting Started", "desc": "Completed 5 lessons", "icon": "Video", "threshold": 5, "key": "completedTasks"},
    {"id": "ten_videos", "title": "10 Videos Watched", "desc": "You are on a roll!", "icon": "Video", "threshold": 10, "key": "completedTasks"},
    {"id": "focus_master", "title": "Focus Master", "desc": "25min focus session", "icon": "Zap", "threshold": 25, "key": "longestFocusSession"},
    {"id": "streak_3", "title": "On Fire", "desc": "3-day streak", "icon": "Flame", "threshold": 3, "key": "learningStreak"},
    {"id": "streak_7", "title": "Consistency Champion", "desc": "7-day streak", "icon": "Zap", "threshold": 7, "key": "learningStreak"},
    {"id": "daily_goal_1", "title": "Goal Getter", "desc": "Reached daily goal", "icon": "Target", "threshold": 1, "key": "dailyGoalsCompleted"},
]


def _compute_achievements(stats: dict) -> list[dict]:
    out = []
    for a in ACHIEVEMENT_DEFS:
        unlocked = stats.get(a["key"], 0) >= a["threshold"]
        entry = {"id": a["id"], "title": a["title"], "description": a["desc"], "icon": a["icon"]}
        if unlocked:
            entry["unlockedAt"] = stats.get(f"{a['id']}_at", datetime.now(timezone.utc).isoformat())
        out.append(entry)
    return out


async def _create_notification(db, email: str, title: str, message: str, ntype: str = "info"):
    await db.notifications.insert_one({
        "email": email, "title": title, "message": message,
        "type": ntype, "read": False, "createdAt": datetime.now(timezone.utc),
    })


@router.get("")
async def get_stats(
    email: str | None = Query(default=None),
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    target_email = user["email"] if user.get("role") == "student" else email
    if not target_email:
        raise HTTPException(status_code=400, detail="Student email required")

    stats = await db.user_stats.find_one({"email": target_email})
    if not stats:
        if user.get("role") != "student":
            raise HTTPException(status_code=404, detail="Student stats not found")
        stats = {
            "email": target_email, "overallProgress": encrypt("0"), "focusScore": encrypt("0"),
            "completedTasks": 0, "studyTimeHours": 0, "studyTimeMinutes": 0,
            "activeModules": 0, "learningStreak": 0, "avgFocusTime": 0,
            "dailyGoalTarget": 2, "dailyGoalCurrent": 0, "focusGoalMinutes": 30,
            "focusTimeToday": 0, "favoriteTopics": [], "longestFocusSession": 0,
            "dailyGoalsCompleted": 0, "earlyBirdCount": 0, "nightOwlCount": 0,
            "completedVideoIds": [],
        }
        await db.user_stats.insert_one(stats)

    out = dict(stats)
    out.pop("_id", None)
    out["overallProgress"] = int(decrypt(out.get("overallProgress")) or 0)
    out["focusScore"] = int(decrypt(out.get("focusScore")) or 0)
    out["achievements"] = _compute_achievements(out)
    if user.get("role") == "teacher":
        out["email"] = "REDACTED"
    return out


@router.get("/completed-videos")
async def get_completed_videos(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Return list of completed video IDs for current user."""
    stats = await db.user_stats.find_one({"email": user["email"]}, {"completedVideoIds": 1})
    return {"videoIds": stats.get("completedVideoIds", []) if stats else []}


@router.post("/complete-lesson")
async def complete_lesson(
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    video_id = payload.get("videoId")
    video_title = payload.get("videoTitle", "")
    now = datetime.now(timezone.utc)

    stats = await db.user_stats.find_one({"email": user["email"]})
    if not stats:
        stats = {"email": user["email"], "completedTasks": 0, "dailyGoalCurrent": 0,
                 "dailyGoalTarget": 2, "learningStreak": 0, "earlyBirdCount": 0,
                 "nightOwlCount": 0, "dailyGoalsCompleted": 0, "lastActiveDate": None,
                 "completedVideoIds": [], "longestFocusSession": 0}
        await db.user_stats.insert_one(stats)

    # Check if already completed
    if video_id in stats.get("completedVideoIds", []):
        return {"success": True, "alreadyCompleted": True, "completedTasks": stats.get("completedTasks", 0)}

    updates: dict = {
        "$inc": {"completedTasks": 1, "dailyGoalCurrent": 1},
        "$addToSet": {"completedVideoIds": video_id},
    }
    if now.hour < 9:
        updates["$inc"]["earlyBirdCount"] = 1
    elif now.hour >= 22:
        updates["$inc"]["nightOwlCount"] = 1

    updates["$set"] = {"lastActiveDate": now}
    new_completed = stats.get("completedTasks", 0) + 1

    # Check daily goal
    new_daily = stats.get("dailyGoalCurrent", 0) + 1
    if new_daily >= stats.get("dailyGoalTarget", 2):
        updates["$inc"]["dailyGoalsCompleted"] = 1

    await db.user_stats.update_one({"email": user["email"]}, updates, upsert=True)

    # Create notification for completion
    await _create_notification(db, user["email"], "Lesson Completed!", f"You completed: {video_title or 'a lesson'}. Keep going!", "success")

    # Check for new achievements and notify
    updated_stats = await db.user_stats.find_one({"email": user["email"]})
    for a in ACHIEVEMENT_DEFS:
        if updated_stats.get(a["key"], 0) >= a["threshold"]:
            existing = await db.notifications.find_one({"email": user["email"], "title": f"Badge Earned: {a['title']}"})
            if not existing:
                await _create_notification(db, user["email"], f"Badge Earned: {a['title']}", a["desc"], "success")
                await db.user_stats.update_one({"email": user["email"]}, {"$set": {f"{a['id']}_at": now.isoformat()}})

    return {"success": True, "completedTasks": new_completed, "dailyGoalCurrent": new_daily}


@router.post("/log-focus")
async def log_focus_session(
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    minutes = payload.get("minutes", 0)
    stats = await db.user_stats.find_one({"email": user["email"]})
    current_longest = stats.get("longestFocusSession", 0) if stats else 0
    updates: dict = {"$inc": {"focusTimeToday": minutes, "studyTimeMinutes": minutes}}
    if minutes > current_longest:
        updates["$set"] = {"longestFocusSession": minutes}
    await db.user_stats.update_one({"email": user["email"]}, updates, upsert=True)
    return {"success": True}


@router.post("/reset-daily")
async def reset_daily_stats(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    await db.user_stats.update_one({"email": user["email"]}, {"$set": {"dailyGoalCurrent": 0, "focusTimeToday": 0}})
    return {"success": True}
