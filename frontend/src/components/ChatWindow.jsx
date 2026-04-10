import { useState, useRef, useEffect } from "react";

function ChatWindow({ conversation, messages, loading, onSend }) {
  const [input, setInput] = useState("");
  const messagesEndRef = useRef(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function handleSubmit(e) {
    e.preventDefault();
    if (!input.trim() || loading) return;
    onSend(input.trim());
    setInput("");
  }

  if (!conversation) {
    return (
      <div className="chat-window">
        <div className="empty-state">
          Select a conversation or start a new chat
        </div>
      </div>
    );
  }

  return (
    <div className="chat-window">
      <div className="chat-header">
        <h3>{conversation.title}</h3>
      </div>

      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`message ${msg.role}`}>
            <div>{msg.content}</div>
            <div className="timestamp">
              {new Date(msg.created_at).toLocaleTimeString()}
            </div>
          </div>
        ))}

        {loading && (
          <div className="typing-indicator">
            <span className="dots">
              <span>.</span><span>.</span><span>.</span>
            </span>{" "}
            AI is thinking
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <form className="message-input" onSubmit={handleSubmit}>
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Type your message..."
          disabled={loading}
          autoFocus
        />
        <button type="submit" className="send-btn" disabled={loading || !input.trim()}>
          Send
        </button>
      </form>
    </div>
  );
}

export default ChatWindow;
