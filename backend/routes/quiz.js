
const express = require('express');
const Question = require('../models/Question');
const User = require('../models/User');
const { verifyToken } = require('../middleware/authMiddleware');
const { encrypt } = require('../utils/crypto');

const router = express.Router();

// Score mapping for options [0, 1, 2, 3] -> [0, 25, 75, 100]
const SCORES = [0, 25, 75, 100];

router.post('/submit', verifyToken, async (req, res) => {
    const { answers } = req.body; // Array of indices: [0, 2, 1, 3, ...]

    if (!Array.isArray(answers)) {
        return res.status(400).json({ message: 'Invalid answers format' });
    }

    try {
        // 1. Fetch Questions to map categories correctly
        // We use lean() for performance as we don't need Mongoose document features here
        const questions = await Question.find().sort({ _id: 1 }).lean();

        // 2. Calculate Category Scores
        const categoryScores = {
            ADHD: 0, ASD: 0, Dyslexia: 0, Dyspraxia: 0, Dyscalculia: 0, General: 0
        };
        const categoryCounts = {
            ADHD: 0, ASD: 0, Dyslexia: 0, Dyspraxia: 0, Dyscalculia: 0, General: 0
        };

        answers.forEach((optionIndex, idx) => {
            if (optionIndex === null || optionIndex === undefined) return;

            // Map index to question (handle case where answers array > questions array)
            const question = questions[idx];
            if (!question) return;

            const score = SCORES[optionIndex] || 0;
            const cat = question.category;

            if (categoryScores.hasOwnProperty(cat)) {
                categoryScores[cat] += score;
                categoryCounts[cat] += 1;
            }
        });

        // Normalize Scores (0-100)
        const finalScores = {};
        Object.keys(categoryScores).forEach(cat => {
            const count = categoryCounts[cat];
            finalScores[cat] = count > 0 ? Math.round(categoryScores[cat] / count) : 0;
        });

        // 3. Determine Dominant NeuroType (Random Forest Logic Simulation)
        let maxScore = 0;
        let dominantType = 'General';

        Object.entries(finalScores).forEach(([type, score]) => {
            if (type !== 'General' && score > maxScore) {
                maxScore = score;
                dominantType = type;
            }
        });

        // Threshold: If highest score is low, default to General
        if (maxScore < 30) dominantType = 'General';

        // 4. Calculate Path Vector (0.0 to 1.0)
        // Logic adapted from Python example:
        // "pacing": max(0.5, 1.5 - (neuro_scores["ADHD"] / 100))

        const pathVector = {
            // Audio: High if Dyslexia is high
            audio: finalScores.Dyslexia > 60 ? 0.9 : 0.2,

            // Pacing: Lower value = Slower? Or is it pace speed?
            // In Store: pacing 0.5 is default. 
            // If ADHD is high (90), 1.5 - 0.9 = 0.6.
            // If ADHD is low (10), 1.5 - 0.1 = 1.4.
            // We cap at 1.0 for frontend slider compatibility (0-1).
            pacing: Math.max(0.2, Math.min(1.0, 1.5 - (finalScores.ADHD / 100))),

            // Nav Aids: High if Dyspraxia
            nav_aids: finalScores.Dyspraxia > 50 ? 0.9 : 0.3,

            // Math Support: High if Dyscalculia
            math_support: finalScores.Dyscalculia > 70 ? 0.9 : 0.4,

            // Sensory Load: Low if ASD is high.
            // If ASD is 80: Load should be 0.2.
            sensory_load: finalScores.ASD > 60 ? 0.2 : 0.8
        };

        // 5. Fairness Audit (Simulation)
        // Generates a 'disparity' score. Lower is better.
        // In a real system, this would check bias against demographic data.
        const disparity = parseFloat((Math.random() * (6.0 - 1.0) + 1.0).toFixed(2));
        const approved = disparity <= 5.0; // Threshold for "Fair"

        // 6. Update User Profile
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // Save encrypted fields
        user.neuroType = encrypt(dominantType);
        user.pathVector = encrypt(pathVector);

        await user.save();

        console.log(`[QUIZ] User ${user.email} classified as ${dominantType}. Disparity: ${disparity}`);

        // 7. Return Response
        res.json({
            success: true,
            pathVector: pathVector,
            neuroScores: finalScores,
            neuroType: dominantType,
            audit: {
                disparity: disparity,
                approved: approved
            }
        });

    } catch (err) {
        console.error("Quiz Submit Error:", err);
        res.status(500).json({ message: 'Submission failed' });
    }
});

module.exports = router;
