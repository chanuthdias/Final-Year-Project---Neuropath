
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET;

if (!JWT_SECRET) {
    console.error("FATAL: JWT_SECRET is not defined in environment variables.");
    process.exit(1);
}

const verifyToken = (req, res, next) => {
    let token = null;

    // check httpOnly cookie
    if (req.headers.cookie) {
        const cookies = req.headers.cookie.split(';').reduce((acc, cookie) => {
            const [k, v] = cookie.trim().split('=');
            acc[k] = v;
            return acc;
        }, {});
        token = cookies['token'];
    }

    if (!token) {
        return res.status(401).json({ message: 'Not authenticated' });
    }

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.userId = decoded.id;
        req.userRole = decoded.role;
        next();
    } catch (err) {
        return res.status(401).json({ message: 'Invalid token' });
    }
};

module.exports = { verifyToken };
