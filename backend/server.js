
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
const quizRoutes = require('./routes/quiz'); // New Route

const app = express();

// Enforce HTTPS in production
app.use((req, res, next) => {
    if (process.env.NODE_ENV === 'production' && req.headers['x-forwarded-proto'] !== 'https') {
        return res.redirect(`https://${req.headers.host}${req.url}`);
    }
    next();
});

// Security Headers (Helmet)
app.use(helmet());

// Fix CORS: Explicitly allow frontend origin with credentials
app.use(cors({
    origin: [
        'http://localhost:3000',
        'http://localhost:5173',
        'https://neuropath.render.com'
    ],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json());

// --- Rate Limiting (Simple In-Memory Implementation) ---
const rateLimit = new Map();
const rateLimiter = (req, res, next) => {
    const ip = req.ip || req.connection.remoteAddress;
    const now = Date.now();
    const windowMs = 60 * 1000; // 1 minute
    const max = 100; // 100 requests per minute

    if (!rateLimit.has(ip)) {
        rateLimit.set(ip, []);
    }

    const timestamps = rateLimit.get(ip);
    const validTimestamps = timestamps.filter(ts => now - ts < windowMs);

    if (validTimestamps.length >= max) {
        return res.status(429).json({ message: 'Too many requests, please try again later.' });
    }

    validTimestamps.push(now);
    rateLimit.set(ip, validTimestamps);
    next();
};

app.use(rateLimiter); // Apply globally

mongoose.connect(process.env.MONGO_URI)
    .then(() => console.log('MongoDB Connected'))
    .catch(err => console.error(err));

app.use('/api/auth', authRoutes);
app.use('/api/questions', questionRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/youtube', youtubeRoutes);
app.use('/api/stats', statsRoutes);
app.use('/api/quiz', quizRoutes); // New Route

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
