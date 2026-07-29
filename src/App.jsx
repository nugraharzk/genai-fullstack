import { useRef, useState, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

const API_URL = '/api';

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [model, setModel] = useState('');
  const [availableModels, setAvailableModels] = useState([]);
  const fileInputRef = useRef(null);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isLoading]);

  useEffect(() => {
    fetchModels();
  }, []);

  async function fetchModels() {
    try {
      const response = await fetch(`${API_URL}/models`);
      const data = await response.json();
      if (response.ok && data.models?.length > 0) {
        setAvailableModels(data.models);
        setModel(data.models[0]);
      } else {
        setError('Could not fetch models. Is backend running?');
      }
    } catch (err) {
      setError(`Backend connection failed: ${err.message}`);
    }
  }

  const removeFile = () => {
    setSelectedFile(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const sendMessage = async (event) => {
    event?.preventDefault();
    if ((!input.trim() && !selectedFile) || isLoading) return;

    const userText = input.trim() || 'Analyze this file.';
    setMessages((current) => [...current, {
      role: 'user',
      content: userText,
      file: selectedFile?.name,
    }]);
    setInput('');
    setError('');
    setIsLoading(true);

    try {
      const formData = new FormData();
      formData.append('message', userText);
      formData.append('model', model);
      if (selectedFile) formData.append('file', selectedFile);

      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        body: formData,
      });
      const raw = await response.text();
      let data;
      try {
        data = JSON.parse(raw);
      } catch {
        throw new Error(`Server returned invalid response (${response.status}). Is backend running?`);
      }
      if (!response.ok) throw new Error(data.error || `Request failed (${response.status})`);

      setMessages((current) => [...current, { role: 'assistant', content: data.response }]);
      removeFile();
    } catch (err) {
      setError(err.message);
      setMessages((current) => current.slice(0, -1));
    } finally {
      setIsLoading(false);
    }
  };

  const formatModelName = (name) => {
    return name
      .replace(/^gemini-/, 'Gemini ')
      .replace(/-/g, ' ')
      .replace(/\b\w/g, (c) => c.toUpperCase());
  };

  return (
    <main className="app">
      <header>
        <h1>Gemini Chat</h1>
        {availableModels.length > 0 && (
          <p style={{ color: '#64748b', fontSize: 12, marginTop: 4 }}>
            {availableModels.length} model(s) available
          </p>
        )}
      </header>

      {error && <div className="error-banner">{error}</div>}

      <section className="chat-container">
        {messages.length === 0 ? (
          <div className="empty-state">
            <div style={{ fontSize: 42 }}>✦</div>
            <h2>How can I help you?</h2>
            <p>Chat with Gemini using text, images, documents, or audio.</p>
            <div className="features">
              <span className="feature-tag">◉ Images</span>
              <span className="feature-tag">▤ Documents</span>
              <span className="feature-tag">♬ Audio</span>
            </div>
          </div>
        ) : (
          messages.map((message, index) => (
            <div className={`message ${message.role}`} key={index}>
              <div className="avatar">{message.role === 'user' ? '◉' : '✦'}</div>
              <div className="message-content">
                {message.file && (
                  <div style={{ color: '#93c5fd', marginBottom: 6 }}>
                    📎 {message.file}
                  </div>
                )}
                {message.role === 'user' ? (
                  message.content
                ) : (
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {message.content}
                  </ReactMarkdown>
                )}
              </div>
            </div>
          ))
        )}

        {isLoading && (
          <div className="message assistant">
            <div className="avatar">✦</div>
            <div className="message-content">
              <div className="typing-indicator">
                <span />
                <span />
                <span />
              </div>
            </div>
          </div>
        )}
        <div ref={chatEndRef} />
      </section>

      <section className="input-area">
        <form className="input-form" onSubmit={sendMessage}>
          {selectedFile && (
            <div className="file-preview">
              <span>📎 {selectedFile.name}</span>
              <button type="button" onClick={removeFile}>
                ×
              </button>
            </div>
          )}
          <div className="message-input">
            <textarea
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && !event.shiftKey) {
                  event.preventDefault();
                  sendMessage(event);
                }
              }}
              placeholder="Message Gemini..."
              rows={1}
              disabled={isLoading}
            />
            <button
              className="send-btn"
              type="submit"
              disabled={isLoading || (!input.trim() && !selectedFile)}
            >
              ↑
            </button>
          </div>
          <div className="toolbar">
            <label className="upload-label" htmlFor="file-upload">
              ＋ Attach file
            </label>
            <input
              ref={fileInputRef}
              id="file-upload"
              type="file"
              accept="image/*,audio/*,.pdf,.txt,.doc,.docx"
              onChange={(event) =>
                setSelectedFile(event.target.files?.[0] || null)
              }
            />
            <select
              className="model-select"
              value={model}
              onChange={(event) => setModel(event.target.value)}
              disabled={isLoading || availableModels.length === 0}
            >
              {availableModels.length === 0 ? (
                <option>Loading models...</option>
              ) : (
                availableModels.map((m) => (
                  <option key={m} value={m}>
                    {formatModelName(m)}
                  </option>
                ))
              )}
            </select>
          </div>
        </form>
      </section>
    </main>
  );
}

export default App;
