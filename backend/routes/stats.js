
const express = require('express');
const UserStats = require('../models/UserStats');
const User = require('../models/User');
const router = express.Router();

router.get('/', async (req, res) => {
    const { email } = req.query;
    if (!email) return res.status(400).json({ message: 'Email required' });

    try {
        let stats = await UserStats.findOne({ email });

        if (!stats) {
            const user = await User.findOne({ email });
            const neuroType = user ? user.neuroType : 'General';

            let initialFocusScore = 80;
            if (neuroType === 'ADHD') initialFocusScore = 70;
            if (neuroType === 'ASD') initialFocusScore = 85;

            stats = new UserStats({
                email,
                overallProgress: 5,
                completedTasks: 0,
                studyTimeHours: 0,
                studyTimeMinutes: 15,
                focusScore: initialFocusScore,
                activeModules: 1,
                learningStreak: 1,
                avgFocusTime: 25
            });

            await stats.save();
            return res.json(stats);
        }

        // 🔥 LEARNING STREAK RESET LOGIC
        const now = new Date();
        const last = new Date(stats.lastUpdated);

        const diffDays = Math.floor(
            (now - last) / (1000 * 60 * 60 * 24)
        );

        if (diffDays > 2) {
            stats.learningStreak = 0;
            await stats.save();
        }

        res.json(stats);

    } catch (err) {
        console.error("Stats Error:", err);
        res.status(500).json({ message: 'Server Error' });
    }
});

router.post('/study-session', async (req, res) => {
    const { email, minutes } = req.body;
    if (!email || !minutes) {
        return res.status(400).json({ message: 'Email and minutes required' });
    }

    try {
        const stats = await UserStats.findOne({ email });
        if (!stats) return res.status(404).json({ message: 'Stats not found' });

        // ⏱ Study Time Calculation
        let totalMinutes = stats.studyTimeMinutes + minutes;
        let hoursToAdd = Math.floor(totalMinutes / 60);

        stats.studyTimeHours += hoursToAdd;
        stats.studyTimeMinutes = totalMinutes % 60;

        // 🔥 Learning streak logic
        const now = new Date();
        const last = new Date(stats.lastUpdated);

        const diffDays = Math.floor(
            (now - last) / (1000 * 60 * 60 * 24)
        );

        if (diffDays === 1) {
            stats.learningStreak += 1;
        } else if (diffDays > 2) {
            stats.learningStreak = 1; // restart streak
        }

        stats.lastUpdated = now;
        await stats.save();

        res.json(stats);

    } catch (err) {
        console.error(err);
        res.status(500).json({ message: 'Failed to update study time' });
    }
});



module.exports = router;
