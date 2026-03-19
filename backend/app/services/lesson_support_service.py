import json
import math
import re
from typing import Any

from google import genai
from google.genai import types

from app.core.config import get_settings

settings = get_settings()


def clean_json_block(text: str) -> dict[str, Any] | None:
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


def duration_text_to_seconds(duration_text: str | None) -> int:
    if not duration_text:
        return 0
    text = duration_text.strip()
    if not text:
        return 0
    parts = [int(p) for p in text.split(':') if p.isdigit()]
    if len(parts) == 3:
        return parts[0] * 3600 + parts[1] * 60 + parts[2]
    if len(parts) == 2:
        return parts[0] * 60 + parts[1]
    if len(parts) == 1:
        return parts[0]
    return 0


def seconds_to_clock(seconds: int) -> str:
    seconds = max(0, int(seconds))
    h, r = divmod(seconds, 3600)
    m, s = divmod(r, 60)
    return f"{h}:{m:02d}:{s:02d}" if h else f"{m}:{s:02d}"


def question_count_for_duration(duration_seconds: int) -> int:
    if duration_seconds <= 0:
        return 5
    minutes = duration_seconds / 60
    if minutes <= 8:
        return 4
    if minutes <= 15:
        return 5
    if minutes <= 25:
        return 7
    if minutes <= 40:
        return 9
    return 12


def transcript_segment_count(duration_seconds: int) -> int:
    if duration_seconds <= 0:
        return 6
    return max(6, min(14, math.ceil(duration_seconds / 180)))


async def generate_transcript_segments(*, title: str, description: str, channel_title: str = '', duration_seconds: int = 0) -> list[dict[str, str]]:
    segment_count = transcript_segment_count(duration_seconds)
    if not settings.gemini_api_key:
        return _fallback_segments(title, description, duration_seconds, segment_count)

    client = genai.Client(api_key=settings.gemini_api_key)
    prompt = f"""
Create an educational timestamped transcript summary for a YouTube lesson.
Return ONLY valid JSON in this exact shape:
{{
  "segments": [
    {{"time": "0:00", "text": "..."}}
  ]
}}
Rules:
- Generate exactly {segment_count} segments.
- The timestamps must be realistic and strictly increasing.
- The final timestamp must be less than or equal to the full video duration of {seconds_to_clock(duration_seconds) if duration_seconds else '12:00'}.
- Keep each segment text to 1 or 2 concise sentences.
- Base the content only on the title and description below. Do not invent very specific facts.
- This is a study transcript summary, not a verbatim transcript.

Title: {title}
Channel: {channel_title}
Description: {description}
"""
    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0.3),
        )
        payload = clean_json_block(getattr(response, 'text', '') or '')
        segments = payload.get('segments', []) if payload else []
        normalized = []
        for seg in segments:
            time_text = str(seg.get('time', '')).strip() or '0:00'
            normalized.append({
                'time': time_text,
                'text': str(seg.get('text', '')).strip() or 'Key idea from this part of the lesson.'
            })
        return normalized[:segment_count] if normalized else _fallback_segments(title, description, duration_seconds, segment_count)
    except Exception:
        return _fallback_segments(title, description, duration_seconds, segment_count)


async def generate_video_quiz(*, title: str, description: str, duration_seconds: int = 0, transcript_segments: list[dict[str, str]] | None = None) -> list[dict[str, Any]]:
    question_count = question_count_for_duration(duration_seconds)
    transcript_text = '\n'.join([f"{s.get('time', '0:00')} {s.get('text', '')}" for s in (transcript_segments or [])[:10]])
    if not settings.gemini_api_key:
        return _fallback_quiz(title, question_count)

    client = genai.Client(api_key=settings.gemini_api_key)
    prompt = f"""
Create a comprehension quiz for a study video.
Return ONLY valid JSON in this exact shape:
{{
  "questions": [
    {{
      "id": 1,
      "question": "...",
      "options": ["...", "...", "...", "..."],
      "correctIndex": 0,
      "explanation": "..."
    }}
  ]
}}
Rules:
- Generate exactly {question_count} questions.
- Keep every question relevant to the provided lesson metadata.
- Use 4 options per question.
- Exactly one correct answer.
- Mix recall, understanding, and application questions.
- Avoid trick questions.
- Keep wording simple and learner friendly.

Title: {title}
Description: {description}
Duration: {seconds_to_clock(duration_seconds) if duration_seconds else 'unknown'}
Study transcript summary:
{transcript_text}
"""
    try:
        response = client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=types.GenerateContentConfig(response_mime_type="application/json", temperature=0.4),
        )
        payload = clean_json_block(getattr(response, 'text', '') or '')
        questions = payload.get('questions', []) if payload else []
        normalized = []
        for idx, q in enumerate(questions, start=1):
            options = [str(x).strip() for x in q.get('options', [])][:4]
            if len(options) != 4:
                continue
            normalized.append({
                'id': int(q.get('id', idx)),
                'question': str(q.get('question', '')).strip() or f'What is an important idea from {title}?',
                'options': options,
                'correctIndex': int(q.get('correctIndex', 0)) if str(q.get('correctIndex', '0')).isdigit() else 0,
                'explanation': str(q.get('explanation', '')).strip() or 'This matches the lesson summary.',
            })
        return normalized[:question_count] if normalized else _fallback_quiz(title, question_count)
    except Exception:
        return _fallback_quiz(title, question_count)


def _fallback_segments(title: str, description: str, duration_seconds: int, count: int) -> list[dict[str, str]]:
    sentences = [s.strip() for s in re.split(r'(?<=[.!?])\s+', description or '') if s.strip()]
    if not sentences:
        sentences = [
            f'This section introduces the lesson about {title}.',
            'The instructor explains the main idea in a structured way.',
            'An example is used to make the concept easier to understand.',
            'The lesson connects the concept to practical use.',
            'Important terms are reviewed before moving forward.',
            'The ending highlights the main takeaways for revision.'
        ]
    segments = []
    step = max(45, duration_seconds // max(1, count)) if duration_seconds else 90
    for idx in range(count):
        text = sentences[idx % len(sentences)]
        ts = min(duration_seconds, idx * step) if duration_seconds else idx * step
        segments.append({'time': seconds_to_clock(ts), 'text': text})
    return segments


def _fallback_quiz(title: str, question_count: int) -> list[dict[str, Any]]:
    templates = [
        ('What is the main goal of this lesson?', ['To explain the core idea clearly', 'To avoid all examples', 'To focus only on history', 'To test unrelated knowledge'], 0),
        ('Which study action best fits this lesson?', ['Review the key terms and examples', 'Ignore the summary', 'Skip all practice', 'Memorize random facts'], 0),
        ('Why are examples useful in this video?', ['They connect ideas to practical use', 'They remove the main idea', 'They make the topic less clear', 'They replace all explanations'], 0),
        ('What should a learner do after finishing this lesson?', ['Summarize the important points', 'Forget the topic immediately', 'Only watch the title again', 'Avoid taking notes'], 0),
    ]
    questions = []
    for idx in range(question_count):
        q, opts, correct = templates[idx % len(templates)]
        questions.append({
            'id': idx + 1,
            'question': f'{q} ({title})' if idx == 0 else q,
            'options': opts,
            'correctIndex': correct,
            'explanation': 'This choice matches the lesson focus and supports active recall.',
        })
    return questions
