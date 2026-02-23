import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
const apiUrl = import.meta.env.VITE_API_URL;

function formatMessage(text) {
  // Convert markdown-like formatting to HTML
  return text
    .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
    .replace(/🌅 BREAKFAST:/g, '<span class="meal-tag breakfast">🌅 BREAKFAST</span>')
    .replace(/🌞 LUNCH:/g, '<span class="meal-tag lunch">🌞 LUNCH</span>')
    .replace(/🌙 DINNER:/g, '<span class="meal-tag dinner">🌙 DINNER</span>')
    .replace(/📊 TOTAL:/g, '<span class="meal-tag total">📊 TOTAL</span>')
    .replace(/\n/g, '<br/>');
}

const QUICK_PROMPTS = [
  "Give me today's meal plan",
  "I want a low-carb plan",
  "Plan for the whole week",
  "High-protein meals only",
  "Vegan meal plan",
  "What's my calorie target?",
];

export default function ChatPage() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [hasProfile, setHasProfile] = useState(true);
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const { logout, user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    // Load history
    axios.get(`${apiUrl}/api/chat/history`).then(res => {
      const history = res.data.map(h => ({ role: h.role, content: h.content }));
      if (history.length === 0) {
        setMessages([{
          role: 'assistant',
          content: `Hello! 👋 I'm **NutriBot**, your AI nutrition coach.\n\nI have access to a database of 60 carefully curated healthy meals, and I'll build personalized meal plans just for you — based on your calories, goals, and preferences.\n\nYou can ask me to:\n- 🍽️ Create a daily meal plan\n- 📅 Plan your entire week\n- 🥗 Suggest meals by category (low-carb, high-protein, vegan…)\n- 💡 Answer nutrition questions\n\nWhat would you like today?`
        }]);
      } else {
        setMessages(history);
      }
    }).catch(() => {
      axios.get(`${apiUrl}/api/user/profile`).then(res => {
        if (!res.data.profile) setHasProfile(false);
      });
    });
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (text) => {
    const msg = text || input.trim();
    if (!msg || loading) return;

    setInput('');
    setMessages(prev => [...prev, { role: 'user', content: msg }]);
    setLoading(true);

    try {
      const res = await axios.post(`${apiUrl}/api/chat`, { message: msg });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.message }]);
    } catch (err) {
      setMessages(prev => [...prev, {
        role: 'assistant',
        content: '❌ ' + (err.response?.data?.message || 'Sorry, something went wrong. Please try again.')
      }]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  };

  const clearHistory = async () => {
    await axios.delete(`${apiUrl}/api/chat/history`);
    setMessages([{
      role: 'assistant',
      content: "Chat cleared! 🌱 Fresh start — what meal plan shall we create today?"
    }]);
  };

  return (
    <div className="chat-container">
      {/* Sidebar */}
      <aside className="chat-sidebar">
        <div className="sidebar-logo">🥗 NutriBot</div>
        <div className="sidebar-section">
          <p className="sidebar-label">QUICK ACTIONS</p>
          {QUICK_PROMPTS.map((p, i) => (
            <button key={i} className="quick-prompt" onClick={() => sendMessage(p)}>{p}</button>
          ))}
        </div>
        <div className="sidebar-bottom">
          <button className="sidebar-btn" onClick={() => navigate('/profile')}>⚙️ Edit Profile</button>
          <button className="sidebar-btn" onClick={clearHistory}>🗑️ Clear History</button>
          <button className="sidebar-btn danger" onClick={logout}>↩ Sign Out</button>
        </div>
      </aside>

      {/* Main Chat */}
      <main className="chat-main">
        <header className="chat-header">
          <div>
            <h2>NutriBot AI</h2>
            <span className="online-badge">● Online</span>
          </div>
          <div className="header-right">
            <span className="powered-by">Powered by Groq + Llama 3</span>
          </div>
        </header>

        {!hasProfile && (
          <div className="no-profile-banner">
            ⚠️ Complete your <button onClick={() => navigate('/profile')}>health profile</button> to get personalized meal plans!
          </div>
        )}

        <div className="messages-area">
          {messages.map((msg, i) => (
            <div key={i} className={`message ${msg.role}`}>
              {msg.role === 'assistant' && <div className="avatar">🤖</div>}
              <div
                className="bubble"
                dangerouslySetInnerHTML={{ __html: formatMessage(msg.content) }}
              />
              {msg.role === 'user' && <div className="avatar user-avatar">👤</div>}
            </div>
          ))}

          {loading && (
            <div className="message assistant">
              <div className="avatar">🤖</div>
              <div className="bubble typing">
                <span></span><span></span><span></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className="chat-input-area">
          <div className="chat-input-wrapper">
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask for a meal plan, nutrition advice, or anything health-related..."
              disabled={loading}
            />
            <button
              className="send-btn"
              onClick={() => sendMessage()}
              disabled={loading || !input.trim()}
            >
              {loading ? <span className="send-spinner"></span> : '↑'}
            </button>
          </div>
          <p className="input-hint">Press Enter to send • Uses Groq AI (free tier)</p>
        </div>
      </main>
    </div>
  );
}
