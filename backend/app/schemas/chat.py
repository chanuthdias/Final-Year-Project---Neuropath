from pydantic import BaseModel


class ChatRequest(BaseModel):
    contents: list[dict] | str
    systemContext: str | None = None
