from pydantic import BaseModel


class QuizSubmitRequest(BaseModel):
    answers: list[int | None]
