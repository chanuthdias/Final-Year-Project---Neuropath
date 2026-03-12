
const jwt = require('jsonwebtoken');
const { isTokenRevoked } = require('../utils/tokenBlocklist');
const User = require('../models/User'); // Import User model

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    console.error("FATAL: JWT_SECRET is not defined in environment variables.");
    process.exit(1);
}

const verifyToken = async (req, res, next) => {
    let token = null;

    // Check httpOnly cookie with robust parsing
    if (req.headers.cookie) {
        const cookies = req.headers.cookie.split(';').reduce((acc, cookie) => {
            const [key, ...valParts] = cookie.trim().split('=');
            const val = valParts.join('=');
            if (key && val) acc[key] = val;
            return acc;
        }, {});
        token = cookies['token'];
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authenticated' });
    }

    // Security: Check Blocklist immediately
    if (isTokenRevoked(token)) {
        return res.status(401).json({ message: 'Token has been revoked/invalidated.' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);

        // Fetch user to check dynamic security flags
        const user = await User.findById(decoded.id);
        if (!user) return res.status(401).json({ message: 'User not found' });

        // 1. Key Rotation Check (Per-User Key)
        // If the token's version (v) does not match the user's current tokenVersion,
        // it means the key has been rotated and this token is invalid.
        if (decoded.v !== undefined && decoded.v !== user.tokenVersion) {
            return res.status(401).json({ message: 'Session invalid due to key rotation.' });
        }

        // 2. Session Revocation Check (Time-based fallback)
        if (user.sessionsRevokedAt) {
            const tokenTime = decoded.iat * 1000;
            if (tokenTime < user.sessionsRevokedAt.getTime()) {
                return res.status(401).json({ message: 'Session expired due to security reset.' });
            }
        }

        // 3. Forced Password Reset Check
        // If reset is required, block all routes EXCEPT the reset endpoint and logout
        if (user.passwordResetRequired) {
            const allowedPaths = ['/reset-password', '/logout'];
            // Simple check to see if current path ends with allowed path (handling sub-routers)
            const isAllowed = allowedPaths.some(path => req.originalUrl.endsWith(path));

            if (!isAllowed) {
                return res.status(403).json({
                    code: 'PASSWORD_RESET_REQUIRED',
                    message: 'Security Alert: You must reset your password to proceed.'
                });
            }
        }

        req.userId = decoded.id;
        req.userRole = decoded.role;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

module.exports = { verifyToken };
