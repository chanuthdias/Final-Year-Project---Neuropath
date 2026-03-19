from datetime import datetime, timezone, timedelta
from fastapi import APIRouter, Depends, HTTPException, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database
from app.services.crypto_service import decrypt

router = APIRouter(prefix="/reports", tags=["reports"])


@router.get("/progress")
async def get_progress_report(
    email: str | None = Query(default=None),
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Generate a comprehensive progress report from real user data."""
    if user.get("role") == "student":
        target_email = user["email"]
    elif user.get("role") in {"teacher", "parent"}:
        if not email:
            raise HTTPException(status_code=400, detail="Student email required")
        target_email = email
    else:
        raise HTTPException(status_code=403, detail="Unauthorized role")

    # Get user stats
    stats = await db.user_stats.find_one({"email": target_email})
    if not stats:
        return {
            "hasData": False,
            "message": "No learning data recorded yet. Start learning to see your progress!",
        }

    # Get user info
    user_info = await db.users.find_one({"email": target_email})
    neuro_type = "General"
    if user_info:
        nt = user_info.get("neuroType", "General")
        try:
            if isinstance(nt, str) and ":" in nt:
                nt = decrypt(nt)
        except Exception:
            pass
        neuro_type = nt

    # Calculate weekly progress data
    now = datetime.now(timezone.utc)
    week_start = now - timedelta(days=7)

    # Get completion logs from last 7 days
    weekly_completions = await db.completion_logs.find({
        "email": target_email,
        "completedAt": {"$gte": week_start},
    }).to_list(length=500)

    # Build daily completion counts
    daily_counts = {}
    for log in weekly_completions:
        day = log["completedAt"].strftime("%A")
        daily_counts[day] = daily_counts.get(day, 0) + 1

    # Calculate focus score
    total_focus = stats.get("focusTimeToday", 0) + stats.get("studyTimeMinutes", 0)
    focus_goal = stats.get("focusGoalMinutes", 30) or 30
    focus_score = min(100, int((total_focus / max(1, focus_goal)) * 100))

    # Calculate skill breakdown
    completed_videos = stats.get("completedVideoIds", [])
    skill_scores = stats.get("skillScores", {})

    report = {
        "hasData": True,
        "generatedAt": now.isoformat(),
        "userName": user_info.get("name", "Student") if user_info else "Student",
        "neuroType": neuro_type,
        "summary": {
            "overallProgress": int(decrypt(stats.get("overallProgress")) or 0),
            "completedTasks": stats.get("completedTasks", 0),
            "learningStreak": stats.get("learningStreak", 0),
            "totalStudyMinutes": stats.get("studyTimeMinutes", 0),
            "focusScore": focus_score,
            "activeModules": stats.get("activeModules", 0),
        },
        "weeklyProgress": {
            "labels": ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
            "data": [
                daily_counts.get("Monday", 0),
                daily_counts.get("Tuesday", 0),
                daily_counts.get("Wednesday", 0),
                daily_counts.get("Thursday", 0),
                daily_counts.get("Friday", 0),
                daily_counts.get("Saturday", 0),
                daily_counts.get("Sunday", 0),
            ],
        },
        "achievements": _compute_report_achievements(stats),
        "dailyGoal": {
            "target": stats.get("dailyGoalTarget", 2),
            "current": stats.get("dailyGoalCurrent", 0),
            "totalReached": stats.get("dailyGoalsCompleted", 0),
        },
        "focusMetrics": {
            "todayMinutes": stats.get("focusTimeToday", 0),
            "goalMinutes": focus_goal,
            "longestSession": stats.get("longestFocusSession", 0),
            "avgFocusTime": stats.get("avgFocusTime", 0),
        },
        "skillScores": skill_scores,
        "recommendations": _generate_recommendations(stats, neuro_type),
    }

    # Redact email for teacher/parent view
    if user.get("role") == "teacher":
        report["userName"] = "REDACTED"

    return report


def _compute_report_achievements(stats: dict) -> list[dict]:
    """Compute unlocked achievements for report."""
    achievements = []
    checks = [
        ("First Steps", stats.get("completedTasks", 0) >= 1),
        ("5 Lessons", stats.get("completedTasks", 0) >= 5),
        ("10 Lessons", stats.get("completedTasks", 0) >= 10),
        ("Focus Master", stats.get("longestFocusSession", 0) >= 25),
        ("3-Day Streak", stats.get("learningStreak", 0) >= 3),
        ("7-Day Streak", stats.get("learningStreak", 0) >= 7),
        ("Daily Goal Met", stats.get("dailyGoalsCompleted", 0) >= 1),
    ]
    for title, unlocked in checks:
        if unlocked:
            achievements.append({"title": title, "unlocked": True})
    return achievements


def _generate_recommendations(stats: dict, neuro_type: str) -> list[str]:
    """Generate personalized recommendations based on data and neurotype."""
    recs = []
    completed = stats.get("completedTasks", 0)
    streak = stats.get("learningStreak", 0)
    focus_today = stats.get("focusTimeToday", 0)
    focus_goal = stats.get("focusGoalMinutes", 30)

    if completed == 0:
        recs.append("Start your learning journey by watching your first video!")
    elif completed < 5:
        recs.append(f"Great start! You've completed {completed} lessons. Try to reach 5 this week.")

    if streak == 0:
        recs.append("Build a daily learning habit — even 10 minutes counts!")
    elif streak >= 7:
        recs.append(f"Amazing {streak}-day streak! Your consistency is paying off.")

    if focus_today < focus_goal * 0.5:
        recs.append("Try a short focus session to boost your study time today.")

    # Neurotype-specific recommendations
    if neuro_type == "ADHD":
        recs.append("Use the Focus Timer with 15-minute intervals to maintain attention.")
    elif neuro_type == "ASD":
        recs.append("Stick to your routine — same study time each day helps build consistency.")
    elif neuro_type == "Dyslexia":
        recs.append("Try the AI Tutor's 'Simplify' feature to get text read in easier language.")
    elif neuro_type == "Dyspraxia":
        recs.append("Use keyboard shortcuts for faster navigation through lessons.")
    elif neuro_type == "Dyscalculia":
        recs.append("Visual math tools are available — ask the AI tutor for visual explanations.")

    return recs[:5]  # Max 5 recommendations
