from datetime import datetime, timedelta, timezone
from typing import Any
import jwt
from bson import ObjectId
from fastapi import Cookie, Depends, HTTPException, Request, status
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.config import get_settings
from app.db.mongodb import get_database

settings = get_settings()
TOKEN_BLOCKLIST: dict[str, float] = {}


def create_access_token(data: dict[str, Any]) -> str:
    expire = datetime.now(timezone.utc) + timedelta(hours=settings.jwt_expires_hours)
    payload = {**data, "exp": expire}
    return jwt.encode(payload, settings.jwt_secret, algorithm="HS256")


def decode_token(token: str) -> dict[str, Any]:
    return jwt.decode(token, settings.jwt_secret, algorithms=["HS256"])


def revoke_token(token: str, exp_timestamp: float) -> None:
    TOKEN_BLOCKLIST[token] = exp_timestamp


def is_token_revoked(token: str) -> bool:
    now = datetime.now(timezone.utc).timestamp()
    expired_keys = [k for k, v in TOKEN_BLOCKLIST.items() if v <= now]
    for key in expired_keys:
        TOKEN_BLOCKLIST.pop(key, None)
    return token in TOKEN_BLOCKLIST


async def get_current_user(
    token: str | None = Cookie(default=None),
    db: AsyncIOMotorDatabase = Depends(get_database),
) -> dict[str, Any]:
    if not token:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Not authenticated")
    if is_token_revoked(token):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Token has been revoked/invalidated.")

    try:
        decoded = decode_token(token)
    except Exception:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid token")

    user_id = decoded.get("id")
    user = None

    if isinstance(user_id, str):
        if ObjectId.is_valid(user_id):
            user = await db.users.find_one({"_id": ObjectId(user_id)})
        if not user:
            user = await db.users.find_one({"_id": user_id})

    if not user:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="User not found")

    if decoded.get("v", 0) != user.get("tokenVersion", 0):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session invalid due to key rotation.")

    revoked_at = user.get("sessionsRevokedAt")
    if revoked_at and decoded.get("iat"):
        token_time = datetime.fromtimestamp(decoded["iat"], tz=timezone.utc)
        compare_time = revoked_at if revoked_at.tzinfo else revoked_at.replace(tzinfo=timezone.utc)
        if token_time < compare_time:
            raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Session expired due to security reset.")

    return user


async def require_reset_guard(
    request: Request,
    user: dict[str, Any] = Depends(get_current_user),
) -> dict[str, Any]:
    if user.get("passwordResetRequired"):
        allowed_paths = ("/reset-password", "/logout")
        if not any(request.url.path.endswith(path) for path in allowed_paths):
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail={"code": "PASSWORD_RESET_REQUIRED", "message": "Security Alert: You must reset your password to proceed."},
            )
    return user