const Message = require('../models/Message');
const User = require('../models/User');
const { extractMetadata } = require('../services/imageService');
const path = require('path');
const { userSocketMap } = require('../sockets/socketMain');

exports.getUsers = async (req, res) => {
    try {
        const query = { _id: { $ne: req.user._id } };

        if (req.user.role !== 'admin') {
            query.role = { $ne: 'admin' };
        }

        const users = await User.find(query)
            .select('email displayName isOnline lastSeen role isActive');
        res.json(users);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.getMessages = async (req, res) => {
    try {
        const { userId } = req.params;

        if (req.user.role !== 'admin') {
            const targetUser = await User.findById(userId);
            if (!targetUser || targetUser.role === 'admin') {
                return res.status(404).json({ message: 'User not found' });
            }
        }

        const messages = await Message.find({
            $or: [
                { sender: req.user._id, receiver: userId },
                { sender: userId, receiver: req.user._id }
            ]
        }).sort({ createdAt: 1 });
        res.json(messages);
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};

exports.sendMessage = async (req, res) => {
    try {
        const { receiverId, type, content, location } = req.body;

        if (req.user.role !== 'admin') {
            const targetUser = await User.findById(receiverId);
            if (!targetUser || targetUser.role === 'admin') {
                return res.status(404).json({ message: 'User not found' });
            }
        }

        // Check if receiver is online to set status
        const isReceiverOnline = userSocketMap.has(receiverId);

        let messageData = {
            sender: req.user._id,
            receiver: receiverId,
            type: type || 'text',
            content: content,
            status: isReceiverOnline ? 'delivered' : 'sent',
            deliveredAt: isReceiverOnline ? new Date() : null
        };

        if (location) {
            try {
                const locObj = typeof location === 'string' ? JSON.parse(location) : location;
                messageData.location = locObj;
            } catch (e) {
                console.error("Location parse error", e);
            }
        }

        if (req.file) {
            const fs = require('fs');
            const filename = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(req.file.originalname);
            const uploadDir = path.join(__dirname, '../../uploads');

            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            const uploadPath = path.join(uploadDir, filename);
            fs.writeFileSync(uploadPath, req.file.buffer);

            messageData.type = 'image';
            messageData.content = `/uploads/${filename}`;
            const metadata = extractMetadata(req.file.buffer);
            messageData.metadata = metadata;
        }

        const message = await Message.create(messageData);
        const populatedMessage = await Message.findById(message._id).populate('sender', 'displayName email');

        // Real-time socket emission
        const receiverSocketId = userSocketMap.get(receiverId);
        if (receiverSocketId && req.io) {
            req.io.to(receiverSocketId).emit('newMessage', populatedMessage);
        }

        res.status(201).json(populatedMessage);
    } catch (error) {
        console.error('Send message error:', error);
        res.status(500).json({ message: 'Server error' });
    }
};

exports.deleteMessage = async (req, res) => {
    try {
        const { messageId } = req.params;
        const message = await Message.findById(messageId);

        if (!message) {
            return res.status(404).json({ message: 'Message not found' });
        }

        // Only the original sender can delete their own message
        if (message.sender.toString() !== req.user._id.toString()) {
            return res.status(403).json({ message: 'Only the sender can delete this message' });
        }

        await Message.findByIdAndDelete(messageId);
        res.json({ message: 'Message deleted' });
    } catch (error) {
        res.status(500).json({ message: 'Server error' });
    }
};
