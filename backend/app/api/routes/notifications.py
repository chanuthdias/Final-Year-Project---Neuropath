from datetime import datetime, timezone
from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database

router = APIRouter(prefix="/notifications", tags=["notifications"])


@router.get("")
async def get_notifications(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Get notifications for user."""
    notifications = await db.notifications.find(
        {"email": user["email"]}
    ).sort("createdAt", -1).to_list(length=50)

    return [
        {
            "id": str(n["_id"]),
            "title": n.get("title", ""),
            "message": n.get("message", ""),
            "type": n.get("type", "info"),
            "read": n.get("read", False),
            "createdAt": n.get("createdAt", datetime.now(timezone.utc)).isoformat(),
        }
        for n in notifications
    ]


@router.post("/mark-read/{notification_id}")
async def mark_read(
    notification_id: str,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Mark a notification as read."""
    from bson import ObjectId
    await db.notifications.update_one(
        {"_id": ObjectId(notification_id), "email": user["email"]},
        {"$set": {"read": True}},
    )
    return {"success": True}


@router.post("/mark-all-read")
async def mark_all_read(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Mark all notifications as read."""
    await db.notifications.update_many(
        {"email": user["email"]},
        {"$set": {"read": True}},
    )
    return {"success": True}


@router.get("/unread-count")
async def get_unread_count(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Get count of unread notifications."""
    count = await db.notifications.count_documents(
        {"email": user["email"], "read": False}
    )
    return {"count": count}


async def create_notification(
    db: AsyncIOMotorDatabase,
    email: str,
    title: str,
    message: str,
    notification_type: str = "info",
):
    """Helper to create a notification (called from other routes)."""
    await db.notifications.insert_one({
        "email": email,
        "title": title,
        "message": message,
        "type": notification_type,
        "read": False,
        "createdAt": datetime.now(timezone.utc),
    })
