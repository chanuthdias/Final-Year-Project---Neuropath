
const express = require('express');
const UserStats = require('../models/UserStats');
const User = require('../models/User');
const { verifyToken } = require('../middleware/authMiddleware');
const { encrypt, decrypt } = require('../utils/crypto');

const router = express.Router();

router.get('/', verifyToken, async (req, res) => {
    try {
        let targetEmail;

        // RBAC: Determine whose stats to fetch
        if (req.userRole === 'student') {
            // Students can ONLY see their own stats
            const user = await User.findById(req.userId);
            targetEmail = user.email;
        } else if (req.userRole === 'teacher' || req.userRole === 'parent') {
            // Teachers can query by student email
            if (!req.query.email) return res.status(400).json({ message: 'Student email required' });
            targetEmail = req.query.email;
        } else {
            return res.status(403).json({ message: 'Unauthorized role' });
        }

        let stats = await UserStats.findOne({ email: targetEmail });

        // Lazy initialization for new users
        if (!stats) {
            if (req.userRole !== 'student') return res.status(404).json({ message: 'Student stats not found' });

            const user = await User.findById(req.userId);
            // Default Values (Encrypted)
            stats = new UserStats({
                email: targetEmail,
                overallProgress: encrypt("5"),
                focusScore: encrypt("80"),
                completedTasks: 0,
                studyTimeHours: 0,
                studyTimeMinutes: 15,
                activeModules: 1,
                learningStreak: 1,
                avgFocusTime: 25
            });
            await stats.save();
        }

        // Decrypt sensitive fields
        const decryptedStats = stats.toObject();
        decryptedStats.overallProgress = parseInt(decrypt(stats.overallProgress) || "0");
        decryptedStats.focusScore = parseInt(decrypt(stats.focusScore) || "0");

        // Privacy: Anonymize if viewer is not the owner (e.g. Teacher view)
        if (req.userRole === 'teacher') {
            decryptedStats.email = "REDACTED";
            // In a real app, you might map this to a Student ID instead
        }

        res.json(decryptedStats);

    } catch (err) {
        console.error("Stats Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

module.exports = router;
