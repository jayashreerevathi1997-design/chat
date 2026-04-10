function HistoryView({ history }) {
  return (
    <div className="chat-window">
      <div className="chat-header">
        <h3>Chat History - Stored in Database (SQLite)</h3>
      </div>
      <div className="history-container">
        {history.length === 0 && (
          <div className="empty-state">
            No chat history yet. Start a new chat first!
          </div>
        )}
        {history.map((conv) => (
          <div key={conv.id} className="history-conversation">
            <div className="history-conv-header">
              <h4>{conv.title}</h4>
              <span className="history-meta">
                ID: {conv.id} | Messages: {conv.messages.length} | Created: {conv.created_at}
              </span>
            </div>
            <div className="history-messages">
              {conv.messages.map((msg) => (
                <div key={msg.id} className={`history-msg ${msg.role}`}>
                  <div className="history-msg-role">
                    {msg.role === "user" ? "You" : "AI"}
                  </div>
                  <div className="history-msg-content">{msg.content}</div>
                  <div className="history-msg-time">{msg.created_at}</div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default HistoryView;
