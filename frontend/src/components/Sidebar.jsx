function Sidebar({ conversations, activeId, onSelect, onCreate, onDelete, onShowHistory, showHistory }) {
  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h2>AI Chat</h2>
        <button className="new-chat-btn" onClick={onCreate}>
          + New Chat
        </button>
        <button
          className={`history-btn ${showHistory ? "active" : ""}`}
          onClick={onShowHistory}
        >
          Chat History (DB)
        </button>
      </div>
      <div className="conversation-list">
        {conversations.map((conv) => (
          <div
            key={conv.id}
            className={`conversation-item ${conv.id === activeId ? "active" : ""}`}
            onClick={() => onSelect(conv)}
          >
            <span>{conv.title}</span>
            <button
              className="delete-btn"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(conv.id);
              }}
            >
              x
            </button>
          </div>
        ))}
        {conversations.length === 0 && (
          <p style={{ padding: "16px", color: "#555", textAlign: "center" }}>
            No conversations yet
          </p>
        )}
      </div>
    </div>
  );
}

export default Sidebar;
