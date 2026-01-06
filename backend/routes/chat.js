
const express = require('express');
const { GoogleGenAI } = require("@google/genai");
const router = express.Router();

// Initialize the client with the server-side API key
// Updated to use GEMINI_API_KEY to match your .env configuration
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
    const { contents } = req.body;

    try {
        // Set headers for Server-Sent Events / Streaming response
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Transfer-Encoding', 'chunked');

        const responseStream = await ai.models.generateContentStream({
            model: 'gemini-3-flash-preview',
            contents: contents, // Pass the full conversation history
            config: {
                systemInstruction: `You are NeuroPath AI, a helpful, empathetic learning assistant designed to support neurodivergent students (ADHD, ASD, Dyslexia). 
                Provide simple, clear explanations suitable for neurodivergent learning styles.
                Keep answers concise, structured, and easy to read. Use bullet points where possible.`,
            },
        });

        for await (const chunk of responseStream) {
            // chunk.text() returns the string content of the chunk
            const text = chunk.text;
            if (text) {
                res.write(text);
            }
        }

        res.end();
    } catch (error) {
        console.error('Gemini API Error:', error);
        // If headers haven't been sent, send 500
        if (!res.headersSent) {
            res.status(500).json({ message: 'Failed to generate response from AI.' });
        } else {
            // If stream started, we can't send JSON, just end it
            res.end();
        }
    }
});

module.exports = router;
