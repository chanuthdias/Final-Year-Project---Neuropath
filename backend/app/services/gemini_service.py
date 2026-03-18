from collections.abc import AsyncGenerator
from google import genai
from google.genai import types
from app.core.config import get_settings

settings = get_settings()


async def stream_chat(contents, system_context: str | None = None) -> AsyncGenerator[str, None]:
    if not settings.gemini_api_key:
        yield "Gemini API key is not configured on the server."
        return

    client = genai.Client(api_key=settings.gemini_api_key)

    instruction = (
        "You are NeuroPath AI, a helpful, empathetic learning assistant designed to support neurodivergent students. "
        "Provide simple, clear explanations suitable for neurodivergent learning styles."
    )
    if system_context:
        instruction += f"\nUSER PROFILE CONTEXT: {system_context}"

    stream = client.models.generate_content_stream(
        model=settings.gemini_model,
        contents=contents,
        config=types.GenerateContentConfig(system_instruction=instruction),
    )
    for chunk in stream:
        text = getattr(chunk, "text", None)
        if text:
            yield text
