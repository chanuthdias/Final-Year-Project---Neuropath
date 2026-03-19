"""
Alternative AI Providers Service
Integrates: Hugging Face Inference API, Groq API
Used as fallback/supplement to Gemini in the Insights page.
"""
import httpx
from collections.abc import AsyncGenerator
from app.core.config import get_settings

settings = get_settings()

# Neurotype-specific system prompts (shared with Gemini)
NEURO_PROMPTS = {
    "ADHD": "Keep responses SHORT (under 100 words). Use bullet points. Bold key words.",
    "ASD": "Be literal and precise. Avoid idioms. Use step-by-step format.",
    "Dyslexia": "Use simple vocabulary. Short sentences. Bold key terms.",
    "Dyspraxia": "Use numbered steps. Be patient. Suggest keyboard shortcuts.",
    "Dyscalculia": "Avoid raw numbers. Use visual analogies for math.",
    "General": "Be clear, helpful, and supportive.",
}


async def chat_huggingface(
    message: str,
    neuro_type: str = "General",
    model: str = "mistralai/Mistral-7B-Instruct-v0.3",
) -> str:
    """
    Chat using Hugging Face Inference API.
    FREE tier: 1000 requests/day.
    Requires HF_API_KEY in .env
    """
    api_key = getattr(settings, 'hf_api_key', None)
    if not api_key:
        return "Hugging Face API key not configured."

    neuro_instruction = NEURO_PROMPTS.get(neuro_type, NEURO_PROMPTS["General"])
    prompt = (
        f"<s>[INST] You are NeuroPath AI, a learning assistant for neurodivergent students. "
        f"{neuro_instruction}\n\nUser: {message} [/INST]"
    )

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                f"https://api-inference.huggingface.co/models/{model}",
                headers={"Authorization": f"Bearer {api_key}"},
                json={"inputs": prompt, "parameters": {"max_new_tokens": 500, "temperature": 0.7}},
            )
            if resp.status_code == 503:
                return "Model is loading — please try again in 30 seconds."
            resp.raise_for_status()
            data = resp.json()
            if isinstance(data, list) and data:
                text = data[0].get("generated_text", "")
                # Remove the prompt from response
                if "[/INST]" in text:
                    text = text.split("[/INST]")[-1].strip()
                return text
            return str(data)
    except Exception as e:
        print(f"[HuggingFace] Error: {e}")
        return f"Unable to connect to Hugging Face: {str(e)[:100]}"


async def chat_groq(
    message: str,
    neuro_type: str = "General",
    model: str = "llama-3.3-70b-versatile",
    history: list[dict] | None = None,
) -> str:
    """
    Chat using Groq API.
    FREE tier: 30 RPM, 14,400 requests/day.
    Requires GROQ_API_KEY in .env
    """
    api_key = getattr(settings, 'groq_api_key', None)
    if not api_key:
        return "Groq API key not configured."

    neuro_instruction = NEURO_PROMPTS.get(neuro_type, NEURO_PROMPTS["General"])

    messages = [
        {
            "role": "system",
            "content": (
                "You are NeuroPath AI, an empathetic learning assistant for neurodivergent students. "
                f"Neurotype adaptation: {neuro_instruction}"
            ),
        }
    ]

    # Add history if provided
    if history:
        for h in history[-10:]:
            messages.append({"role": h.get("role", "user"), "content": h.get("text", "")[:500]})

    messages.append({"role": "user", "content": message})

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            resp = await client.post(
                "https://api.groq.com/openai/v1/chat/completions",
                headers={
                    "Authorization": f"Bearer {api_key}",
                    "Content-Type": "application/json",
                },
                json={
                    "model": model,
                    "messages": messages,
                    "temperature": 0.7,
                    "max_tokens": 800,
                },
            )
            resp.raise_for_status()
            data = resp.json()
            return data.get("choices", [{}])[0].get("message", {}).get("content", "No response")
    except Exception as e:
        print(f"[Groq] Error: {e}")
        return f"Unable to connect to Groq: {str(e)[:100]}"


async def stream_groq(
    message: str,
    neuro_type: str = "General",
    model: str = "llama-3.3-70b-versatile",
    history: list[dict] | None = None,
) -> AsyncGenerator[str, None]:
    """Streaming version of Groq chat for real-time responses."""
    api_key = getattr(settings, 'groq_api_key', None)
    if not api_key:
        yield "Groq API key not configured."
        return

    neuro_instruction = NEURO_PROMPTS.get(neuro_type, NEURO_PROMPTS["General"])
    messages = [
        {"role": "system", "content": f"You are NeuroPath AI, empathetic learning assistant. {neuro_instruction}"}
    ]
    if history:
        for h in history[-10:]:
            messages.append({"role": h.get("role", "user"), "content": h.get("text", "")[:500]})
    messages.append({"role": "user", "content": message})

    try:
        async with httpx.AsyncClient(timeout=30.0) as client:
            async with client.stream(
                "POST", "https://api.groq.com/openai/v1/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json={"model": model, "messages": messages, "temperature": 0.7, "max_tokens": 800, "stream": True},
            ) as resp:
                async for line in resp.aiter_lines():
                    if line.startswith("data: ") and line != "data: [DONE]":
                        import json
                        try:
                            chunk = json.loads(line[6:])
                            delta = chunk.get("choices", [{}])[0].get("delta", {}).get("content", "")
                            if delta:
                                yield delta
                        except json.JSONDecodeError:
                            pass
    except Exception as e:
        yield f"Error: {str(e)[:100]}"


def get_available_providers() -> list[dict]:
    """Return which AI providers are configured."""
    providers = [
        {"id": "gemini", "name": "Gemini AI", "available": bool(settings.gemini_api_key), "description": "Google Gemini 2.5 Flash"},
    ]
    if getattr(settings, 'groq_api_key', None):
        providers.append({"id": "groq", "name": "Groq (Llama 3.3)", "available": True, "description": "Ultra-fast Llama 3.3 70B"})
    if getattr(settings, 'hf_api_key', None):
        providers.append({"id": "huggingface", "name": "Hugging Face", "available": True, "description": "Open-source Mistral 7B"})
    return providers
