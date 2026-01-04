const express = require('express');
const Question = require('../models/Question');

const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const questions = await Question.find();
        res.json(
            questions.map((q, index) => ({
                id: index + 1,     // frontend expects numeric id
                text: q.text,
                category: q.category,
                options: q.options
            }))
        );
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch questions' });
    }
});

module.exports = router;
