
const express = require('express');
const bcrypt = require('bcryptjs');
const User = require('../models/User');

const router = express.Router();

/* ---------------- SIGNUP ---------------- */
router.post('/signup', async (req, res) => {
    try {
        const { name, email, password } = req.body;

        // Validate input
        if (!name || !email || !password) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
            return res.status(400).json({ message: 'Email already registered' });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const user = await User.create({
            name,
            email,
            password: hashedPassword,
            neuroType: 'General'
        });

        res.status(201).json({
            user: {
                name: user.name,
                email: user.email,
                neuroType: user.neuroType
            }
        });
    } catch (error) {
        console.error('Signup error:', error);
        res.status(500).json({ message: 'Signup failed' });
    }
});

/* ---------------- LOGIN ---------------- */
router.post('/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        const user = await User.findOne({ email });
        if (!user) {
            return res.status(400).json({ message: 'User not found' });
        }

        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
            return res.status(400).json({ message: 'Invalid password' });
        }

        res.json({
            user: {
                name: user.name,
                email: user.email,
                neuroType: user.neuroType || 'General'
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ message: 'Login failed' });
    }
});

/* ---------------- UPDATE NEUROTYPE ---------------- */
router.put('/update-neurotype', async (req, res) => {
    try {
        const { email, neuroType } = req.body;
        // Find user by email and update neuroType
        const user = await User.findOneAndUpdate(
            { email },
            { neuroType },
            { new: true } // return updated document
        );

        if (!user) {
            return res.status(404).json({ message: 'User not found' });
        }

        res.json({ success: true, neuroType: user.neuroType });
    } catch (error) {
        console.error('Update error:', error);
        res.status(500).json({ message: 'Update failed' });
    }
});

module.exports = router;
