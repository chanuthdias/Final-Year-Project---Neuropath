from typing import Any, Literal
from pydantic import BaseModel, EmailStr, Field


class GoogleAuthRequest(BaseModel):
    email: EmailStr
    name: str
    googleId: str
    role: Literal["student", "parent", "teacher"] | None = "student"


class MagicLinkRequest(BaseModel):
    email: EmailStr
    name: str | None = "User"
    role: Literal["student", "parent", "teacher"] | None = "student"


class VerifyMagicLinkRequest(BaseModel):
    token: str


class ResetPasswordRequest(BaseModel):
    newPassword: str = Field(min_length=8)


class UpdateNeuroTypeRequest(BaseModel):
    neuroType: Literal["ADHD", "ASD", "Dyslexia", "Dyspraxia", "Dyscalculia", "General"]


class UpdatePathVectorRequest(BaseModel):
    pathVector: dict[str, Any]


class LogMoodRequest(BaseModel):
    mood: str
