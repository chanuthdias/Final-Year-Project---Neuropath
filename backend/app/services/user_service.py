import secrets
from datetime import datetime, timedelta, timezone
from typing import Any
from fastapi import Response
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.config import get_settings
from app.core.security import create_access_token
from app.services.crypto_service import decrypt, encrypt, hash_value

settings = get_settings()


def serialize_user(user: dict[str, Any]) -> dict[str, Any]:
    neuro_type = user.get("neuroType")
    path_vector = user.get("pathVector")

    try:
        if isinstance(neuro_type, str) and ":" in neuro_type:
            neuro_type = decrypt(neuro_type)
    except Exception:
        pass

    try:
        if isinstance(path_vector, str) and ":" in path_vector:
            path_vector = decrypt(path_vector)
    except Exception:
        pass

    if not isinstance(path_vector, dict) or len(path_vector) == 0:
        path_vector = None

    return {
        "name": user.get("name", ""),
        "email": user.get("email", ""),
        "role": user.get("role", "student"),
        "neuroType": neuro_type,
        "pathVector": path_vector,
        "passwordResetRequired": user.get("passwordResetRequired", False),
    }


def set_token_cookie(response: Response, token: str) -> None:
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        secure=settings.cookie_secure or settings.environment == "production",
        samesite="lax",
        max_age=settings.jwt_expires_hours * 3600,
        path="/",
    )


async def find_or_create_google_user(
    db: AsyncIOMotorDatabase,
    email: str,
    name: str,
    google_id: str,
    role: str = "student",
) -> dict[str, Any]:
    user = await db.users.find_one({"email": email})
    if not user:
        user = {
            "_id": email,
            "name": name,
            "email": email,
            "googleId": google_id,
            "role": role if role in {"student", "parent", "teacher"} else "student",
            "neuroType": encrypt("General"),
            "pathVector": encrypt({}),
            "tokenVersion": 0,
            "passwordResetRequired": False,
            "sessionsRevokedAt": None,
            "moodLogs": [],
        }
        await db.users.insert_one(user)
    elif not user.get("googleId"):
        await db.users.update_one({"_id": user["_id"]}, {"$set": {"googleId": google_id}})
        user["googleId"] = google_id

    return user


def build_session_token(user: dict[str, Any]) -> str:
    return create_access_token({
        "id": str(user["_id"]),
        "role": user.get("role", "student"),
        "v": user.get("tokenVersion", 0),
    })


async def create_magic_link(
    db: AsyncIOMotorDatabase,
    email: str,
    name: str,
    role: str = "student",
) -> str:
    token = secrets.token_urlsafe(32)
    expires = datetime.now(timezone.utc) + timedelta(minutes=15)
    user = await db.users.find_one({"email": email})

    if not user:
        user = {
            "_id": email,
            "name": name or "User",
            "email": email,
            "role": role if role in {"student", "parent", "teacher"} else "student",
            "neuroType": encrypt("General"),
            "pathVector": encrypt({}),
            "tokenVersion": 0,
            "passwordResetRequired": False,
            "sessionsRevokedAt": None,
            "moodLogs": [],
        }
        await db.users.insert_one(user)

    await db.users.update_one(
        {"email": email},
        {"$set": {"magicLinkToken": hash_value(token), "magicLinkExpires": expires}},
    )
    return token