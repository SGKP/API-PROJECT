'use client';
import { useEffect, useState } from 'react';

export default function Page() {
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMessages();
  }, []);

  async function fetchMessages() {
    try {
      console.log('Fetching messages...');
      const res = await fetch('/api/messages');
      const data = await res.json();
      console.log('Fetch response:', data);
      
      if (data?.ok) {
        setMessages(data.message);
      } else {
        setError('Failed to fetch messages: ' + (data?.error || 'unknown'));
      }
    } catch (err) {
      console.error('Fetch error:', err);
      setError('Network error while fetching messages');
    }
  }

  async function sendMessage(e) {
    e?.preventDefault();
    if (!text.trim()) return;
    
    setLoading(true);
    setError('');
    
    try {
      console.log('Sending message:', text.trim());
      
      // Add timeout to prevent hanging
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
      
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: text.trim() }),
        signal: controller.signal
      });
      
      clearTimeout(timeoutId);
      console.log('Response status:', res.status);
      
      const data = await res.json();
      console.log('Response data:', data);
      
      if (data?.ok) {
        setMessages(prev => [...prev, data.message]);
        setText('');
        setError('');
      } else {
        setError('Error: ' + (data?.error || 'unknown'));
      }
      
    } catch (err) {
      console.error('Send error:', err);
      if (err.name === 'AbortError') {
        setError('Request timed out - check if MongoDB is running');
      } else {
        setError('Network error: ' + err.message);
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <main style={{ padding: 20, fontFamily: 'system-ui, sans-serif', maxWidth: 800, margin: '0 auto' }}>
      <h1>Simple Messages (GET & POST demo)</h1>
      
      {error && (
        <div style={{ 
          background: '#ffebee', 
          color: '#c62828', 
          padding: 12, 
          borderRadius: 4, 
          marginBottom: 20,
          border: '1px solid #ffcdd2'
        }}>
          {error}
        </div>
      )}

      <form onSubmit={sendMessage} style={{ marginBottom: 20 }}>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message..."
          style={{ width: '70%', padding: 8, marginRight: 8 }}
          disabled={loading}
        />
        <button type="submit" disabled={loading || !text.trim()}>
          {loading ? 'Sending...' : 'Send (POST)'}
        </button>
      </form>

      <button onClick={fetchMessages} style={{ marginBottom: 12 }}>
        Refresh (GET)
      </button>

      <div style={{ border: '1px solid #ddd', padding: 12, borderRadius: 6 }}>
        {messages.length === 0 ? (
          <div>No messages yet — send one!</div>
        ) : (
          messages.map(m => (
            <div key={m._id || m.id} style={{ marginBottom: 10 }}>
              <div><b>{m.text}</b></div>
              <div style={{ fontSize: 12, color: '#666' }}>
                {new Date(m.createdAt).toLocaleString()}
              </div>
            </div>
          ))
        )}
      </div>
    </main>
  );
}