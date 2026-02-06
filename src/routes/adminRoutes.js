const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { protect, adminOnly } = require('../middleware/auth');

router.use(protect);
router.use(adminOnly);

// Get all users with full details
router.get('/users', async (req, res) => {
    try {
        const users = await User.find().sort({ createdAt: -1 });
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

// Toggle user status
router.patch('/users/:userId/toggle', async (req, res) => {
    try {
        const user = await User.findById(req.params.userId);
        if (!user) return res.status(404).json({ message: 'User not found' });

        if (user.role === 'admin') return res.status(403).json({ message: 'Cannot disable admin' });

        user.isActive = !user.isActive;
        await user.save();

        res.json({ message: `User ${user.isActive ? 'enabled' : 'disabled'} successfully`, user });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
});

module.exports = router;
