
const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const { encrypt, decrypt, hash } = require('../utils/crypto');
const { verifyToken } = require('../middleware/authMiddleware');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET || 'super_secret_jwt_key_change_in_prod';

// Helper: Strict Input Validation
const validateInput = (data, type) => {
    if (!data) return false;
    if (type === 'email') {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(data) && data.length < 255;
    }
    if (type === 'name') {
        return typeof data === 'string' && data.length >= 2 && data.length < 100 && /^[a-zA-Z\s]*$/.test(data);
    }
    return true;
};

// Helper to set HttpOnly Cookie
const setTokenCookie = (res, token) => {
    const cookieOptions = {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict', // CSRF Protection
        maxAge: 24 * 60 * 60 * 1000
    };
    res.cookie('token', token, cookieOptions);
};

const sanitizeUser = (user) => {
    return {
        name: user.name,
        email: user.email,
        role: user.role,
        neuroType: decrypt(user.neuroType),
        pathVector: user.pathVector ? decrypt(user.pathVector) : undefined
    };
};

/* ---------------- GOOGLE LOGIN (Primary Auth) ---------------- */
router.post('/google-auth', async (req, res) => {
    try {
        const { email, name, googleId, role } = req.body;

        if (!validateInput(email, 'email')) return res.status(400).json({ message: 'Invalid email' });
        if (!googleId) return res.status(400).json({ message: 'Invalid Google ID' });

        let user = await User.findOne({ email });

        if (!user) {
            // Create new user
            // Role is optional from frontend, defaults to student
            const selectedRole = role && ['student', 'parent', 'teacher'].includes(role) ? role : 'student';

            user = await User.create({
                name,
                email,
                googleId,
                role: selectedRole,
                neuroType: encrypt('General')
            });
        } else if (!user.googleId) {
            // Link existing account
            user.googleId = googleId;
            await user.save();
        }

        const sessionToken = jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: '1d' });
        setTokenCookie(res, sessionToken);

        res.json({ user: sanitizeUser(user) });

    } catch (error) {
        console.error('Google auth error:', error);
        res.status(500).json({ message: 'Google auth failed' });
    }
});

/* ---------------- GET CURRENT USER ---------------- */
router.get('/me', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(401).json({ message: 'User not found' });
        res.json({ user: sanitizeUser(user) });
    } catch (error) {
        res.status(401).json({ message: 'Invalid session' });
    }
});

/* ---------------- UPDATE NEUROTYPE ---------------- */
router.put('/update-neurotype', verifyToken, async (req, res) => {
    try {
        const { neuroType } = req.body;
        const validTypes = ['ADHD', 'ASD', 'Dyslexia', 'Dyspraxia', 'Dyscalculia', 'General'];
        if (!validTypes.includes(neuroType)) return res.status(400).json({ message: 'Invalid NeuroType' });

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        user.neuroType = encrypt(neuroType);
        await user.save();

        res.json({ success: true, neuroType });
    } catch (error) {
        res.status(500).json({ message: 'Update failed' });
    }
});

/* ---------------- UPDATE PATH VECTOR ---------------- */
router.put('/update-path-vector', verifyToken, async (req, res) => {
    try {
        const { pathVector } = req.body;
        if (!pathVector || typeof pathVector !== 'object') return res.status(400).json({ message: 'Invalid vector' });

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const anonymizedId = hash(user._id.toString());
        const vectorHash = hash(pathVector);
        console.log(`[AUDIT] User ${anonymizedId} updated PathVector. Hash: ${vectorHash}`);

        user.pathVector = encrypt(pathVector);
        await user.save();

        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: 'Update failed' });
    }
});

/* ---------------- LOG MOOD ---------------- */
router.post('/log-mood', verifyToken, async (req, res) => {
    try {
        const { mood } = req.body;
        const user = await User.findById(req.userId);
        user.moodLogs.push({ timestamp: new Date(), mood: encrypt(mood) });
        await user.save();
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ message: 'Logging failed' });
    }
});

/* ---------------- LOGOUT ---------------- */
router.post('/logout', (req, res) => {
    res.clearCookie('token');
    res.json({ success: true });
});

module.exports = router;
