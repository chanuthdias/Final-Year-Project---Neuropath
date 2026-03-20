import random
from fastapi import APIRouter, Depends, Query
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.db.mongodb import get_database

router = APIRouter(prefix="/questions", tags=["questions"])


@router.get("")
async def get_questions(
    count: int = Query(default=30, ge=5, le=50),
    courseId: str | None = Query(default=None),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """
    Fetch questions from MongoDB Cloud 'questions' collection.
    Returns a balanced random selection of `count` questions (default 30)
    spread evenly across all 5 neurotype categories.
    """
    query = {"courseId": courseId} if courseId else {}
    raw_questions = await db.questions.find(query).to_list(length=500)

    if not raw_questions:
        return []

    # Group by category
    categories = ["ADHD", "ASD", "Dyslexia", "Dyspraxia", "Dyscalculia"]
    by_category: dict[str, list] = {cat: [] for cat in categories}

    for q in raw_questions:
        cat = q.get("category", "General")
        if cat in by_category:
            by_category[cat].append(q)

    # Balanced random selection: equal questions from each category
    per_category = count // len(categories)  # 30 / 5 = 6
    remainder = count % len(categories)

    selected = []
    for i, cat in enumerate(categories):
        pool = by_category[cat]
        random.shuffle(pool)
        n = per_category + (1 if i < remainder else 0)
        selected.extend(pool[:n])

    # Shuffle so categories are interleaved
    random.shuffle(selected)

    # Normalise for frontend
    normalised = []
    for index, q in enumerate(selected, start=1):
        normalised.append({
            "id": str(q.get("_id", index)),
            "text": q.get("text", ""),
            "category": q.get("category", "General"),
            "options": q.get("options", []),
        })

    return normalised
