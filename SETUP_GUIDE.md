# 🎵 SoundMind - Spotify AI Chatbot

A full-stack web application that combines Spotify's music ecosystem with Claude's AI to create an intelligent music companion.

## Features

✨ **AI-Powered Chat** - Talk to Claude about music, get personalized recommendations
🎵 **Spotify Integration** - Connect your Spotify account for personalized suggestions
🔍 **Music Discovery** - AI suggests songs and playlists based on mood and preferences
📋 **Playlist Management** - Create and manage playlists with AI suggestions
🎧 **Listening Analytics** - AI analyzes your top tracks for better recommendations

---

## Prerequisites

Before you start, make sure you have:

- **Node.js** (v14 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** package manager
- A **Spotify Developer Account** - [Create here](https://developer.spotify.com/dashboard)
- **Claude API Key** - [Get from Anthropic](https://console.anthropic.com/account/keys)

---

## Setup Instructions

### Step 1: Clone and Setup the Project

```bash
# Create project directory
mkdir soundmind
cd soundmind

# Initialize npm project
npm init -y

# Install dependencies
npm install express axios dotenv express-session @anthropic-ai/sdk cors
npm install --save-dev nodemon

# Create required files
touch .env
touch server.js
```

### Step 2: Get Your Credentials

#### A. Spotify Developer Credentials

1. Go to [Spotify Developer Dashboard](https://developer.spotify.com/dashboard)
2. Log in with your Spotify account (create one if needed)
3. Click "Create an App"
4. Accept the terms and create the app
5. You'll get:
   - **Client ID**
   - **Client Secret**
6. Click "Edit Settings" and add Redirect URI:
   ```
   http://localhost:5000/api/spotify/callback
   ```

#### B. Claude API Key

1. Go to [Anthropic Console](https://console.anthropic.com/account/keys)
2. Create a new API key
3. Copy and save it securely

### Step 3: Configure Environment Variables

Create a `.env` file in your project root with:

```env
# Spotify Configuration
SPOTIFY_CLIENT_ID=your_spotify_client_id_here
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret_here
SPOTIFY_REDIRECT_URI=http://localhost:5000/api/spotify/callback

# Claude API
CLAUDE_API_KEY=your_claude_api_key_here

# Server Configuration
PORT=5000
SESSION_SECRET=your_random_secret_key_here

# Environment
NODE_ENV=development
```

**Important:** Never commit the `.env` file to version control. Add it to `.gitignore`

### Step 4: Update package.json

Replace the scripts section in `package.json`:

```json
{
  "name": "soundmind",
  "version": "1.0.0",
  "type": "module",
  "scripts": {
    "start": "node server.js",
    "dev": "nodemon server.js"
  },
  "dependencies": {
    "express": "^4.18.2",
    "axios": "^1.4.0",
    "dotenv": "^16.3.1",
    "express-session": "^1.17.3",
    "@anthropic-ai/sdk": "^0.8.0",
    "cors": "^2.8.5"
  },
  "devDependencies": {
    "nodemon": "^3.0.1"
  }
}
```

### Step 5: Copy the Backend Code

Copy the content of `server.js` provided above into your server.js file.

### Step 6: Create Frontend

For React application, create:

```bash
npx create-react-app soundmind-frontend
cd soundmind-frontend
```

Then copy the React component code into `src/App.jsx`.

Update `src/App.js` to use:

```jsx
import SpotifyAIChatbot from './App';

export default SpotifyAIChatbot;
```

### Step 7: Configure CORS (if running separately)

If frontend and backend are on different ports, update `server.js`:

```javascript
import cors from 'cors';

app.use(cors({
  origin: 'http://localhost:3000', // React dev server
  credentials: true
}));
```

---

## Running the Application

### Option 1: Backend Only (for API testing)

```bash
# Terminal 1 - Backend
npm run dev
# Server will run on http://localhost:5000
```

### Option 2: Full Stack Application

```bash
# Terminal 1 - Backend
npm run dev

# Terminal 2 - Frontend (from soundmind-frontend directory)
npm start
# App will open on http://localhost:3000
```

---

## API Endpoints

### Authentication
- `GET /api/spotify/login` - Start Spotify OAuth flow
- `POST /api/spotify/callback` - Handle Spotify callback
- `GET /api/spotify/user` - Get current user info
- `POST /api/spotify/logout` - Logout user

### Chat & Recommendations
- `POST /api/chat` - Send message to AI chat
  ```json
  {
    "messages": [
      { "role": "user", "content": "Recommend some indie rock" }
    ],
    "spotifyUser": { /* user object */ }
  }
  ```

- `POST /api/recommendations/mood` - Get mood-based recommendations
  ```json
  {
    "mood": "relaxed"
  }
  ```

### Playlist Management
- `POST /api/playlists/create` - Create a new playlist
  ```json
  {
    "playlistName": "My AI Playlist",
    "description": "Created by SoundMind",
    "songIds": ["spotify:track:...", "spotify:track:..."]
  }
  ```

---

## Usage Guide

### 1. Login
- Click "Login with Spotify" button
- Authorize the app to access your Spotify account
- You'll be redirected back to the app

### 2. Chat with AI
- Type your music request:
  - "Recommend indie rock from the 2010s"
  - "I'm feeling chill, what should I listen to?"
  - "Give me some upbeat pop music"
- AI will respond with recommendations and songs

### 3. Explore Features
- **Chat Tab** - Main conversation with AI
- **Recommendations** - AI-curated music suggestions
- **Playlists** - Create and manage playlists
- **Discover** - Explore new music by genre/mood

---

## Troubleshooting

### Issue: "Cannot find module 'dotenv'"
```bash
npm install dotenv
```

### Issue: Spotify authentication fails
- Check your CLIENT_ID and CLIENT_SECRET are correct
- Verify REDIRECT_URI matches exactly in Spotify Dashboard
- Clear browser cache/cookies and try again

### Issue: Claude API errors
- Verify your CLAUDE_API_KEY is correct
- Check your API key hasn't expired
- Ensure you have credits/balance in your Anthropic account

### Issue: "Port 5000 already in use"
```bash
# Use a different port
PORT=5001 npm run dev

# Or kill the process using port 5000
# On macOS/Linux:
lsof -i :5000
kill -9 <PID>
```

### Issue: CORS errors
- Ensure the frontend and backend URLs match
- Check CORS configuration in server.js

---

## Deployment

### Deploy Backend (Heroku)

1. Install Heroku CLI
2. Create `Procfile`:
   ```
   web: node server.js
   ```

3. Deploy:
   ```bash
   heroku create your-app-name
   heroku config:set SPOTIFY_CLIENT_ID=xxx
   heroku config:set SPOTIFY_CLIENT_SECRET=xxx
   heroku config:set CLAUDE_API_KEY=xxx
   git push heroku main
   ```

### Deploy Frontend (Vercel)

1. Create `vercel.json`:
   ```json
   {
     "buildCommand": "npm run build",
     "outputDirectory": "build",
     "env": {
       "REACT_APP_API_URL": "@api_url"
     }
   }
   ```

2. Push to Vercel via GitHub

---

## Environment Variables Checklist

- [ ] SPOTIFY_CLIENT_ID
- [ ] SPOTIFY_CLIENT_SECRET
- [ ] SPOTIFY_REDIRECT_URI (correct for your deployment)
- [ ] CLAUDE_API_KEY
- [ ] SESSION_SECRET (set to random string)
- [ ] PORT (optional, defaults to 5000)

---

## Advanced Features (Coming Soon)

- [ ] Multi-language support
- [ ] Playlist collaboration
- [ ] AI-generated playlist descriptions
- [ ] Voice input for commands
- [ ] Music mood analysis
- [ ] Concert recommendations
- [ ] Artist following suggestions

---

## Security Notes

1. **Never commit .env** - Add to .gitignore
2. **Keep API keys secret** - Don't share or expose in code
3. **Use HTTPS in production** - Change SPOTIFY_REDIRECT_URI accordingly
4. **Validate user input** - Sanitize chat messages
5. **Rate limit requests** - Implement rate limiting for production

---

## Support & Resources

- [Spotify Web API Docs](https://developer.spotify.com/documentation/web-api)
- [Claude API Documentation](https://docs.anthropic.com)
- [Express.js Guide](https://expressjs.com/)
- [React Documentation](https://react.dev/)

---

## License

MIT License - Feel free to use this for personal or commercial projects!

---

## Contributing

Found a bug or have a feature request? Create an issue or submit a pull request!

---

## Troubleshooting Commands

```bash
# Clear npm cache
npm cache clean --force

# Reinstall dependencies
rm -rf node_modules package-lock.json
npm install

# Check Node version
node --version

# Test if port is open
netstat -an | grep 5000
```

---

Happy Music Discovery! 🎵
