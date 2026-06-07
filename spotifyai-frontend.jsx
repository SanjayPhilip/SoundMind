import React, { useState, useRef, useEffect } from 'react';
import './App.css';

const SpotifyAIChatbot = () => {
  const [currentTab, setCurrentTab] = useState('chat');
  const [messages, setMessages] = useState([
    {
      id: 1,
      role: 'assistant',
      content: "Hey! I'm your AI music guide. I can help you discover new music, create playlists, get recommendations based on your mood, analyze your listening habits, and much more. What would you like to explore?"
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [loading, setLoading] = useState(false);
  const [spotifyUser, setSpotifyUser] = useState(null);
  const [recommendations, setRecommendations] = useState([]);
  const messagesEndRef = useRef(null);

  // Initialize Spotify authentication
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const code = urlParams.get('code');
    
    if (code && !spotifyUser) {
      authenticateSpotify(code);
    } else if (!spotifyUser) {
      // Check if user is already authenticated
      checkAuthentication();
    }

    scrollToBottom();
  }, [messages]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const checkAuthentication = async () => {
    try {
      const response = await fetch('/api/spotify/user', {
        credentials: 'include'
      });
      if (response.ok) {
        const user = await response.json();
        setSpotifyUser(user);
      }
    } catch (error) {
      console.log('User not authenticated');
    }
  };

  const authenticateSpotify = async (code) => {
    try {
      const response = await fetch('/api/spotify/callback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ code }),
        credentials: 'include'
      });
      
      if (response.ok) {
        const user = await response.json();
        setSpotifyUser(user);
        window.history.replaceState({}, document.title, window.location.pathname);
      }
    } catch (error) {
      console.error('Authentication error:', error);
    }
  };

  const handleLogin = () => {
    window.location.href = '/api/spotify/login';
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!inputValue.trim() || loading) return;

    const userMessage = inputValue.trim();
    setInputValue('');
    
    // Add user message to chat
    const newUserMessage = {
      id: messages.length + 1,
      role: 'user',
      content: userMessage
    };
    setMessages(prev => [...prev, newUserMessage]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, newUserMessage],
          spotifyUser: spotifyUser
        }),
        credentials: 'include'
      });

      if (response.ok) {
        const data = await response.json();
        const aiMessage = {
          id: messages.length + 2,
          role: 'assistant',
          content: data.message,
          recommendations: data.recommendations || []
        };
        setMessages(prev => [...prev, aiMessage]);

        // If recommendations exist, update the recommendations tab
        if (data.recommendations) {
          setRecommendations(data.recommendations);
        }
      } else {
        const errorMessage = {
          id: messages.length + 2,
          role: 'assistant',
          content: 'Sorry, something went wrong. Please try again.'
        };
        setMessages(prev => [...prev, errorMessage]);
      }
    } catch (error) {
      console.error('Chat error:', error);
      const errorMessage = {
        id: messages.length + 2,
        role: 'assistant',
        content: 'An error occurred. Please make sure the backend is running.'
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = async () => {
    try {
      await fetch('/api/spotify/logout', { method: 'POST', credentials: 'include' });
      setSpotifyUser(null);
      setMessages([{
        id: 1,
        role: 'assistant',
        content: "You've been logged out. Log in again to continue!"
      }]);
    } catch (error) {
      console.error('Logout error:', error);
    }
  };

  if (!spotifyUser) {
    return (
      <div style={styles.loginContainer}>
        <div style={styles.loginCard}>
          <div style={styles.spotifyLogo}>🎵</div>
          <h1>SoundMind</h1>
          <p>Your AI Music Companion</p>
          <button onClick={handleLogin} style={styles.loginButton}>
            Login with Spotify
          </button>
          <p style={styles.smallText}>
            Connect your Spotify account to get personalized recommendations and AI-powered music discovery
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Sidebar */}
      <div style={styles.sidebar}>
        <div style={styles.logo}>
          <span>🎵</span>
          <h2>SoundMind</h2>
        </div>

        <nav style={styles.nav}>
          <button
            onClick={() => setCurrentTab('chat')}
            style={{
              ...styles.navButton,
              ...(currentTab === 'chat' ? styles.navButtonActive : {})
            }}
          >
            💬 AI Chat
          </button>
          <button
            onClick={() => setCurrentTab('recommendations')}
            style={{
              ...styles.navButton,
              ...(currentTab === 'recommendations' ? styles.navButtonActive : {})
            }}
          >
            ✨ Recommendations
          </button>
          <button
            onClick={() => setCurrentTab('playlists')}
            style={{
              ...styles.navButton,
              ...(currentTab === 'playlists' ? styles.navButtonActive : {})
            }}
          >
            📋 My Playlists
          </button>
          <button
            onClick={() => setCurrentTab('discover')}
            style={{
              ...styles.navButton,
              ...(currentTab === 'discover' ? styles.navButtonActive : {})
            }}
          >
            🧭 Discover
          </button>
        </nav>

        <div style={styles.account}>
          <div style={styles.userInfo}>
            <div style={styles.userAvatar}>
              {spotifyUser?.display_name?.[0].toUpperCase()}
            </div>
            <div>
              <p>{spotifyUser?.display_name || 'Spotify User'}</p>
              <p style={styles.userSubtext}>Connected</p>
            </div>
          </div>
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </div>

      {/* Main Content */}
      <div style={styles.mainContent}>
        <div style={styles.header}>
          <h1>Your AI Music Companion</h1>
          <p>Chat with AI to explore, discover, and manage your music</p>
        </div>

        {currentTab === 'chat' && (
          <div style={styles.chatContainer}>
            <div style={styles.messagesArea}>
              {messages.map((msg) => (
                <div
                  key={msg.id}
                  style={{
                    ...styles.messageWrapper,
                    ...(msg.role === 'user' ? styles.userMessageWrapper : {})
                  }}
                >
                  {msg.role === 'assistant' && (
                    <div style={styles.aiAvatar}>AI</div>
                  )}
                  <div
                    style={{
                      ...styles.messageBubble,
                      ...(msg.role === 'user' ? styles.userBubble : styles.aiBubble)
                    }}
                  >
                    <p style={styles.messageText}>{msg.content}</p>
                    {msg.recommendations && msg.recommendations.length > 0 && (
                      <div style={styles.recommendationsList}>
                        {msg.recommendations.slice(0, 3).map((rec, idx) => (
                          <div key={idx} style={styles.trackCard}>
                            <div style={styles.albumArt}></div>
                            <div>
                              <p style={styles.trackName}>{rec.name}</p>
                              <p style={styles.artistName}>{rec.artist}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                  {msg.role === 'user' && (
                    <div style={styles.userAvatar}>You</div>
                  )}
                </div>
              ))}
              {loading && (
                <div style={styles.loadingMessage}>
                  <p>AI is thinking...</p>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>

            <form onSubmit={sendMessage} style={styles.inputArea}>
              <input
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                placeholder="Ask me anything about music..."
                style={styles.input}
                disabled={loading}
              />
              <button type="submit" style={styles.sendButton} disabled={loading}>
                {loading ? '...' : 'Send'}
              </button>
            </form>
          </div>
        )}

        {currentTab === 'recommendations' && (
          <div style={styles.recommendationsGrid}>
            {recommendations.length > 0 ? (
              recommendations.map((rec, idx) => (
                <div key={idx} style={styles.recommendationCard}>
                  <div style={styles.albumArtLarge}></div>
                  <p style={styles.cardTitle}>{rec.name}</p>
                  <p style={styles.cardSubtitle}>{rec.artist}</p>
                </div>
              ))
            ) : (
              <p style={styles.emptyState}>Ask the AI for recommendations to see them here!</p>
            )}
          </div>
        )}

        {currentTab === 'playlists' && (
          <div style={styles.playlistsContainer}>
            <p style={styles.emptyState}>Chat with AI to create and manage playlists!</p>
          </div>
        )}

        {currentTab === 'discover' && (
          <div style={styles.discoverContainer}>
            <p style={styles.emptyState}>Ask the AI to help you discover new music genres and artists!</p>
          </div>
        )}
      </div>
    </div>
  );
};

const styles = {
  loginContainer: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    height: '100vh',
    background: 'linear-gradient(135deg, #1DB954 0%, #191414 100%)',
  },
  loginCard: {
    background: 'white',
    padding: '40px',
    borderRadius: '12px',
    textAlign: 'center',
    boxShadow: '0 10px 40px rgba(0,0,0,0.2)',
    maxWidth: '400px',
  },
  spotifyLogo: {
    fontSize: '48px',
    marginBottom: '20px',
  },
  loginButton: {
    background: '#1DB954',
    color: 'white',
    border: 'none',
    padding: '12px 32px',
    borderRadius: '24px',
    cursor: 'pointer',
    fontSize: '16px',
    fontWeight: '600',
    marginTop: '20px',
    marginBottom: '20px',
  },
  smallText: {
    fontSize: '12px',
    color: '#666',
    marginTop: '20px',
  },
  container: {
    display: 'flex',
    height: '100vh',
    background: '#f5f5f5',
  },
  sidebar: {
    width: '280px',
    background: 'linear-gradient(135deg, #1DB954 0%, #191414 100%)',
    color: 'white',
    padding: '20px',
    overflowY: 'auto',
    display: 'flex',
    flexDirection: 'column',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '32px',
    fontSize: '28px',
  },
  nav: {
    display: 'flex',
    flexDirection: 'column',
    gap: '12px',
    flex: 1,
  },
  navButton: {
    padding: '12px 16px',
    background: 'rgba(255,255,255,0.2)',
    border: 'none',
    borderRadius: '8px',
    color: 'white',
    cursor: 'pointer',
    textAlign: 'left',
    fontSize: '14px',
    fontWeight: '500',
    transition: 'all 0.2s',
  },
  navButtonActive: {
    background: 'rgba(255,255,255,0.3)',
    borderLeft: '3px solid white',
  },
  account: {
    marginTop: 'auto',
    paddingTop: '20px',
    borderTop: '1px solid rgba(255,255,255,0.1)',
  },
  userInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    marginBottom: '16px',
    padding: '12px',
    background: 'rgba(255,255,255,0.1)',
    borderRadius: '8px',
  },
  userAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: 'rgba(255,255,255,0.3)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontSize: '14px',
    fontWeight: '600',
  },
  userSubtext: {
    fontSize: '11px',
    color: 'rgba(255,255,255,0.6)',
    margin: '0',
  },
  logoutButton: {
    width: '100%',
    padding: '8px',
    background: 'rgba(255,255,255,0.2)',
    border: '1px solid rgba(255,255,255,0.3)',
    borderRadius: '6px',
    color: 'white',
    cursor: 'pointer',
    fontSize: '12px',
  },
  mainContent: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  header: {
    padding: '20px 32px',
    background: 'white',
    borderBottom: '1px solid #ddd',
  },
  chatContainer: {
    flex: 1,
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  },
  messagesArea: {
    flex: 1,
    overflowY: 'auto',
    padding: '24px 32px',
    display: 'flex',
    flexDirection: 'column',
    gap: '16px',
  },
  messageWrapper: {
    display: 'flex',
    gap: '12px',
    alignItems: 'flex-end',
  },
  userMessageWrapper: {
    justifyContent: 'flex-end',
  },
  aiAvatar: {
    width: '36px',
    height: '36px',
    borderRadius: '50%',
    background: '#1DB954',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    color: 'white',
    fontSize: '12px',
    fontWeight: '600',
    flexShrink: 0,
  },
  messageBubble: {
    maxWidth: '500px',
    padding: '12px 16px',
    borderRadius: '12px',
  },
  aiBubble: {
    background: '#f0f0f0',
    color: '#000',
  },
  userBubble: {
    background: '#1DB954',
    color: 'white',
  },
  messageText: {
    margin: '0',
    fontSize: '14px',
    lineHeight: '1.5',
  },
  inputArea: {
    padding: '24px 32px',
    borderTop: '1px solid #ddd',
    background: 'white',
    display: 'flex',
    gap: '12px',
  },
  input: {
    flex: 1,
    padding: '12px 16px',
    border: '1px solid #ddd',
    borderRadius: '24px',
    fontSize: '14px',
  },
  sendButton: {
    padding: '12px 20px',
    background: '#1DB954',
    border: 'none',
    borderRadius: '24px',
    color: 'white',
    cursor: 'pointer',
    fontWeight: '600',
  },
  recommendationsList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '8px',
    marginTop: '12px',
  },
  trackCard: {
    display: 'flex',
    gap: '10px',
    padding: '10px',
    background: 'rgba(0,0,0,0.05)',
    borderRadius: '8px',
    alignItems: 'center',
  },
  albumArt: {
    width: '40px',
    height: '40px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
    borderRadius: '4px',
    flexShrink: 0,
  },
  trackName: {
    margin: '0',
    fontSize: '13px',
    fontWeight: '500',
  },
  artistName: {
    margin: '4px 0 0',
    fontSize: '12px',
    color: '#666',
  },
  loadingMessage: {
    padding: '12px 16px',
    background: '#f0f0f0',
    borderRadius: '12px',
    color: '#666',
  },
  recommendationsGrid: {
    flex: 1,
    overflow: 'auto',
    padding: '32px',
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
    gap: '20px',
  },
  recommendationCard: {
    background: 'white',
    border: '1px solid #ddd',
    borderRadius: '12px',
    overflow: 'hidden',
    cursor: 'pointer',
  },
  albumArtLarge: {
    width: '100%',
    height: '180px',
    background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  },
  cardTitle: {
    margin: '16px',
    fontSize: '14px',
    fontWeight: '500',
  },
  cardSubtitle: {
    margin: '0 16px 16px',
    fontSize: '12px',
    color: '#666',
  },
  playlistsContainer: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  discoverContainer: {
    flex: 1,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyState: {
    color: '#999',
    fontSize: '16px',
  },
};

export default SpotifyAIChatbot;
