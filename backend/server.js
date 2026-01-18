
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const questionRoutes = require('./routes/questionRoutes');
const chatRoutes = require('./routes/chat');
const youtubeRoutes = require('./routes/youtube');
const statsRoutes = require('./routes/stats');
const quizRoutes = require('./routes/quiz');

const app = express();

// CRITICAL: Trust Proxy for Render.com / Vercel
// This ensures req.ip returns the actual client IP (not the load balancer IP)
// and req.protocol correctly identifies 'https' vs 'http'.
app.set('trust proxy', 1);

// 1. HTTPS only: Enforce on Render.com/Vercel (free TLS)
// If we are in production and the request is not HTTPS, redirect.
app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'production' && req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(`https://${req.headers.host}${req.url}`);
    }
    next();
});

// Security Headers (Helmet)
app.use(helmet());

// 6. CORS: Restrict to localhost:3000 + production domain only
app.use(cors({
    origin: [
        'http://localhost:3000',           // Local Development
        'https://neuropath.render.com'     // Production Domain
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// 4. Rate limiting: Custom Middleware (100 req/min per IP)
const rateLimit = new Map();
const RATE_LIMIT_WINDOW = 60 * 1000; // 1 minute
const MAX_REQUESTS = 100;

// Memory Cleanup: Remove expired IPs every 5 minutes to prevent memory leaks
setInterval(() => {
    const now = Date.now();
    for (const [ip, timestamps] of rateLimit.entries()) {
        // Filter valid timestamps
        const valid = timestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW);
        if (valid.length === 0) {
            rateLimit.delete(ip);
        } else {
            rateLimit.set(ip, valid);
        }
    }
}, 5 * 60 * 1000);

const rateLimiter = (req, res, next) => {
    // With 'trust proxy' enabled above, req.ip will now be the correct User IP
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();

    if (!rateLimit.has(ip)) {
        rateLimit.set(ip, []);
    }

    const timestamps = rateLimit.get(ip);
    // Filter timestamps within the current window
    const validTimestamps = timestamps.filter(ts => now - ts < RATE_LIMIT_WINDOW);

    if (validTimestamps.length >= MAX_REQUESTS) {
        return res.status(429).json({ message: 'Too many requests, please try again later.' });
    }

    validTimestamps.push(now);
    rateLimit.set(ip, validTimestamps);
    next();
};

app.use(rateLimiter); // Apply globally

// 3. Database: MongoDB Atlas (Connection)
// Note: IP Whitelist is managed in Atlas Dashboard. Field encryption is handled in utils/crypto.js
mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error(err));

app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/quiz', quizRoutes);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
