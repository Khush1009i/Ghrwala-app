# GhrWala Chat Backend

A private, secure WhatsApp-like chat backend built with Node.js, Express, and Socket.io.

## Features
- **Fixed User Base**: 4 predefined users + 1 admin.
- **Two-Step Authentication**: Fixed Password + Email OTP for users; Dynamic Password + OTP for Admin.
- **Message Status Tracking**: Real-time tracking of `sent`, `delivered`, and `read` states.
- **Offline Sync**: Automatic delivery of missed messages when a user reconnects.
- **Real-Time Presence**: Online/Offline status and **Typing Indicators**.
- **Security Hardening**:
    - **Rate Limiting**: Protection against OTP/Login brute force.
    - **Active Checks**: Token validation against user account status on every request.
    - **Image Validation**: Strict file type (JPG/PNG) and size (5MB) limits.
- **Image Intelligence**: Automatic EXIF extraction (Device, Capture Time) and Location linking.
- **Admin Dashboard**: Control user access, toggle account status, and monitor activity.

## Tech Stack
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB (Mongoose)
- **Real-time**: Socket.IO
- **Security**: Bcrypt.js, JWT, Express-Rate-Limit
- **Email**: Nodemailer (Premium HTML Template)

## Users (Fixed)
1. `dspcharbhuja@gmail.com` (deepak@232345)
2. `manjulasoni445@gmail.com` (manjula@234545)
3. `sonigarvish@gmail.com` (garvish@122334)
4. `beinpast@gmail.com` (khush123445)
5. `mrkhushsoni@gmail.com` - **Admin** (Dynamic Password + OTP)

## 🚀 API Documentation

### 🔐 Authentication
- `POST /api/auth/login`: Req: `{email}` -> Sends Password/OTP. (Rate limited)
- `POST /api/auth/verify-otp`: Req: `{email, otp, [password/tempPassword]}` -> Returns JWT.

### 💬 Messaging System
- `GET /api/messages/users`: List contacts with status.
- `GET /api/messages/:userId`: Get chat history.
- `POST /api/messages/send`: Send text (`content`) or image (`image` file).
- `DELETE /api/messages/:messageId`: Delete a message.

### 🛡️ Admin Controls
- `GET /api/admin/users`: Full user list.
- `PATCH /api/admin/users/:userId/toggle`: Enable/Disable account.

---

### � Socket.IO Events
| Event | Direction | Data |
| :--- | :--- | :--- |
| `userStatusUpdate`| Server -> Client | `{ userId, isOnline, lastSeen }` |
| `newMessage` | Server -> Client | `{ ...messageData }` |
| `messageStatusUpdate`| Server -> Client | `{ messageId, status, [time] }` |
| `userTyping` | Server -> Client | `{ userId }` |
| `userStoppedTyping` | Server -> Client | `{ userId }` |
| **Actions** | | |
| `typing` | Client -> Server | `{ receiverId }` |
| `stopTyping` | Client -> Server | `{ receiverId }` |
| `markAsRead` | Client -> Server | `{ messageId }` |
