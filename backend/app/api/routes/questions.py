from fastapi import APIRouter, Depends
from motor.motor_asyncio import AsyncIOMotorDatabase
from app.db.mongodb import get_database

router = APIRouter(prefix="/questions", tags=["questions"])


@router.get("")
async def get_questions(db: AsyncIOMotorDatabase = Depends(get_database)):
    raw_questions = await db.questions.find({}).to_list(length=200)

    normalized = []
    for index, q in enumerate(raw_questions, start=1):
        normalized.append({
            "id": q.get("id", index),
            "text": q.get("text", ""),
            "category": q.get("category", "General"),
            "options": q.get("options", []),
        })

    return normalized