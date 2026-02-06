require('dotenv').config();
const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
const multer = require('multer');

// Models
const User = require('./models/User');

// Routes
const authRoutes = require('./routes/authRoutes');
const messageRoutes = require('./routes/messageRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
    cors: {
        origin: "*", // Adjust for production
        methods: ["GET", "POST"]
    }
});

// Middleware
app.use(cors());
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// DB Connection
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB connected'))
    .catch(err => console.error('MongoDB connection error:', err));

// Socket.io
const { socketMain } = require('./sockets/socketMain');
socketMain(io);

// Pass io to request object if needed in controllers
app.use((req, res, next) => {
    req.io = io;
    next();
});

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/messages', messageRoutes);
app.use('/api/admin', adminRoutes);

// Basic health check
app.get('/', (req, res) => res.send('GhrWala Chat Backend Running'));

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
    console.log(`\x1b[32m%s\x1b[0m`, `Server is running!`);
    console.log(`Local Link: http://localhost:${PORT}`);
    console.log(`Health Check: http://localhost:${PORT}/api/auth/login (Example)`);
});
