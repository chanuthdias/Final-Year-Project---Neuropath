
const mongoose = require('mongoose');

const UserStatsSchema = new mongoose.Schema({
    email: { type: String, required: true, unique: true },
    overallProgress: { type: Number, default: 0 },
    completedTasks: { type: Number, default: 0 },
    studyTimeHours: { type: Number, default: 0 },
    studyTimeMinutes: { type: Number, default: 0 },
    focusScore: { type: Number, default: 0 },
    activeModules: { type: Number, default: 0 },
    learningStreak: { type: Number, default: 0 },
    avgFocusTime: { type: Number, default: 0 },
    lastUpdated: { type: Date, default: Date.now }
});

module.exports = mongoose.model('UserStats', UserStatsSchema);
