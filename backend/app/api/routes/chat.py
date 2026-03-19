from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.schemas.chat import ChatRequest
from app.services.gemini_service import stream_chat
from app.core.security import get_current_user
from app.db.mongodb import get_database
from app.services.crypto_service import decrypt

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("")
async def chat(
    payload: ChatRequest,
    user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    neuro_type = user.get("neuroType", "General")
    try:
        if isinstance(neuro_type, str) and ":" in neuro_type:
            neuro_type = decrypt(neuro_type)
    except Exception:
        neuro_type = "General"

    path_vector = user.get("pathVector", {})
    try:
        if isinstance(path_vector, str) and ":" in path_vector:
            path_vector = decrypt(path_vector)
    except Exception:
        path_vector = {}

    pv_context = ""
    if isinstance(path_vector, dict) and path_vector:
        pv_context = (
            f"\nUser PathVector:\n"
            f"- Audio: {path_vector.get('audio', 0.5)}\n"
            f"- Pacing: {path_vector.get('pacing', 0.5)}\n"
            f"- Nav aids: {path_vector.get('nav_aids', 0.5)}\n"
            f"- Math support: {path_vector.get('math_support', 0.5)}\n"
            f"- Sensory load: {path_vector.get('sensory_load', 0.5)}\n"
        )

    history_context = ""
    try:
        session = await db.chat_history.find_one(
            {"email": user.get("email")}, sort=[("updatedAt", -1)]
        )
        if session and session.get("messages"):
            lines = [f"{m.get('role','user')}: {m.get('text','')[:200]}" for m in session["messages"][-10:]]
            if lines:
                history_context = "\nRecent chat history:\n" + "\n".join(lines) + "\n"
    except Exception:
        pass

    full_context = (payload.systemContext or "") + pv_context + history_context

    return StreamingResponse(
        stream_chat(payload.contents, full_context, neuro_type),
        media_type="text/plain; charset=utf-8",
    )


@router.get("/history")
async def get_chat_history(
    user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    chats = await db.chat_history.find(
        {"email": user["email"]}, {"_id": 0}
    ).sort("updatedAt", -1).to_list(length=50)
    return chats


@router.post("/history")
async def save_chat_session(
    payload: dict,
    user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    from datetime import datetime, timezone
    session_id = payload.get("sessionId")
    messages = payload.get("messages", [])
    title = payload.get("title", "Untitled Chat")

    if session_id:
        await db.chat_history.update_one(
            {"sessionId": session_id, "email": user["email"]},
            {"$set": {"messages": messages, "title": title, "updatedAt": datetime.now(timezone.utc)}},
            upsert=True,
        )
    else:
        import uuid
        session_id = str(uuid.uuid4())
        await db.chat_history.insert_one({
            "sessionId": session_id, "email": user["email"],
            "title": title, "messages": messages,
            "createdAt": datetime.now(timezone.utc), "updatedAt": datetime.now(timezone.utc),
        })

    return {"sessionId": session_id, "success": True}


@router.delete("/history/{session_id}")
async def delete_chat_session(
    session_id: str,
    user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    await db.chat_history.delete_one({"sessionId": session_id, "email": user["email"]})
    return {"success": True}
