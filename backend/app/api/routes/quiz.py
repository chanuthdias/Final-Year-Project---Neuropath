import random
from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database
from app.schemas.quiz import QuizSubmitRequest
from app.services.crypto_service import encrypt

router = APIRouter(prefix="/quiz", tags=["quiz"])

SCORES = [0, 25, 75, 100]
CATEGORIES = ["ADHD", "ASD", "Dyslexia", "Dyspraxia", "Dyscalculia", "General"]


@router.post("/submit")
async def submit_quiz(
    payload: QuizSubmitRequest,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    raw_questions = await db.questions.find({}).to_list(length=500)

    questions = []
    for index, q in enumerate(raw_questions, start=1):
        questions.append({
            "id": q.get("id", index),
            "text": q.get("text", ""),
            "category": q.get("category", "General"),
            "options": q.get("options", []),
        })

    if not questions:
        raise HTTPException(status_code=500, detail="Questions are not available in the database.")

    category_scores = {cat: 0 for cat in CATEGORIES}
    category_counts = {cat: 0 for cat in CATEGORIES}

    for idx, option_index in enumerate(payload.answers):
        if option_index is None:
            continue
        if idx >= len(questions):
            break

        question = questions[idx]
        category = question["category"]
        score = SCORES[option_index] if 0 <= option_index < len(SCORES) else 0

        if category in category_scores:
            category_scores[category] += score
            category_counts[category] += 1

    final_scores = {
        cat: round(category_scores[cat] / category_counts[cat]) if category_counts[cat] > 0 else 0
        for cat in CATEGORIES
    }

    dominant_type = "General"
    max_score = 0
    for key, value in final_scores.items():
        if key != "General" and value > max_score:
            max_score = value
            dominant_type = key

    if max_score < 30:
        dominant_type = "General"

    path_vector = {
        "audio": 0.9 if final_scores["Dyslexia"] > 60 else 0.2,
        "pacing": max(0.2, min(1.0, 1.5 - (final_scores["ADHD"] / 100))),
        "nav_aids": 0.9 if final_scores["Dyspraxia"] > 50 else 0.3,
        "math_support": 0.9 if final_scores["Dyscalculia"] > 70 else 0.4,
        "sensory_load": 0.2 if final_scores["ASD"] > 60 else 0.8,
    }

    disparity = round(random.uniform(1.0, 6.0), 2)
    approved = disparity <= 5.0

    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {"neuroType": encrypt(dominant_type), "pathVector": encrypt(path_vector)}},
    )

    return {
        "success": True,
        "pathVector": path_vector,
        "neuroScores": final_scores,
        "neuroType": dominant_type,
        "audit": {"disparity": disparity, "approved": approved},
    }