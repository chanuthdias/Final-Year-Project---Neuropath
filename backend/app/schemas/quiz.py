from typing import Any
from pydantic import BaseModel


class QuizSubmitRequest(BaseModel):
    answers: list[int | None]
    engine_state: dict[str, Any] | None = None
    question_map: list[dict[str, Any]] | None = None
