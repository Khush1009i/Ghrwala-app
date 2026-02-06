# API Data Models (Client Integration)

Use these JSON models to integrate your App with the Backend.

---

## 1. Authentication Models

### A. Login Request (Step 1)
**Usage**: Call this to request an OTP.
**Endpoint**: `POST /api/auth/login`
```json
{
  "email": "user@gmail.com"
}
```

### B. Login Response
**Usage**: Indicates OTP has been sent.
```json
{
  "message": "OTP and Password sent to your email",
  "role": "user" // or "admin"
}
```

### C. Verify OTP Request (Step 2)
**Usage**: Finalize login to get the JWT token.
**Endpoint**: `POST /api/auth/verify-otp`
```json
{
  "email": "user@gmail.com",
  "otp": "123456",
  "password": "YOUR_FIXED_PASSWORD",       // Only for Users
  "tempPassword": "ADMIN_TEMP_PASSWORD"    // Only for Admin
}
```

### D. Verify OTP Response (Auth Success)
**Usage**: Save the `token` and `user.id`.
```json
{
  "token": "eyJhbGciOiJIUzI1NiIsIn...",
  "user": {
    "id": "65c23b...",
    "email": "user@gmail.com",
    "displayName": "Deepak",
    "role": "user"
  }
}
```

---

## 2. User Data Models

### A. Contact List Item
**Usage**: Received when you call `GET /api/messages/users`. This is the model for items in your "Chat List" or "Contacts" screen.
```json
{
  "_id": "65c23b...",
  "email": "garvish@gmail.com",
  "displayName": "Garvish",
  "isOnline": true,
  "lastSeen": "2026-02-06T10:30:00.000Z",
  "role": "user",
  "isActive": true
}
```

---

## 3. Messaging Models

### A. Message Object (The Main Model)
**Usage**: This is the standard Message object used for History (`GET /api/messages/:id`) and Real-time Socket events (`newMessage`).
```json
{
  "_id": "MSG_ID_123",
  "sender": "SENDER_USER_ID",
  "receiver": "RECEIVER_USER_ID",
  "type": "text", // or "image"
  "content": "Hello, how are you?", // Text content or Image URL (e.g., "/uploads/file.jpg")
  "status": "delivered", // "sent", "delivered", "read"
  "deliveredAt": "2026-02-06T10:35:00.000Z",
  "readAt": null,
  "metadata": {
    "captureTime": "2023-12-25T14:30:00.000Z", // Only if image
    "device": "iPhone 14 Pro" // Only if image
  },
  "location": {
    "latitude": 28.6139,
    "longitude": 77.2090
  },
  "createdAt": "2026-02-06T10:34:00.000Z",
  "updatedAt": "2026-02-06T10:35:00.000Z"
}
```

### B. Send Text Message Request
**Endpoint**: `POST /api/messages/send`
```json
{
  "receiverId": "TARGET_USER_ID",
  "type": "text",
  "content": "Meeting at 5 PM?"
}
```

### C. Send Image Message Request (Multipart)
**Endpoint**: `POST /api/messages/send`
**Format**: `multipart/form-data`
**Fields**:
- `receiverId`: "TARGET_USER_ID"
- `type`: "image"
- `image`: [File Object]
- `location`: "{\"latitude\": 28.5, \"longitude\": 77.1}" (Optional JSON String)

---

## 4. Socket Event Models (Real-time)

### A. `newMessage` Event
**Usage**: Listen for this to show a new bubble.
**Data**: Same as **3A. Message Object**.

### B. `userStatusUpdate` Event
**Usage**: Update the green dot in real-time.
```json
{
  "userId": "USER_ID_XYZ",
  "isOnline": true,
  "lastSeen": "2026-02-06T15:00:00.000Z" // Only sent on disconnect
}
```

### C. `messageStatusUpdate` Event
**Usage**: Update ticks (✅ -> ✅✅ -> 🔵).
```json
{
  "messageId": "MSG_ID_123",
  "status": "read", // "delivered" or "read"
  "readAt": "2026-02-06T15:05:00.000Z" // timestamp of event
}
```

### D. `userTyping` Event
**Usage**: Show "Typing..." animation.
```json
{
  "userId": "SENDER_USER_ID"
}
```
