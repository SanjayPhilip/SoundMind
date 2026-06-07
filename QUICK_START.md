# ⚡ Quick Start - 10 Minute Setup

Get your Spotify AI Chatbot running in under 10 minutes!

## Prerequisites (2 minutes)

1. **Node.js installed?** [Download here](https://nodejs.org/) (v14+)
2. **Spotify Developer Account?** [Create here](https://developer.spotify.com/dashboard)
3. **Claude API Key?** [Get here](https://console.anthropic.com/account/keys)

---

## Step-by-Step (8 minutes)

### 1️⃣ Get Spotify Credentials (2 min)

Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard):
- Click "Create an App"
- Fill in the form and accept terms
- Copy your **Client ID** and **Client Secret**
- Go to Settings → Add Redirect URI:
  ```
  http://localhost:5000/api/spotify/callback
  ```

### 2️⃣ Get Claude API Key (1 min)

Go to [Anthropic Console](https://console.anthropic.com/account/keys):
- Create a new API key
- Copy it (you'll need it next)

### 3️⃣ Setup Project (2 min)

```bash
mkdir soundmind && cd soundmind

# Copy the files from outputs folder:
# - server.js
# - package.json
# - .env.example (rename to .env)

npm install
```

### 4️⃣ Configure Environment (1 min)

Open `.env` and fill in:

```env
SPOTIFY_CLIENT_ID=your_id_here
SPOTIFY_CLIENT_SECRET=your_secret_here
CLAUDE_API_KEY=sk-ant-your_key_here
SESSION_SECRET=randomstring123
```

### 5️⃣ Run Backend (1 min)

```bash
npm run dev
```

You should see:
```
🎵 SoundMind server running on http://localhost:5000
```

### 6️⃣ Setup Frontend (Optional but Recommended)

In another terminal:
```bash
# In a separate directory
npx create-react-app soundmind-frontend
cd soundmind-frontend

# Copy the React component from outputs folder
# Replace src/App.jsx with spotifyai-frontend.jsx

npm start
```

---

## ✅ You're Done!

- **Backend:** http://localhost:5000
- **Frontend:** http://localhost:3000

Visit http://localhost:3000 and click "Login with Spotify"

---

## Quick Command Reference

```bash
# Start backend (development)
npm run dev

# Start backend (production)
npm start

# Check if running
curl http://localhost:5000/api/spotify/user

# Stop server
Ctrl+C
```

---

## Troubleshooting Quick Fixes

| Problem | Solution |
|---------|----------|
| "Cannot find module" | Run `npm install` |
| Port 5000 in use | Change PORT in .env |
| Spotify login fails | Check CLIENT_ID, CLIENT_SECRET, REDIRECT_URI |
| Claude API errors | Verify CLAUDE_API_KEY is correct |
| CORS errors | Check frontend/backend URLs match |

---

## What You Can Do Now

Once it's running, try:

```
User: "Recommend indie rock from the 2010s"
AI: Shows Arctic Monkeys, Franz Ferdinand, etc.

User: "I'm feeling chill"
AI: Recommends relaxing ambient music

User: "Create a workout playlist"
AI: Suggests upbeat tracks for exercise
```

---

## Next Steps

1. **Customize UI** - Edit colors in spotifyai-frontend.jsx
2. **Add Features** - Extend server.js with new endpoints
3. **Deploy** - Host on Heroku (backend) and Vercel (frontend)
4. **Integrate More** - Add more Spotify features or AI capabilities

---

## File Checklist

- [ ] `server.js` - Backend API
- [ ] `spotifyai-frontend.jsx` - React component
- [ ] `package.json` - Dependencies
- [ ] `.env` - Credentials (created from .env.example)
- [ ] `SETUP_GUIDE.md` - Full documentation
- [ ] `QUICK_START.md` - This file

---

## Common API Calls for Testing

### Test Backend Health
```bash
curl http://localhost:5000/api/spotify/user
```

### Test Chat Endpoint
```bash
curl -X POST http://localhost:5000/api/chat \
  -H "Content-Type: application/json" \
  -d '{"messages": [{"role": "user", "content": "Hi"}], "spotifyUser": {}}'
```

---

## Need Help?

- Check `SETUP_GUIDE.md` for detailed instructions
- Review error messages carefully
- Verify all credentials are correct
- Check console for debugging info

---

## Pro Tips

💡 **Tip 1:** Generate SESSION_SECRET securely:
```bash
openssl rand -base64 32
```

💡 **Tip 2:** Test with just the backend first:
```bash
npm run dev
# Then open http://localhost:5000 in browser
```

💡 **Tip 3:** Use `nodemon` for auto-restart:
```bash
npm run dev
# Changes to server.js auto-reload
```

---

Happy building! 🎵🚀
