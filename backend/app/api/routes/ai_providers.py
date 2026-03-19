from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import get_current_user
from app.db.mongodb import get_database
from app.services.ai_service import (
    chat_huggingface, chat_groq, stream_groq, get_available_providers,
)
from app.services.crypto_service import decrypt

router = APIRouter(prefix="/ai", tags=["ai"])


@router.get("/providers")
async def list_providers():
    """List available AI providers."""
    return {"providers": get_available_providers()}


@router.post("/chat")
async def ai_chat(
    payload: dict,
    user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """
    Chat with alternative AI providers (Groq, HuggingFace).
    Falls back gracefully if a provider is unavailable.
    """
    message = payload.get("message", "")
    provider = payload.get("provider", "groq")
    history = payload.get("history", [])

    neuro_type = user.get("neuroType", "General")
    try:
        if isinstance(neuro_type, str) and ":" in neuro_type:
            neuro_type = decrypt(neuro_type)
    except Exception:
        neuro_type = "General"

    if provider == "groq":
        response = await chat_groq(message, neuro_type, history=history)
    elif provider == "huggingface":
        response = await chat_huggingface(message, neuro_type)
    else:
        response = "Unknown provider. Available: gemini, groq, huggingface"

    return {"response": response, "provider": provider}


@router.post("/chat/stream")
async def ai_chat_stream(
    payload: dict,
    user: dict = Depends(get_current_user),
):
    """Stream chat response from Groq (supports streaming)."""
    message = payload.get("message", "")
    history = payload.get("history", [])

    neuro_type = user.get("neuroType", "General")
    try:
        if isinstance(neuro_type, str) and ":" in neuro_type:
            neuro_type = decrypt(neuro_type)
    except Exception:
        neuro_type = "General"

    return StreamingResponse(
        stream_groq(message, neuro_type, history=history),
        media_type="text/plain; charset=utf-8",
    )
