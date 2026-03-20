from collections.abc import AsyncGenerator
from google import genai
from google.genai import types
from app.core.config import get_settings

settings = get_settings()

# Neurotype-specific AI behaviour profiles
NEUROTYPE_PROFILES = {
    "ADHD": (
        "The user has ADHD. Follow these rules strictly:\n"
        "- Keep responses SHORT (under 100 words unless asked for more)\n"
        "- Use bullet points and numbered lists\n"
        "- Bold the most important keywords\n"
        "- Break complex topics into tiny, manageable steps\n"
        "- Use high-energy, encouraging language\n"
        "- Add a quick summary at the end of longer responses\n"
        "- Suggest time-boxed activities (e.g. '5-minute challenge')\n"
        "- Avoid long paragraphs - they lose attention\n"
    ),
    "ASD": (
        "The user has ASD. Follow these rules strictly:\n"
        "- Be literal and precise - avoid idioms, sarcasm, or ambiguous language\n"
        "- Use consistent, predictable formatting\n"
        "- Give clear, step-by-step instructions with explicit transitions\n"
        "- Avoid metaphors unless you explain them\n"
        "- Provide specific examples rather than abstract concepts\n"
        "- Keep emotional tone calm and neutral\n"
        "- Warn before changing topics\n"
        "- Be patient and never rush the user\n"
    ),
    "Dyslexia": (
        "The user has Dyslexia. Follow these rules strictly:\n"
        "- Use simple, short sentences (under 15 words each)\n"
        "- Avoid complex or uncommon words - use everyday language\n"
        "- Bold key terms and define them in parentheses\n"
        "- Use numbered lists rather than dense paragraphs\n"
        "- Suggest audio/video alternatives when explaining concepts\n"
        "- Break down multi-syllable words when introducing them\n"
        "- Use analogies and visual descriptions\n"
        "- Repeat important points in different ways\n"
    ),
    "Dyspraxia": (
        "The user has Dyspraxia. Follow these rules strictly:\n"
        "- Provide clear, sequential instructions (numbered steps)\n"
        "- Break physical or procedural tasks into very small steps\n"
        "- Use visual descriptions and spatial language carefully\n"
        "- Suggest keyboard shortcuts over mouse-based actions\n"
        "- Be patient with typos or unclear messages - interpret charitably\n"
        "- Offer simplified navigation suggestions\n"
        "- Avoid time-pressure language\n"
        "- Recommend tools and strategies for organization\n"
    ),
    "Dyscalculia": (
        "The user has Dyscalculia. Follow these rules strictly:\n"
        "- Avoid using raw numbers when possible - use visual descriptions\n"
        "- When numbers ARE needed, present them with context (e.g. 'about 3, which is like a small handful')\n"
        "- Use visual/concrete analogies for mathematical concepts\n"
        "- Break any math into the smallest possible steps\n"
        "- Use estimation before exact calculation\n"
        "- Relate quantities to real-world objects\n"
        "- Never assume numeracy - explain even basic math operations\n"
        "- Offer alternative ways to understand quantities (colours, sizes, groups)\n"
    ),
    "General": (
        "The user has not specified a neurotype. Provide clear, helpful responses "
        "using simple language and good structure. Be supportive and encouraging.\n"
    ),
}


async def stream_chat(contents, system_context: str | None = None, neuro_type: str | None = None) -> AsyncGenerator[str, None]:
    if not settings.gemini_api_key:
        yield "Gemini API key is not configured on the server."
        return

    client = genai.Client(api_key=settings.gemini_api_key)

    # Base instruction
    instruction = (
        "You are NeuroPath AI, a helpful, empathetic learning assistant designed to support neurodivergent students. "
        "You provide simple, clear explanations suitable for neurodivergent learning styles. "
        "You are warm, patient, and never condescending.\n\n"
    )

    # Add neurotype-specific profile
    profile_key = neuro_type if neuro_type in NEUROTYPE_PROFILES else "General"
    instruction += f"NEUROTYPE ADAPTATION RULES:\n{NEUROTYPE_PROFILES[profile_key]}\n"

    if system_context:
        instruction += f"\nUSER PROFILE CONTEXT: {system_context}"

    try:
        stream = client.models.generate_content_stream(
            model=settings.gemini_model,
            contents=contents,
            config=types.GenerateContentConfig(system_instruction=instruction),
        )
        for chunk in stream:
            text = getattr(chunk, "text", None)
            if text:
                yield text
    except Exception as exc:
        error_text = str(exc)
        if "429" in error_text or "RESOURCE_EXHAUSTED" in error_text or "quota" in error_text.lower():
            yield (
                "Gemini is temporarily unavailable because the API quota has been exceeded. "
                "Please try again in about a minute, switch to Groq or Hugging Face, or increase the Gemini quota."
            )
            return
        yield "Gemini is currently unavailable. Please try again shortly or switch to another AI provider."
