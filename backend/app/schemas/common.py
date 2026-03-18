from typing import Any
from pydantic import BaseModel


class MessageResponse(BaseModel):
    message: str


class SuccessResponse(BaseModel):
    success: bool = True
    message: str | None = None


class UserOut(BaseModel):
    name: str
    email: str
    role: str
    neuroType: str | None = None
    pathVector: dict[str, Any] = {}
    passwordResetRequired: bool = False

class AuthResponse(BaseModel):
    user: UserOut
