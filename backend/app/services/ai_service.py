"""
Alternative AI Providers
- Groq uses the OpenAI-compatible chat completions API.
- Hugging Face uses the current Inference Providers OpenAI-compatible router endpoint.
"""
import httpx
from collections.abc import AsyncGenerator
from app.core.config import get_settings

settings = get_settings()

NEURO_PROMPTS = {
    "ADHD": "Keep responses SHORT (under 100 words). Use bullet points.",
    "ASD": "Be literal and precise. Avoid idioms. Step-by-step format.",
    "Dyslexia": "Simple vocabulary. Short sentences. Bold key terms.",
    "Dyspraxia": "Numbered steps. Be patient. Suggest shortcuts.",
    "Dyscalculia": "Avoid raw numbers. Use visual analogies.",
    "General": "Be clear, helpful, and supportive.",
}


def _build_messages(message: str, neuro_type: str, history: list[dict] | None = None) -> list[dict]:
    instruction = NEURO_PROMPTS.get(neuro_type, NEURO_PROMPTS["General"])
    messages = [{"role": "system", "content": f"You are NeuroPath AI, an empathetic learning assistant. {instruction}"}]
    if history:
        for h in history[-10:]:
            role = "assistant" if h.get("role") in ("model", "assistant") else "user"
            messages.append({"role": role, "content": h.get("text", "")[:1000]})
    messages.append({"role": "user", "content": message})
    return messages


async def chat_huggingface(message: str, neuro_type: str = "General", history: list[dict] | None = None) -> str:
    api_key = getattr(settings, 'hf_api_key', None)
    if not api_key:
        return "Hugging Face API key not configured."
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://router.huggingface.co/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={
                    "model": settings.hf_model,
                    "messages": _build_messages(message, neuro_type, history),
                    "temperature": 0.7,
                    "max_tokens": 700,
                },
            )
            resp.raise_for_status()
            return resp.json().get("choices", [{}])[0].get("message", {}).get("content", "No response")
    except httpx.HTTPStatusError as e:
        return f"Hugging Face error ({e.response.status_code}). Check token permissions and model availability."
    except Exception as e:
        return f"Hugging Face unavailable: {str(e)[:100]}"


async def chat_groq(message: str, neuro_type: str = "General", history: list[dict] | None = None) -> str:
    api_key = getattr(settings, 'groq_api_key', None)
    if not api_key:
        return "Groq API key not configured."
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"model": settings.groq_model, "messages": _build_messages(message, neuro_type, history), "temperature": 0.7, "max_tokens": 800},
            )
            resp.raise_for_status()
            return resp.json().get("choices", [{}])[0].get("message", {}).get("content", "No response")
    except httpx.HTTPStatusError as e:
        return f"Groq error ({e.response.status_code}). Check the API key, model, and project permissions."
    except Exception as e:
        return f"Groq unavailable: {str(e)[:100]}"


async def stream_groq(message: str, neuro_type: str = "General", history: list[dict] | None = None) -> AsyncGenerator[str, None]:
    api_key = getattr(settings, 'groq_api_key', None)
    if not api_key:
        yield "Groq API key not configured."
        return
    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            async with client.stream(
                "POST",
                "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"model": settings.groq_model, "messages": _build_messages(message, neuro_type, history), "temperature": 0.7, "max_tokens": 800, "stream": True},
            ) as resp:
                resp.raise_for_status()
                async for line in resp.aiter_lines():
                    if line.startswith("data: ") and line != "data: [DONE]":
                        import json
                        try:
                            delta = json.loads(line[6:]).get("choices", [{}])[0].get("delta", {}).get("content", "")
                            if delta:
                                yield delta
                        except json.JSONDecodeError:
                            pass
    except Exception as e:
        yield f"Error: {str(e)[:100]}"


def get_available_providers() -> list[dict]:
    providers = [{"id": "gemini", "name": "Gemini AI", "available": bool(settings.gemini_api_key), "description": "Google Gemini"}]
    if getattr(settings, 'groq_api_key', None):
        providers.append({"id": "groq", "name": "Groq", "available": True, "description": settings.groq_model})
    if getattr(settings, 'hf_api_key', None):
        providers.append({"id": "huggingface", "name": "Hugging Face", "available": True, "description": settings.hf_model})
    return providers
