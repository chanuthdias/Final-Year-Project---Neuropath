
const express = require('express');
const router = express.Router();

// Use explicit YOUTUBE_API_KEY or fall back to GEMINI_API_KEY/API_KEY if available
const YOUTUBE_API_KEY = process.env.YOUTUBE_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY;

router.get('/search', async (req, res) => {
    const { query } = req.query;

    if (!query) {
        return res.status(400).json({ message: 'Query is required' });
    }

    try {
        // Search for videos (type=video) to get direct lessons
        const maxResults = 9;
        const searchQuery = encodeURIComponent(`${query} course tutorial education`);

        const url = `https://www.googleapis.com/youtube/v3/search?part=snippet&maxResults=${maxResults}&q=${searchQuery}&type=video&key=${YOUTUBE_API_KEY}`;

        const response = await fetch(url);
        const data = await response.json();

        if (!response.ok) {
            console.error('YouTube API Error:', data);
            return res.status(response.status).json({ message: 'Error fetching from YouTube' });
        }

        if (!data.items) {
            return res.json([]);
        }

        // Clean up the response for the frontend
        const results = data.items.map(item => ({
            id: item.id.videoId, // Correctly mapping videoId
            title: item.snippet.title,
            description: item.snippet.description,
            thumbnail: item.snippet.thumbnails.high?.url || item.snippet.thumbnails.medium?.url,
            channelTitle: item.snippet.channelTitle,
            publishTime: item.snippet.publishTime
        }));

        res.json(results);

    } catch (error) {
        console.error('Server Error:', error);
        res.status(500).json({ message: 'Internal Server Error' });
    }
});

module.exports = router;
