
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
    password: {
        type: String, // Store hashed password
        select: false // Do not return by default
    },
    role: {
        type: String,
        enum: ['student', 'parent', 'teacher', 'admin'],
        default: 'student'
    },
    // Security Fields
    passwordResetRequired: {
        type: Boolean,
        default: false
    },
    sessionsRevokedAt: {
        type: Date,
        default: null
    },
    // Key Rotation Field
    tokenVersion: {
        type: Number,
        default: 0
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
