const mongoose = require('mongoose');

const QuestionSchema = new mongoose.Schema({
    text: { type: String, required: true },
    category: {
        type: String,
        enum: ['ADHD', 'ASD', 'Dyslexia', 'Dyspraxia', 'Dyscalculia', 'General'],
        required: true
    },
    options: {
        type: [String],
        required: true,
        validate: v => v.length === 4
    }
});

module.exports = mongoose.model('Question', QuestionSchema);
