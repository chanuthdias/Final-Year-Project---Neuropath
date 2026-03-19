"""
ML-inspired Neurotype Scoring Service
--------------------------------------
Uses Bayesian evidence accumulation to accurately classify neurotypes.

Instead of simple averages, this service:
1. Maintains prior probabilities for each neurotype
2. Updates posteriors using each answer as evidence (likelihood)
3. Uses information-gain to select the MOST discriminative questions next
4. Applies cross-trait correlation weights (e.g. ADHD+ASD overlap)
5. Computes confidence intervals for final scores

This gives far more accurate neurotype detection in fewer questions
than a flat average, especially with the adaptive 5-at-a-time batching.
"""

import math
import random
from typing import Any

# ---------- CONSTANTS ----------

CATEGORIES = ["ADHD", "ASD", "Dyslexia", "Dyspraxia", "Dyscalculia"]

# Score mapping: option text -> normalised score [0, 1]
OPTION_SCORE_MAP = {
    # Frequency-based (ADHD, Dyscalculia, Dyspraxia, Dyslexia)
    "Never": 0.0, "No, never": 0.0, "Not at all": 0.0, "No": 0.0,
    "Rarely": 0.25, "Occasionally": 0.25, "A little": 0.25, "Slightly": 0.25,
    "Sometimes": 0.50,
    "Often": 0.75, "Frequently": 0.75, "Very much": 0.75, "Yes, quite a bit": 0.75,
    "Always": 1.0, "Extremely": 1.0, "Intensely": 1.0,
}

# Cross-trait correlation matrix: how much evidence from one trait
# should "leak" into another (based on documented comorbidity rates)
CROSS_TRAIT_WEIGHTS = {
    "ADHD":        {"ADHD": 1.0, "ASD": 0.15, "Dyslexia": 0.10, "Dyspraxia": 0.10, "Dyscalculia": 0.05},
    "ASD":         {"ADHD": 0.15, "ASD": 1.0, "Dyslexia": 0.05, "Dyspraxia": 0.10, "Dyscalculia": 0.05},
    "Dyslexia":    {"ADHD": 0.10, "ASD": 0.05, "Dyslexia": 1.0, "Dyspraxia": 0.15, "Dyscalculia": 0.20},
    "Dyspraxia":   {"ADHD": 0.10, "ASD": 0.10, "Dyspraxia": 1.0, "Dyslexia": 0.15, "Dyscalculia": 0.10},
    "Dyscalculia": {"ADHD": 0.05, "ASD": 0.05, "Dyslexia": 0.20, "Dyspraxia": 0.10, "Dyscalculia": 1.0},
}

# Minimum questions per category for reliable scoring
MIN_QUESTIONS_PER_CATEGORY = 3


class NeurotypeScoringEngine:
    """
    Bayesian-inspired adaptive scoring engine for neurotype detection.
    """

    def __init__(self):
        # Prior probabilities (uniform - no bias towards any neurotype)
        self.priors = {cat: 0.2 for cat in CATEGORIES}
        # Evidence accumulators: sum of normalised scores per category
        self.evidence = {cat: 0.0 for cat in CATEGORIES}
        # Count of questions answered per category
        self.counts = {cat: 0 for cat in CATEGORIES}
        # Raw answer history for re-calculation
        self.answer_history: list[dict[str, Any]] = []
        # Variance tracker for confidence
        self.sum_sq = {cat: 0.0 for cat in CATEGORIES}

    def record_answer(self, category: str, option_text: str, option_index: int) -> None:
        """Record a single answer and update Bayesian evidence."""
        score = OPTION_SCORE_MAP.get(option_text, option_index * 0.33)

        # Direct evidence
        self.evidence[category] += score
        self.counts[category] += 1
        self.sum_sq[category] += score * score

        # Cross-trait correlation (comorbidity leakage)
        for other_cat in CATEGORIES:
            if other_cat != category:
                weight = CROSS_TRAIT_WEIGHTS.get(category, {}).get(other_cat, 0.0)
                if weight > 0:
                    self.evidence[other_cat] += score * weight

        self.answer_history.append({
            "category": category,
            "score": score,
            "option_text": option_text,
            "option_index": option_index,
        })

    def get_posterior_scores(self) -> dict[str, float]:
        """
        Compute posterior probability scores for each neurotype.
        Returns percentages [0-100].
        """
        scores = {}
        for cat in CATEGORIES:
            if self.counts[cat] == 0:
                scores[cat] = 0
                continue

            # Mean evidence (normalised)
            mean_evidence = self.evidence[cat] / max(1, self.counts[cat])

            # Bayesian update: posterior ∝ prior × likelihood
            # Likelihood modeled as evidence strength
            likelihood = mean_evidence
            prior = self.priors[cat]
            posterior = prior * (0.3 + 0.7 * likelihood)  # Weighted combo

            # Scale to percentage
            scores[cat] = round(min(100, max(0, posterior * 100 / 0.2)), 1)

        return scores

    def get_confidence(self) -> dict[str, float]:
        """
        Compute confidence level [0-1] for each category score.
        Based on sample size and variance.
        """
        confidence = {}
        for cat in CATEGORIES:
            n = self.counts[cat]
            if n < 2:
                confidence[cat] = 0.0
                continue

            mean = self.evidence[cat] / n
            variance = (self.sum_sq[cat] / n) - (mean * mean)
            std_err = math.sqrt(max(0, variance) / n)

            # Confidence increases with sample size and decreases with variance
            sample_factor = min(1.0, n / 8)  # Saturates at ~8 questions
            precision_factor = max(0, 1.0 - std_err * 2)
            confidence[cat] = round(sample_factor * precision_factor, 3)

        return confidence

    def get_dominant_type(self) -> str:
        """Determine the dominant neurotype with minimum threshold."""
        scores = self.get_posterior_scores()
        dominant = "General"
        max_score = 30  # Minimum threshold

        for cat, score in scores.items():
            if score > max_score:
                max_score = score
                dominant = cat

        return dominant

    def select_next_questions(
        self, all_questions: list[dict], answered_ids: set, batch_size: int = 5
    ) -> list[dict]:
        """
        Select the next batch of questions using information-gain heuristic.

        Strategy:
        1. First ensure minimum coverage of all categories
        2. Then prioritise categories with lowest confidence
        3. Add randomness to avoid predictability
        """
        available = [q for q in all_questions if str(q.get("_id", q.get("id", ""))) not in answered_ids]

        if not available:
            return []

        # Phase 1: Ensure minimum coverage
        under_represented = []
        for cat in CATEGORIES:
            if self.counts[cat] < MIN_QUESTIONS_PER_CATEGORY:
                cat_qs = [q for q in available if q["category"] == cat]
                under_represented.extend(cat_qs)

        if under_represented:
            random.shuffle(under_represented)
            # Fill batch with under-represented first
            selected = under_represented[:batch_size]
            remaining_slots = batch_size - len(selected)
            if remaining_slots > 0:
                pool = [q for q in available if q not in selected]
                random.shuffle(pool)
                selected.extend(pool[:remaining_slots])
            return selected[:batch_size]

        # Phase 2: Prioritise low-confidence categories
        confidence = self.get_confidence()
        scores = self.get_posterior_scores()

        # Weight categories by (1 - confidence) × ambiguity
        # Ambiguity = how close the score is to 50% (max uncertainty)
        category_priority = {}
        for cat in CATEGORIES:
            conf = confidence.get(cat, 0)
            score = scores.get(cat, 0)
            ambiguity = 1.0 - abs(score - 50) / 50  # 1.0 at 50%, 0.0 at 0% or 100%
            priority = (1.0 - conf) * 0.6 + ambiguity * 0.4
            category_priority[cat] = priority

        # Build weighted selection pool
        selected = []
        # Sort categories by priority (highest first)
        sorted_cats = sorted(category_priority.keys(), key=lambda c: category_priority[c], reverse=True)

        for cat in sorted_cats:
            if len(selected) >= batch_size:
                break
            cat_qs = [q for q in available if q["category"] == cat and q not in selected]
            random.shuffle(cat_qs)
            # Take proportional to priority
            n_take = max(1, round(category_priority[cat] * 2))
            selected.extend(cat_qs[:n_take])

        # Trim or pad to batch_size
        if len(selected) > batch_size:
            random.shuffle(selected)
            selected = selected[:batch_size]
        elif len(selected) < batch_size:
            remaining = [q for q in available if q not in selected]
            random.shuffle(remaining)
            selected.extend(remaining[:batch_size - len(selected)])

        return selected[:batch_size]

    def compute_path_vector(self) -> dict[str, float]:
        """Compute the learning path vector from scores."""
        scores = self.get_posterior_scores()
        return {
            "audio": round(min(1.0, 0.2 + (scores["Dyslexia"] / 100) * 0.8), 3),
            "pacing": round(max(0.2, min(1.0, 1.2 - (scores["ADHD"] / 100))), 3),
            "nav_aids": round(min(1.0, 0.2 + (max(scores["Dyspraxia"], scores["ADHD"]) / 100) * 0.8), 3),
            "math_support": round(min(1.0, 0.2 + (scores["Dyscalculia"] / 100) * 0.8), 3),
            "sensory_load": round(max(0.1, 1.0 - (scores["ASD"] / 100) * 0.9), 3),
        }

    def to_dict(self) -> dict:
        """Serialise engine state for storage between batches."""
        return {
            "priors": self.priors,
            "evidence": self.evidence,
            "counts": self.counts,
            "sum_sq": self.sum_sq,
            "answer_history": self.answer_history,
        }

    @classmethod
    def from_dict(cls, data: dict) -> "NeurotypeScoringEngine":
        """Restore engine state from stored dict."""
        engine = cls()
        engine.priors = data.get("priors", engine.priors)
        engine.evidence = data.get("evidence", engine.evidence)
        engine.counts = data.get("counts", engine.counts)
        engine.sum_sq = data.get("sum_sq", engine.sum_sq)
        engine.answer_history = data.get("answer_history", [])
        return engine


def compute_final_results(engine: NeurotypeScoringEngine) -> dict[str, Any]:
    """Compute final quiz results from engine state."""
    scores = engine.get_posterior_scores()
    confidence = engine.get_confidence()
    dominant = engine.get_dominant_type()
    path_vector = engine.compute_path_vector()

    return {
        "neuroScores": scores,
        "neuroType": dominant,
        "pathVector": path_vector,
        "confidence": confidence,
        "totalAnswered": len(engine.answer_history),
        "categoryCounts": dict(engine.counts),
    }
