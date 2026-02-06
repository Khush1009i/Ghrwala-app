# 🚀 How to Make Your Server Public

You have two options:
1.  **Temporary (Quickest)**: Use **ngrok** to expose your *local* PC to the internet. Best for testing on your phone right now.
2.  **Permanent (Professional)**: Deploy to **Render.com** and **MongoDB Atlas**. Best for final submission.

---

## ⚡ Option 1: The "5-Minute" Method (Using Cloudflared / Ngrok)
This effectively "tunnels" the internet to your laptop. Your laptop must stay ON.

### Step 1: Install LocalTunnel (Free tool)
Run this in your terminal:
```bash
npm install -g localtunnel
```

### Step 2: Start the Tunnel
1. Ensure your server is running (`npm run dev`).
2. Open a **new terminal** and run:
   ```bash
   lt --port 5000
   ```
3. It will give you a URL like: `https://shiny-pugs-run.loca.lt`.
4. **Copy this URL**. This is your **Base URL**.

### Step 3: Test on Phone
PUT this URL in your App code -> `const baseURL = "https://shiny-pugs-run.loca.lt";`

**⚠️ Important:** 
- The first time you visit the URL, it might ask for a password or click "Click to Continue".
- If your laptop goes off, the link dies.

---

## 🌍 Option 2: Permanent Cloud Hosting (Render + MongoDB Atlas)
This runs 24/7 in the cloud.

### Phase 1: Move Database to Cloud (MongoDB Atlas)
Since your local MongoDB (`localhost`) won't work in the cloud, you need a cloud DB.
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas).
2. Create a free account & free cluster.
3. specific **Database Access** (Create User/Password).
4. specific **Network Access** (Allow IP `0.0.0.0/0`).
5. Get the **Connection String**. It looks like:
   `mongodb+srv://user:<password>@cluster0.mongodb.net/ghrwala_chat?retryWrites=true&w=majority`
6. Replace your `.env` `MONGODB_URI` with this (for testing) or save it for Render.

### Phase 2: Deploy Code to Render.com
1. Create a GitHub Repository and push your code.
2. Go to [Render.com](https://render.com).
3. Click **New +** -> **Web Service**.
4. Connect your GitHub Repo.
5. Settings:
   - **Environment**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `node src/server.js`
6. **Environment Variables** (Add these in Render Dashboard):
   - `MONGODB_URI`: (Your Atlas connection string)
   - `JWT_SECRET`: (Your secret)
   - `EMAIL_USER`: (Your email)
   - `EMAIL_PASS`: (Your app password)
7. Click **Deploy**.

Render will give you a URL like: `https://ghrwala-backend.onrender.com`.
**This is your permanent public link.**
