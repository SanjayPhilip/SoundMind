import express from 'express';
import axios from 'axios';
import dotenv from 'dotenv';
import session from 'express-session';
import Anthropic from '@anthropic-ai/sdk';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Initialize Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.CLAUDE_API_KEY,
});

// Middleware
app.use(express.json());
app.use(session({
  secret: process.env.SESSION_SECRET || 'your-secret-key',
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 24 hours
}));

// Spotify Config
const SPOTIFY_CLIENT_ID = process.env.SPOTIFY_CLIENT_ID;
const SPOTIFY_CLIENT_SECRET = process.env.SPOTIFY_CLIENT_SECRET;
const SPOTIFY_REDIRECT_URI = process.env.SPOTIFY_REDIRECT_URI || 'http://localhost:5000/api/spotify/callback';
const SCOPES = [
  'user-read-private',
  'user-read-email',
  'user-library-read',
  'user-read-playback-state',
  'user-modify-playback-state',
  'playlist-modify-public',
  'playlist-modify-private',
  'user-top-read'
];

// Utility: Get Spotify access token from refresh token
async function refreshSpotifyToken(refreshToken) {
  try {
    const response = await axios.post('https://accounts.spotify.com/api/token', null, {
      params: {
        grant_type: 'refresh_token',
        refresh_token: refreshToken,
        client_id: SPOTIFY_CLIENT_ID,
        client_secret: SPOTIFY_CLIENT_SECRET,
      }
    });
    return response.data.access_token;
  } catch (error) {
    console.error('Error refreshing token:', error);
    throw error;
  }
}

// Routes

// 1. Spotify Login - Redirect to Spotify authorization
app.get('/api/spotify/login', (req, res) => {
  const authUrl = `https://accounts.spotify.com/authorize?${new URLSearchParams({
    client_id: SPOTIFY_CLIENT_ID,
    response_type: 'code',
    redirect_uri: SPOTIFY_REDIRECT_URI,
    scope: SCOPES.join(' '),
  })}`;
  
  res.redirect(authUrl);
});

// 2. Spotify Callback - Exchange code for tokens
app.post('/api/spotify/callback', async (req, res) => {
  const { code } = req.body;

  try {
    const response = await axios.post('https://accounts.spotify.com/api/token', null, {
      params: {
        grant_type: 'authorization_code',
        code,
        redirect_uri: SPOTIFY_REDIRECT_URI,
        client_id: SPOTIFY_CLIENT_ID,
        client_secret: SPOTIFY_CLIENT_SECRET,
      }
    });

    const { access_token, refresh_token } = response.data;

    // Store tokens in session
    req.session.spotifyAccessToken = access_token;
    req.session.spotifyRefreshToken = refresh_token;

    // Get user profile
    const userResponse = await axios.get('https://api.spotify.com/v1/me', {
      headers: { Authorization: `Bearer ${access_token}` }
    });

    req.session.spotifyUser = userResponse.data;

    res.json({
      display_name: userResponse.data.display_name,
      email: userResponse.data.email,
      image: userResponse.data.images?.[0]?.url,
    });
  } catch (error) {
    console.error('Callback error:', error);
    res.status(500).json({ error: 'Authentication failed' });
  }
});

// 3. Get current user info
app.get('/api/spotify/user', (req, res) => {
  if (!req.session.spotifyUser) {
    return res.status(401).json({ error: 'Not authenticated' });
  }

  res.json(req.session.spotifyUser);
});

// 4. Spotify Logout
app.post('/api/spotify/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).json({ error: 'Logout failed' });
    }
    res.json({ success: true });
  });
});

// 5. Get user's top tracks for context
async function getUserTopTracks(accessToken) {
  try {
    const response = await axios.get('https://api.spotify.com/v1/me/top/tracks', {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: { limit: 5 }
    });
    return response.data.items.map(track => ({
      name: track.name,
      artist: track.artists[0].name,
      id: track.id
    }));
  } catch (error) {
    console.error('Error fetching top tracks:', error);
    return [];
  }
}

// 6. Search for songs on Spotify
async function searchSpotifySongs(query, accessToken) {
  try {
    const response = await axios.get('https://api.spotify.com/v1/search', {
      headers: { Authorization: `Bearer ${accessToken}` },
      params: {
        q: query,
        type: 'track',
        limit: 5
      }
    });
    return response.data.tracks.items.map(track => ({
      name: track.name,
      artist: track.artists[0].name,
      id: track.id,
      uri: track.uri,
      image: track.album.images[0]?.url
    }));
  } catch (error) {
    console.error('Error searching songs:', error);
    return [];
  }
}

// 7. Main Chat Endpoint
app.post('/api/chat', async (req, res) => {
  try {
    const { messages, spotifyUser } = req.body;

    if (!req.session.spotifyAccessToken) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Get user's top tracks for context
    const topTracks = await getUserTopTracks(req.session.spotifyAccessToken);

    // Build context for Claude
    const systemPrompt = `You are SoundMind, an AI music companion integrated with Spotify. You help users discover music, create playlists, get recommendations, and explore new artists and genres.

User's top tracks: ${topTracks.map(t => `${t.name} by ${t.artist}`).join(', ')}

When recommending music:
1. Consider the user's listening history and mood
2. Suggest specific songs, artists, or genres
3. Provide reasons for your recommendations
4. If asked to search for songs, use music knowledge to find relevant tracks

Always be friendly, enthusiastic about music, and provide practical recommendations.`;

    // Convert messages to Claude format
    const claudeMessages = messages.map(msg => ({
      role: msg.role === 'assistant' ? 'assistant' : 'user',
      content: msg.content
    }));

    // Call Claude API
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 1024,
      system: systemPrompt,
      messages: claudeMessages
    });

    const aiMessage = response.content[0].text;

    // Extract song recommendations from AI response (if any)
    let recommendations = [];
    const songSearchRegex = /(?:recommend|suggest|check out|try|listen to):\s*([^.!?]+)/gi;
    let match;
    
    while ((match = songSearchRegex.exec(aiMessage)) !== null) {
      const songQuery = match[1].trim();
      if (songQuery.length > 2) {
        const searchResults = await searchSpotifySongs(songQuery, req.session.spotifyAccessToken);
        if (searchResults.length > 0) {
          recommendations.push(searchResults[0]);
        }
      }
    }

    res.json({
      message: aiMessage,
      recommendations: recommendations.slice(0, 3)
    });

  } catch (error) {
    console.error('Chat error:', error);
    res.status(500).json({ 
      error: 'Failed to process message',
      details: error.message 
    });
  }
});

// 8. Get recommendations based on mood
app.post('/api/recommendations/mood', async (req, res) => {
  try {
    const { mood } = req.body;

    if (!req.session.spotifyAccessToken) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Use Claude to generate search queries based on mood
    const response = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 200,
      messages: [{
        role: 'user',
        content: `Generate 3 different Spotify search queries for a "${mood}" playlist. Return only the search queries separated by newlines, no numbers or explanations.`
      }]
    });

    const queries = response.content[0].text.split('\n').filter(q => q.trim());

    let allRecommendations = [];
    for (const query of queries) {
      const results = await searchSpotifySongs(query, req.session.spotifyAccessToken);
      allRecommendations = [...allRecommendations, ...results];
    }

    res.json({
      mood,
      recommendations: allRecommendations.slice(0, 10)
    });

  } catch (error) {
    console.error('Recommendations error:', error);
    res.status(500).json({ error: 'Failed to get recommendations' });
  }
});

// 9. Create playlist with AI suggestions
app.post('/api/playlists/create', async (req, res) => {
  try {
    const { playlistName, description, songIds } = req.body;

    if (!req.session.spotifyAccessToken || !req.session.spotifyUser) {
      return res.status(401).json({ error: 'Not authenticated' });
    }

    // Create playlist
    const createPlaylistResponse = await axios.post(
      `https://api.spotify.com/v1/users/${req.session.spotifyUser.id}/playlists`,
      {
        name: playlistName,
        description: description,
        public: false
      },
      {
        headers: { Authorization: `Bearer ${req.session.spotifyAccessToken}` }
      }
    );

    const playlistId = createPlaylistResponse.data.id;

    // Add songs to playlist
    if (songIds && songIds.length > 0) {
      await axios.post(
        `https://api.spotify.com/v1/playlists/${playlistId}/tracks`,
        { uris: songIds },
        {
          headers: { Authorization: `Bearer ${req.session.spotifyAccessToken}` }
        }
      );
    }

    res.json({
      success: true,
      playlistId,
      playlistName,
      songCount: songIds?.length || 0
    });

  } catch (error) {
    console.error('Playlist creation error:', error);
    res.status(500).json({ error: 'Failed to create playlist' });
  }
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({ error: 'Internal server error' });
});

// Start server
app.listen(PORT, () => {
  console.log(`🎵 SoundMind server running on http://localhost:${PORT}`);
  console.log('Make sure these environment variables are set:');
  console.log('- SPOTIFY_CLIENT_ID');
  console.log('- SPOTIFY_CLIENT_SECRET');
  console.log('- CLAUDE_API_KEY');
  console.log('- SESSION_SECRET (optional)');
});

export default app;
