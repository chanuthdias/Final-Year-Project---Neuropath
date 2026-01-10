
const express = require('express');
const { GoogleGenAI } = require("@google/genai");
const router = express.Router();

// Initialize the client with the server-side API key
// Updated to use process.env.API_KEY to match strict guidelines
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

router.post('/', async (req, res) => {
    const { contents, systemContext } = req.body;

    try {
        // Set headers for Server-Sent Events / Streaming response
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Transfer-Encoding', 'chunked');

        // Construct dynamic system instruction based on client feedback
        let baseInstruction = `You are NeuroPath AI, a helpful, empathetic learning assistant designed to support neurodivergent students.
        Provide simple, clear explanations suitable for neurodivergent learning styles.`;

        if (systemContext) {
            baseInstruction += `\nUSER PROFILE CONTEXT: ${systemContext}`;
        }

        const responseStream = await ai.models.generateContentStream({
            model: 'gemini-3-flash-preview',
            contents: contents, // Pass the full conversation history
            config: {
                systemInstruction: baseInstruction,
            },
        });

        for await (const chunk of responseStream) {
            // chunk.text contains the string content of the chunk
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
