import json
import re
from datetime import datetime, timezone
from typing import Any

from google import genai
from google.genai import types

from app.core.config import get_settings
from app.services.youtube_service import search_youtube_videos

settings = get_settings()


def _clean_json_block(text: str) -> dict[str, Any] | None:
    if not text:
        return None
    candidate = text.strip()
    if candidate.startswith('```'):
        candidate = re.sub(r'^```(?:json)?\s*', '', candidate)
        candidate = re.sub(r'\s*```$', '', candidate)
    try:
        return json.loads(candidate)
    except Exception:
        match = re.search(r'\{.*\}', candidate, re.DOTALL)
        if match:
            try:
                return json.loads(match.group(0))
            except Exception:
                return None
    return None


async def _generate_plan_with_gemini(subjects: list[str], comments: str, neuro_type: str, path_vector: dict[str, Any]) -> dict[str, Any] | None:
    if not settings.gemini_api_key:
        return None

    client = genai.Client(api_key=settings.gemini_api_key)
    prompt = f"""
You are creating a personalized learning journey for a student.
Return ONLY valid JSON with this exact shape:
{{
  "selected_focus": ["..."],
  "journey_title": "...",
  "summary": "...",
  "modules": [
    {{"title": "...", "query": "...", "reason": "...", "difficulty": "beginner|intermediate|advanced"}}
  ],
  "recommended_journeys": [
    {{"title": "...", "query": "...", "reason": "..."}}
  ]
}}

Rules:
- 4 modules exactly.
- recommended_journeys: 5 items exactly.
- queries must be concise YouTube search queries.
- selected_focus should echo the user's chosen topics.
- keep all text short and learner-friendly.
- neurotype = {neuro_type}
- path_vector = {json.dumps(path_vector)}
- subjects = {json.dumps(subjects)}
- extra_comments = {json.dumps(comments)}
"""
    response = client.models.generate_content(
        model=settings.gemini_model,
        contents=prompt,
        config=types.GenerateContentConfig(
            response_mime_type="application/json",
            temperature=0.4,
        ),
    )
    return _clean_json_block(getattr(response, 'text', '') or '')


async def generate_learning_path_payload(subjects: list[str], comments: str, neuro_type: str, path_vector: dict[str, Any] | None = None) -> dict[str, Any]:
    path_vector = path_vector or {}
    plan = await _generate_plan_with_gemini(subjects, comments, neuro_type, path_vector)

    if not plan:
        seed = subjects[:3] or [comments.strip() or "General Learning"]
        base = [s for s in seed if s]
        while len(base) < 4:
            base.append(base[-1] if base else "General Learning")
        plan = {
            "selected_focus": subjects or ([comments] if comments else []),
            "journey_title": f"Personalized journey for {' & '.join((subjects or ['your goals'])[:2])}",
            "summary": "A short, structured path built from your selected interests and learning preferences.",
            "modules": [
                {
                    "title": f"{topic}: Foundations",
                    "query": f"{topic} beginner tutorial",
                    "reason": f"Start with the core ideas in {topic}.",
                    "difficulty": "beginner" if idx == 0 else ("intermediate" if idx < 3 else "advanced"),
                }
                for idx, topic in enumerate(base[:4])
            ],
            "recommended_journeys": [
                {"title": f"{topic} practice path", "query": f"{topic} practice tutorial", "reason": "Recommended from your current interests."}
                for topic in (subjects or base)[:5]
            ],
        }

    modules = plan.get("modules", [])[:4]
    lessons: list[dict[str, Any]] = []
    for idx, module in enumerate(modules):
        query = module.get("query") or module.get("title") or "study skills tutorial"
        videos = await search_youtube_videos(query, max_results=3, neuro_type=neuro_type)
        video = videos[0] if videos else {
            "id": f"generated-{idx}",
            "title": module.get("title", f"Lesson {idx + 1}"),
            "description": module.get("reason", "Personalized lesson"),
            "thumbnail": "",
            "channelTitle": "NeuroPath",
            "publishTime": str(datetime.now(timezone.utc).year),
            "duration": "",
        }
        lesson = {
            **video,
            "reason": module.get("reason", "Selected for your learning journey."),
            "difficulty": module.get("difficulty", "beginner"),
            "sourceType": "selected" if idx < max(1, len(subjects)) else "recommended",
            "selectedByUser": idx < max(1, len(subjects)),
            "orderIndex": idx,
            "totalModules": 1,
            "completedModules": 0,
            "progress": 0,
            "startedAt": datetime.now(timezone.utc).isoformat(),
        }
        lessons.append(lesson)

    return {
        "journeyTitle": plan.get("journey_title") or "Personalized Learning Journey",
        "summary": plan.get("summary") or "A focused path adapted to your selections.",
        "selectedFocus": plan.get("selected_focus") or subjects,
        "recommendedJourneys": plan.get("recommended_journeys") or [],
        "lessons": lessons,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
    }
