
const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const User = require('../models/User');
const UserStats = require('../models/UserStats'); // Added import
const { encrypt, decrypt, hash } = require('../utils/crypto');
const { verifyToken } = require('../middleware/authMiddleware');
const { revokeToken } = require('../utils/tokenBlocklist');

const router = express.Router();
const JWT_SECRET = process.env.JWT_SECRET;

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

// Helper: Sign Token with Version
const signToken = (user) => {
    return jwt.sign(
        {
            id: user._id,
            role: user.role,
            v: user.tokenVersion || 0 // Embed current key version
        },
        JWT_SECRET,
        { expiresIn: '1d' }
    );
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
        passwordResetRequired: user.passwordResetRequired, // Expose this flag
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
            const selectedRole = role && ['student', 'parent', 'teacher'].includes(role) ? role : 'student';

            user = await User.create({
                name,
                email,
                googleId,
                role: selectedRole,
                neuroType: encrypt('General'),
                tokenVersion: 0
            });
        } else if (!user.googleId) {
            // Link existing account
            user.googleId = googleId;
            await user.save();
        }

        const sessionToken = signToken(user);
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

/* ---------------- SIMULATE COMPROMISE (Rotate User Key) ---------------- */
router.post('/simulate-compromise', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // 1. Set reset required flag
        user.passwordResetRequired = true;

        // 2. Rotate Key: Increment token version
        // This instantly invalidates any JWT signed with the previous version
        user.tokenVersion = (user.tokenVersion || 0) + 1;

        // 3. (Legacy/Backup) Set time-based revocation
        user.sessionsRevokedAt = new Date();

        await user.save();

        console.log(`[SECURITY] Account compromised. Keys rotated for user: ${user.email}`);

        res.json({ success: true, message: 'Account flagged. Keys rotated.' });
    } catch (error) {
        res.status(500).json({ message: 'Error simulating compromise' });
    }
});

/* ---------------- ROTATE GLOBAL KEYS (Admin/System) ---------------- */
// In a real app, protect this with ADMIN role check
router.post('/rotate-global-keys', verifyToken, async (req, res) => {
    try {
        // "Force re-authentication for all users"
        // We simulate this by incrementing everyone's tokenVersion by 1.
        await User.updateMany({}, { $inc: { tokenVersion: 1 } });

        console.log(`[SECURITY] GLOBAL KEY ROTATION TRIGGERED by ${req.userId}`);

        res.json({ success: true, message: 'Global keys rotated. All users must re-authenticate.' });
    } catch (error) {
        console.error("Global rotation failed", error);
        res.status(500).json({ message: 'Global rotation failed' });
    }
});

/* ---------------- PASSWORD RESET (Remediation) ---------------- */
router.post('/reset-password', verifyToken, async (req, res) => {
    try {
        const { newPassword } = req.body;

        if (!newPassword || newPassword.length < 8) {
            return res.status(400).json({ message: 'Password must be at least 8 characters' });
        }

        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        const hashedPassword = hash(newPassword);
        user.password = hashedPassword;

        // 2. Clear security flag
        user.passwordResetRequired = false;

        // 3. Rotate Key AGAIN to ensure the session used to reset (restricted) is also now invalid,
        // and we issue a fresh full-access token.
        user.tokenVersion = (user.tokenVersion || 0) + 1;
        user.sessionsRevokedAt = new Date();

        await user.save();

        // 4. Issue FRESH token with NEW version
        const newToken = signToken(user);
        setTokenCookie(res, newToken);

        console.log(`[SECURITY] Password reset successful. New keys issued for: ${user.email}`);

        res.json({ success: true, message: 'Password reset successful. Account unlocked.' });

    } catch (error) {
        console.error(error);
        res.status(500).json({ message: 'Password reset failed' });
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

/* ---------------- DELETE ACCOUNT ---------------- */
router.delete('/delete-account', verifyToken, async (req, res) => {
    try {
        const user = await User.findById(req.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        // 1. Delete associated stats
        await UserStats.deleteOne({ email: user.email });

        // 2. Delete the user document (Hard Delete to allow re-registration)
        await User.findByIdAndDelete(req.userId);

        // 3. Clear cookie
        res.clearCookie('token');

        console.log(`[ACCOUNT DELETED] User ${user.email} deleted their account.`);

        res.json({ success: true, message: 'Account deleted successfully.' });
    } catch (error) {
        console.error("Delete account error:", error);
        res.status(500).json({ message: 'Failed to delete account' });
    }
});

/* ---------------- LOGOUT & REVOKE ---------------- */
router.post('/logout', (req, res) => {
    // 1. Extract Token with robust parsing
    let token = null;
    if (req.headers.cookie) {
        const cookies = req.headers.cookie.split(';').reduce((acc, cookie) => {
            const [key, ...valParts] = cookie.trim().split('=');
            const val = valParts.join('=');
            if (key && val) acc[key] = val;
            return acc;
        }, {});
        token = cookies['token'];
    }

    // 2. Revoke Token on Server Side (Blocklist)
    if (token) {
        try {
            const decoded = jwt.decode(token);
            if (decoded && decoded.exp) {
                const now = Math.floor(Date.now() / 1000);
                const timeRemaining = decoded.exp - now;
                if (timeRemaining > 0) {
                    revokeToken(token, timeRemaining);
                }
            }
        } catch (e) {
            console.error("Error revoking token on logout", e);
        }
    }

    // 3. Clear Cookie
    res.clearCookie('token');
    res.json({ success: true });
});

module.exports = router;
