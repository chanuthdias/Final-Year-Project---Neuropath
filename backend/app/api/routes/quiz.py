import random
from fastapi import APIRouter, Depends, HTTPException
from motor.motor_asyncio import AsyncIOMotorDatabase

from app.core.security import require_reset_guard
from app.db.mongodb import get_database
from app.schemas.quiz import QuizSubmitRequest
from app.services.crypto_service import encrypt
from app.services.ml_scoring import NeurotypeScoringEngine, compute_final_results

router = APIRouter(prefix="/quiz", tags=["quiz"])


@router.post("/submit")
async def submit_quiz(
    payload: QuizSubmitRequest,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """
    Submit quiz answers and compute neurotype scores using ML engine.

    Accepts either:
    1. Legacy format: { answers: [0, 1, 2, ...] } — flat index array
    2. New format: { answers: [...], engineState: {...}, questionMap: [...] }
       where engineState has accumulated Bayesian evidence
    """
    # Check if we have the ML engine state (new adaptive flow)
    engine_state = payload.engine_state if hasattr(payload, 'engine_state') else None
    question_map = payload.question_map if hasattr(payload, 'question_map') else None

    if engine_state:
        # ===== NEW ML-BASED FLOW =====
        engine = NeurotypeScoringEngine.from_dict(engine_state)
        results = compute_final_results(engine)
    else:
        # ===== LEGACY FLAT-ARRAY FLOW =====
        # Fetch questions from DB to map answers to categories
        raw_questions = await db.questions.find({}).to_list(length=500)
        questions = []
        for index, q in enumerate(raw_questions, start=1):
            questions.append({
                "id": q.get("id", str(q.get("_id", index))),
                "text": q.get("text", ""),
                "category": q.get("category", "General"),
                "options": q.get("options", []),
            })

        if not questions:
            raise HTTPException(status_code=500, detail="No questions in database.")

        # Use ML engine to process legacy answers
        engine = NeurotypeScoringEngine()
        for idx, option_index in enumerate(payload.answers):
            if option_index is None or idx >= len(questions):
                continue
            q = questions[idx]
            category = q["category"]
            if category not in ["ADHD", "ASD", "Dyslexia", "Dyspraxia", "Dyscalculia"]:
                continue
            options = q["options"]
            option_text = options[option_index] if 0 <= option_index < len(options) else ""
            engine.record_answer(category, option_text, option_index)

        results = compute_final_results(engine)

    # Extract results
    path_vector = results["pathVector"]
    dominant_type = results["neuroType"]
    scores = results["neuroScores"]
    confidence = results.get("confidence", {})

    # Persist to user document (encrypted)
    await db.users.update_one(
        {"_id": user["_id"]},
        {"$set": {
            "neuroType": encrypt(dominant_type),
            "pathVector": encrypt(path_vector),
        }},
    )

    # Store quiz results for progress tracking
    from datetime import datetime, timezone
    await db.quiz_results.insert_one({
        "email": user.get("email"),
        "scores": scores,
        "neuroType": dominant_type,
        "confidence": confidence,
        "pathVector": path_vector,
        "totalAnswered": results.get("totalAnswered", len(payload.answers)),
        "completedAt": datetime.now(timezone.utc),
    })

    return {
        "success": True,
        "pathVector": path_vector,
        "neuroScores": scores,
        "neuroType": dominant_type,
        "confidence": confidence,
        "totalAnswered": results.get("totalAnswered", 0),
    }


@router.post("/submit-batch")
async def submit_batch(
    payload: dict,
    user: dict = Depends(require_reset_guard),
    db: AsyncIOMotorDatabase = Depends(get_database),
):
    """
    Submit a batch of 5 answers during the adaptive quiz.
    Updates the ML engine state and returns intermediate scores.
    """
    answers = payload.get("answers", [])  # [{questionId, category, optionIndex, optionText}, ...]
    engine_state = payload.get("engineState", None)

    # Restore or create engine
    engine = NeurotypeScoringEngine.from_dict(engine_state) if engine_state else NeurotypeScoringEngine()

    # Process this batch
    for ans in answers:
        category = ans.get("category", "General")
        option_text = ans.get("optionText", "")
        option_index = ans.get("optionIndex", 0)
        if category in ["ADHD", "ASD", "Dyslexia", "Dyspraxia", "Dyscalculia"]:
            engine.record_answer(category, option_text, option_index)

    # Compute intermediate results
    scores = engine.get_posterior_scores()
    confidence = engine.get_confidence()

    return {
        "scores": scores,
        "confidence": confidence,
        "engineState": engine.to_dict(),
        "totalAnswered": len(engine.answer_history),
        "dominantSoFar": engine.get_dominant_type(),
    }
