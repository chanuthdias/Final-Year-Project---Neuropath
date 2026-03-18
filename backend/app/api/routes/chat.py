from fastapi import APIRouter
from fastapi.responses import StreamingResponse
from app.schemas.chat import ChatRequest
from app.services.gemini_service import stream_chat

router = APIRouter(prefix="/chat", tags=["chat"])


@router.post("")
async def chat(payload: ChatRequest):
    return StreamingResponse(
        stream_chat(payload.contents, payload.systemContext),
        media_type="text/plain; charset=utf-8",
    )
