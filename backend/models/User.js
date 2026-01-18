
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true
    },
    email: {
        type: String,
        required: true,
        unique: true
    },
    role: {
        type: String,
        enum: ['student', 'parent', 'teacher', 'admin'],
        default: 'student'
    },
    // Encrypted Fields
    neuroType: {
        type: String,
        default: 'General'
    },
    pathVector: {
        type: String
    },
    moodLogs: [{
        timestamp: { type: Date, default: Date.now },
        mood: String // Encrypted
    }],

    googleId: String,
    magicLinkToken: String,
    magicLinkExpires: Date
});

module.exports = mongoose.model('User', UserSchema);
