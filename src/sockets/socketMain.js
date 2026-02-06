const User = require('../models/User');
const Message = require('../models/Message');

const userSocketMap = new Map(); // userId -> socketId

const socketMain = (io) => {
    io.on('connection', async (socket) => {
        const userId = socket.handshake.query.userId;

        if (userId) {
            userSocketMap.set(userId, socket.id);

            // 1. Mark user as online
            const user = await User.findByIdAndUpdate(userId, { isOnline: true, lastSeen: Date.now() }, { new: true });

            if (user && user.role !== 'admin') {
                io.emit('userStatusUpdate', { userId, isOnline: true });
            }

            // 2. OFFLINE SYNC: Mark pending messages as 'delivered'
            const pendingMessages = await Message.find({ receiver: userId, status: 'sent' });
            if (pendingMessages.length > 0) {
                await Message.updateMany(
                    { receiver: userId, status: 'sent' },
                    { status: 'delivered', deliveredAt: new Date() }
                );

                // Notify senders that messages were delivered
                pendingMessages.forEach(msg => {
                    const senderSocketId = userSocketMap.get(msg.sender.toString());
                    if (senderSocketId) {
                        io.to(senderSocketId).emit('messageStatusUpdate', {
                            messageId: msg._id,
                            status: 'delivered',
                            deliveredAt: new Date()
                        });
                    }
                });
            }

            console.log(`User connected: ${userId} (${user ? user.role : 'unknown'})`);
        }

        // 3. TYPING INDICATORS
        socket.on('typing', (data) => {
            const { receiverId } = data;
            const receiverSocketId = userSocketMap.get(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('userTyping', { userId });
            }
        });

        socket.on('stopTyping', (data) => {
            const { receiverId } = data;
            const receiverSocketId = userSocketMap.get(receiverId);
            if (receiverSocketId) {
                io.to(receiverSocketId).emit('userStoppedTyping', { userId });
            }
        });

        // 4. READ RECEIPTS
        socket.on('markAsRead', async (data) => {
            const { messageId } = data;
            const msg = await Message.findByIdAndUpdate(
                messageId,
                { status: 'read', readAt: new Date() },
                { new: true }
            );

            if (msg) {
                const senderSocketId = userSocketMap.get(msg.sender.toString());
                if (senderSocketId) {
                    io.to(senderSocketId).emit('messageStatusUpdate', {
                        messageId: msg._id,
                        status: 'read',
                        readAt: msg.readAt
                    });
                }
            }
        });

        socket.on('disconnect', async () => {
            if (userId) {
                userSocketMap.delete(userId);

                const user = await User.findByIdAndUpdate(userId, { isOnline: false, lastSeen: Date.now() }, { new: true });

                if (user && user.role !== 'admin') {
                    io.emit('userStatusUpdate', { userId, isOnline: false, lastSeen: new Date() });
                }

                console.log(`User disconnected: ${userId}`);
            }
        });
    });
};

module.exports = { socketMain, userSocketMap };
