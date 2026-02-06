const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { protect } = require('../middleware/auth');
const messageController = require('../controllers/messageController');

// Multer configuration for file validation
const storage = multer.memoryStorage();
const upload = multer({
    storage: storage,
    limits: {
        fileSize: 5 * 1024 * 1024 // 5MB limit
    },
    fileFilter: (req, file, cb) => {
        const filetypes = /jpeg|jpg|png|gif/;
        const extname = filetypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = filetypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Only images (jpeg, jpg, png, gif) are allowed!'));
        }
    }
});

router.use(protect);

router.get('/users', messageController.getUsers);
router.get('/:userId', messageController.getMessages);
router.post('/send', upload.single('image'), messageController.sendMessage);
router.delete('/:messageId', messageController.deleteMessage);

module.exports = router;
