import { useState, useEffect } from "react";
import Sidebar from "./components/Sidebar";
import ChatWindow from "./components/ChatWindow";
import HistoryView from "./components/HistoryView";
import "./App.css";

const API = "http://localhost:8000/api";

function App() {
  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  const [allHistory, setAllHistory] = useState([]);

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (activeConversation) {
      fetchMessages(activeConversation.id);
      setShowHistory(false);
    } else {
      setMessages([]);
    }
  }, [activeConversation]);

  async function fetchConversations() {
    const res = await fetch(`${API}/conversations`);
    const data = await res.json();
    setConversations(data);
  }

  async function fetchMessages(conversationId) {
    const res = await fetch(`${API}/conversations/${conversationId}/messages`);
    const data = await res.json();
    setMessages(data);
  }

  async function fetchAllHistory() {
    const res = await fetch(`${API}/conversations`);
    const convs = await res.json();
    const historyData = [];
    for (const conv of convs) {
      const msgRes = await fetch(`${API}/conversations/${conv.id}/messages`);
      const msgs = await msgRes.json();
      historyData.push({ ...conv, messages: msgs });
    }
    setAllHistory(historyData);
    setShowHistory(true);
    setActiveConversation(null);
  }

  async function createConversation() {
    const res = await fetch(`${API}/conversations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "New Chat" }),
    });
    const conversation = await res.json();
    setConversations((prev) => [conversation, ...prev]);
    setActiveConversation(conversation);
    setShowHistory(false);
  }

  async function deleteConversation(id) {
    await fetch(`${API}/conversations/${id}`, { method: "DELETE" });
    setConversations((prev) => prev.filter((c) => c.id !== id));
    if (activeConversation?.id === id) {
      setActiveConversation(null);
    }
  }

  async function sendMessage(content) {
    if (!activeConversation || !content.trim()) return;

    const tempUserMsg = {
      id: Date.now(),
      role: "user",
      content,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, tempUserMsg]);
    setLoading(true);

    try {
      const res = await fetch(
        `${API}/conversations/${activeConversation.id}/messages`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ content }),
        }
      );
      const updatedMessages = await res.json();
      setMessages(updatedMessages);
      fetchConversations();
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: Date.now() + 1,
          role: "assistant",
          content: "Error: Could not reach the server.",
          created_at: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="app">
      <Sidebar
        conversations={conversations}
        activeId={activeConversation?.id}
        onSelect={setActiveConversation}
        onCreate={createConversation}
        onDelete={deleteConversation}
        onShowHistory={fetchAllHistory}
        showHistory={showHistory}
      />
      {showHistory ? (
        <HistoryView history={allHistory} />
      ) : (
        <ChatWindow
          conversation={activeConversation}
          messages={messages}
          loading={loading}
          onSend={sendMessage}
        />
      )}
    </div>
  );
}

export default App;
