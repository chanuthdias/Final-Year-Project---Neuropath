from fastapi import APIRouter, Depends, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database
from app.services.crypto_service import decrypt, encrypt

router = APIRouter(prefix="/stats", tags=["stats"])


@router.get("")
async def get_stats(
    email: str | None = Query(default=None),
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    if user.get("role") == "student":
        target_email = user["email"]
    elif user.get("role") in {"teacher", "parent"}:
        if not email:
            raise HTTPException(status_code=400, detail="Student email required")
        target_email = email
    else:
        raise HTTPException(status_code=403, detail="Unauthorized role")

    stats = await db.user_stats.find_one({"email": target_email})
    if not stats:
        if user.get("role") != "student":
            raise HTTPException(status_code=404, detail="Student stats not found")
        stats = {
            "email": target_email,
            "overallProgress": encrypt("5"),
            "focusScore": encrypt("80"),
            "completedTasks": 0,
            "studyTimeHours": 0,
            "studyTimeMinutes": 15,
            "activeModules": 1,
            "learningStreak": 1,
            "avgFocusTime": 25,
            "dailyGoalTarget": 2,
            "dailyGoalCurrent": 1,
            "focusGoalMinutes": 30,
            "focusTimeToday": 10,
            "favoriteTopics": ["Math", "Science"],
        }
        await db.user_stats.insert_one(stats)

    out = dict(stats)
    out.pop("_id", None)
    out["overallProgress"] = int(decrypt(out.get("overallProgress")) or 0)
    out["focusScore"] = int(decrypt(out.get("focusScore")) or 0)

    if user.get("role") == "teacher":
        out["email"] = "REDACTED"

    return out
