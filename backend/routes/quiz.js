
const express = require('express');
const UserStats = require('../models/UserStats');
const User = require('../models/User');
const { verifyToken } = require('../middleware/authMiddleware');
const { encrypt, decrypt } = require('../utils/crypto');

const router = express.Router();

// Strict Input Validation Schema (Manual Zod-like)
const validateQuizSubmission = (data) => {
    if (!data || typeof data !== 'object') return false;
    if (!Array.isArray(data.answers)) return false;
    // Ensure every answer is a number (index)
    return data.answers.every(a => typeof a === 'number' && a >= 0 && a <= 4);
};

router.post('/submit', verifyToken, async (req, res) => {
    const { answers, quizId } = req.body;

    if (!validateQuizSubmission(req.body)) {
        return res.status(400).json({ message: 'Invalid quiz data format' });
    }

    try {
        const user = await User.findById(req.userId);
        let stats = await UserStats.findOne({ email: user.email });

        if (!stats) {
            return res.status(404).json({ message: 'Stats profile not found' });
        }

        // Calculate Score (Simple Mock Logic)
        // In prod, fetch Answer Key from DB using quizId
        const scoreRaw = answers.length * 10; 
        
        // Decrypt current progress to update it
        let currentProgress = parseInt(decrypt(stats.overallProgress) || "0");
        let currentFocus = parseInt(decrypt(stats.focusScore) || "0");

        // Update Values
        currentProgress = Math.min(100, currentProgress + 5);
        currentFocus = Math.min(100, currentFocus + 2);

        // Encrypt and Save
        stats.overallProgress = encrypt(String(currentProgress));
        stats.focusScore = encrypt(String(currentFocus));
        stats.completedTasks += 1;
        stats.lastUpdated = Date.now();

        await stats.save();

        res.json({ 
            success: true, 
            newProgress: currentProgress,
            message: 'Quiz submitted successfully' 
        });

    } catch (err) {
        console.error("Quiz Submit Error:", err);
        res.status(500).json({ message: 'Submission failed' });
    }
});

module.exports = router;
