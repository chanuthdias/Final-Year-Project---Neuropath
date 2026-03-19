from datetime import datetime, timezone
from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database

router = APIRouter(prefix="/peer-chat", tags=["peer-chat"])


@router.get("/messages/{space}")
async def get_messages(
    space: str,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Get messages for a chat space."""
    messages = await db.peer_messages.find(
        {"space": space}
    ).sort("createdAt", -1).to_list(length=100)

    # Reverse for chronological order
    messages.reverse()

    return [
        {
            "id": str(msg["_id"]),
            "user": msg.get("anonymousName", "Anon"),
            "text": msg.get("text", ""),
            "time": msg.get("createdAt", datetime.now(timezone.utc)).strftime("%I:%M %p"),
            "tags": msg.get("tags", []),
            "space": msg.get("space", space),
        }
        for msg in messages
    ]


@router.post("/messages/{space}")
async def post_message(
    space: str,
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Post a message to a chat space with basic moderation."""
    text = payload.get("text", "").strip()
    if not text:
        raise HTTPException(status_code=400, detail="Message cannot be empty")

    # Basic word filter moderation
    blocked_words = [
        "hate", "stupid", "dumb", "ugly", "kill", "die", "loser",
        "idiot", "shut up", "retard", "moron",
    ]
    text_lower = text.lower()
    for word in blocked_words:
        if word in text_lower:
            return {
                "success": False,
                "moderated": True,
                "reason": "Let's keep it positive! Please rephrase your message.",
            }

    # Generate anonymous name from user name
    name_parts = (user.get("name") or "User").split()
    anon_name = f"Anon_{name_parts[0]}"

    message = {
        "space": space,
        "email": user["email"],
        "anonymousName": anon_name,
        "text": text,
        "tags": payload.get("tags", []),
        "createdAt": datetime.now(timezone.utc),
    }

    result = await db.peer_messages.insert_one(message)

    return {
        "success": True,
        "message": {
            "id": str(result.inserted_id),
            "user": anon_name,
            "text": text,
            "time": datetime.now(timezone.utc).strftime("%I:%M %p"),
            "tags": payload.get("tags", []),
            "space": space,
        },
    }


@router.get("/spaces")
async def get_spaces(
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Get available chat spaces."""
    spaces = [
        {"id": "General", "name": "General", "description": "Open discussion for everyone"},
        {"id": "ADHD Circle", "name": "ADHD Circle", "description": "Support for ADHD learners"},
        {"id": "ASD Focus Group", "name": "ASD Focus Group", "description": "Quiet space for ASD community"},
        {"id": "Dyslexia Support", "name": "Dyslexia Support", "description": "Reading and writing support"},
        {"id": "Dyspraxia Hub", "name": "Dyspraxia Hub", "description": "Motor skills and coordination support"},
        {"id": "Dyscalculia Zone", "name": "Dyscalculia Zone", "description": "Math and numbers support"},
    ]

    # Get message counts
    for space in spaces:
        count = await db.peer_messages.count_documents({"space": space["id"]})
        space["messageCount"] = count

    return spaces
