from datetime import datetime, timezone
import jwt
from fastapi import APIRouter, Depends, HTTPException, Response, Cookie
from fastapi.responses import JSONResponse
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.config import get_settings
from app.core.security import get_current_user, require_reset_guard, revoke_token
from app.db.mongodb import get_database
from app.schemas.auth import (
    GoogleAuthRequest, LogMoodRequest, MagicLinkRequest, ResetPasswordRequest,
    UpdateNeuroTypeRequest, UpdatePathVectorRequest, VerifyMagicLinkRequest,
)
from app.schemas.common import AuthResponse, SuccessResponse
from app.services.crypto_service import encrypt, hash_value
from app.services.user_service import (
    build_session_token, create_magic_link, find_or_create_google_user,
    serialize_user, set_token_cookie,
)

router = APIRouter(prefix="/auth", tags=["auth"])
settings = get_settings()


@router.post("/google-auth", response_model=AuthResponse)
async def google_auth(payload: GoogleAuthRequest, db: AsyncIOMotorDatabase = Depends(get_database)):
    user = await find_or_create_google_user(db=db, email=payload.email, name=payload.name, google_id=payload.googleId)
    token = build_session_token(user)
    response = JSONResponse(content={"user": serialize_user(user)})
    set_token_cookie(response, token)
    return response


@router.post("/magic-login")
async def magic_login(payload: MagicLinkRequest, db: AsyncIOMotorDatabase = Depends(get_database)):
    token = await create_magic_link(db, payload.email, payload.name or "User", payload.role or "student")
    return {"success": True, "message": "Magic link generated.", "devToken": token}


@router.post("/verify-magic", response_model=AuthResponse)
async def verify_magic(payload: VerifyMagicLinkRequest, db: AsyncIOMotorDatabase = Depends(get_database)):
    hashed = hash_value(payload.token)
    user = await db.users.find_one({"magicLinkToken": hashed})
    if not user:
        raise HTTPException(status_code=401, detail="Invalid link")
    expires = user.get("magicLinkExpires")
    if not expires:
        raise HTTPException(status_code=401, detail="Expired link")
    expires_utc = expires if expires.tzinfo else expires.replace(tzinfo=timezone.utc)
    if datetime.now(timezone.utc) > expires_utc:
        raise HTTPException(status_code=401, detail="Expired link")
    await db.users.update_one({"_id": user["_id"]}, {"$unset": {"magicLinkToken": "", "magicLinkExpires": ""}})
    user.pop("magicLinkToken", None)
    user.pop("magicLinkExpires", None)
    token = build_session_token(user)
    response = JSONResponse(content={"user": serialize_user(user)})
    set_token_cookie(response, token)
    return response


@router.get("/me", response_model=AuthResponse)
async def me(user: dict = Depends(require_reset_guard)):
    return {"user": serialize_user(user)}


@router.post("/simulate-compromise", response_model=SuccessResponse)
async def simulate_compromise(user: dict = Depends(get_current_user), db: AsyncIOMotorDatabase = Depends(get_database)):
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"passwordResetRequired": True, "tokenVersion": user.get("tokenVersion", 0) + 1, "sessionsRevokedAt": datetime.now(timezone.utc)}})
    return {"success": True, "message": "Account flagged. Keys rotated."}


@router.post("/rotate-global-keys", response_model=SuccessResponse)
async def rotate_global_keys(user: dict = Depends(get_current_user), db: AsyncIOMotorDatabase = Depends(get_database)):
    await db.users.update_many({}, {"$inc": {"tokenVersion": 1}})
    return {"success": True, "message": "Global keys rotated."}


@router.post("/reset-password", response_model=SuccessResponse)
async def reset_password(payload: ResetPasswordRequest, response: Response, user: dict = Depends(get_current_user), db: AsyncIOMotorDatabase = Depends(get_database)):
    new_version = user.get("tokenVersion", 0) + 1
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"password": hash_value(payload.newPassword), "passwordResetRequired": False, "tokenVersion": new_version, "sessionsRevokedAt": datetime.now(timezone.utc)}})
    user["tokenVersion"] = new_version
    user["passwordResetRequired"] = False
    token = build_session_token(user)
    set_token_cookie(response, token)
    return {"success": True, "message": "Password reset successful."}


@router.put("/update-neurotype", response_model=SuccessResponse | dict)
async def update_neurotype(payload: UpdateNeuroTypeRequest, user: dict = Depends(require_reset_guard), db: AsyncIOMotorDatabase = Depends(get_database)):
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"neuroType": encrypt(payload.neuroType)}})
    return {"success": True, "message": payload.neuroType}


@router.put("/update-path-vector", response_model=SuccessResponse)
async def update_path_vector(payload: UpdatePathVectorRequest, user: dict = Depends(require_reset_guard), db: AsyncIOMotorDatabase = Depends(get_database)):
    await db.users.update_one({"_id": user["_id"]}, {"$set": {"pathVector": encrypt(payload.pathVector)}})
    return {"success": True, "message": "Path vector updated."}


@router.post("/log-mood", response_model=SuccessResponse)
async def log_mood(payload: LogMoodRequest, user: dict = Depends(require_reset_guard), db: AsyncIOMotorDatabase = Depends(get_database)):
    await db.users.update_one({"_id": user["_id"]}, {"$push": {"moodLogs": {"timestamp": datetime.now(timezone.utc), "mood": encrypt(payload.mood)}}})
    return {"success": True, "message": "Mood logged."}


@router.delete("/delete-account", response_model=SuccessResponse)
async def delete_account(
    user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """Delete ALL user data across all collections — full reset."""
    email = user.get("email")
    user_id = user.get("_id")

    # Delete from every collection
    await db.user_stats.delete_many({"email": email})
    await db.chat_history.delete_many({"email": email})
    await db.peer_messages.delete_many({"email": email})
    await db.notifications.delete_many({"email": email})
    await db.quiz_results.delete_many({"email": email})
    await db.learning_paths.delete_many({"email": email})
    await db.progress.delete_many({"email": email})
    await db.lesson_progress.delete_many({"email": email})
    await db.users.delete_one({"_id": user_id})

    return {"success": True, "message": "Account and all data deleted."}


@router.post("/logout", response_model=SuccessResponse)
async def logout(response: Response, token: str | None = Cookie(default=None)):
    if token:
        try:
            decoded = jwt.decode(token, settings.jwt_secret, algorithms=["HS256"], options={"verify_exp": False})
            exp = decoded.get("exp")
            if exp:
                revoke_token(token, float(exp))
        except Exception:
            pass
    response.delete_cookie("token", path="/")
    return {"success": True, "message": "Logged out."}


@router.post("/reset-profile", response_model=SuccessResponse)
async def reset_profile(
    user: dict = Depends(get_current_user),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    email = user.get("email")
    await db.users.update_one({"_id": user["_id"]}, {"$unset": {"pathVector": "", "neuroType": ""}})
    await db.learning_paths.delete_many({"email": email})
    await db.progress.delete_many({"email": email})
    await db.user_stats.update_many({"email": email}, {"$set": {"activeModules": 0}})
    return {"success": True, "message": "Profile reset. Please retake the quiz."}