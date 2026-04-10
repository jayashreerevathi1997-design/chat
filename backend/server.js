const express = require("express");
const cors = require("cors");
require("dotenv").config();
const db = require("./database");

const app = express();
const PORT = process.env.PORT || 5000;
// Mock AI - no API key needed
const mockResponses = [
  "That's an interesting question! Let me think about it...",
  "I understand what you're asking. Here's my perspective on that topic.",
  "Great point! I'd suggest the following approach.",
  "Thanks for sharing that. Here are some thoughts that might help.",
  "That's a common question. The answer depends on the context.",
  "I appreciate you asking! Let me break this down step by step.",
  "Interesting! There are several ways to approach this.",
  "Good question! Here's what I think about that.",
  "Let me help you with that. Here's some useful information.",
  "That makes sense. Here's my recommendation.",
];

app.use(cors());
app.use(express.json());

// Home page
app.get("/", (req, res) => {
  res.json({ message: "AI Chat Backend is running", status: "ok" });
});

// Chat History page - visible in browser
app.get("/history", (req, res) => {
  const conversations = db
    .prepare("SELECT * FROM conversations ORDER BY updated_at DESC")
    .all();

  let html = `
  <!DOCTYPE html>
  <html>
  <head>
    <title>Chat History</title>
    <style>
      body { font-family: 'Segoe UI', sans-serif; background: #1a1a2e; color: #e0e0e0; padding: 30px; }
      h1 { color: #e94560; }
      h2 { color: #e94560; margin-top: 30px; }
      .conversation { background: #16213e; border: 1px solid #0f3460; border-radius: 10px; padding: 20px; margin: 15px 0; }
      .message { padding: 10px 16px; margin: 8px 0; border-radius: 12px; max-width: 70%; }
      .user { background: #e94560; color: white; margin-left: auto; text-align: right; }
      .assistant { background: #0f3460; color: #e0e0e0; }
      .time { font-size: 0.75rem; opacity: 0.6; margin-top: 4px; }
      .no-chats { color: #555; font-size: 1.2rem; margin-top: 40px; }
      .label { font-weight: bold; font-size: 0.8rem; margin-bottom: 4px; color: #888; }
    </style>
  </head>
  <body>
    <h1>Chat History (Database)</h1>`;

  if (conversations.length === 0) {
    html += `<p class="no-chats">No chat history yet. Start a conversation first!</p>`;
  }

  for (const conv of conversations) {
    const messages = db
      .prepare("SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC")
      .all(conv.id);

    html += `
    <div class="conversation">
      <h2>${conv.title}</h2>
      <p style="color:#555; font-size:0.85rem;">Created: ${conv.created_at}</p>`;

    for (const msg of messages) {
      html += `
      <div class="message ${msg.role}" style="display:flex; flex-direction:column; ${msg.role === 'user' ? 'align-items:flex-end; margin-left:auto;' : 'align-items:flex-start;'}">
        <div class="label">${msg.role === 'user' ? 'You' : 'AI'}</div>
        <div>${msg.content}</div>
        <div class="time">${msg.created_at}</div>
      </div>`;
    }

    html += `</div>`;
  }

  html += `</body></html>`;
  res.send(html);
});

// ─── Conversations ───────────────────────────────────────────

// Get all conversations
app.get("/api/conversations", (req, res) => {
  const conversations = db
    .prepare("SELECT * FROM conversations ORDER BY updated_at DESC")
    .all();
  res.json(conversations);
});

// Create a new conversation
app.post("/api/conversations", (req, res) => {
  const { title } = req.body;
  const result = db
    .prepare("INSERT INTO conversations (title) VALUES (?)")
    .run(title || "New Chat");
  const conversation = db
    .prepare("SELECT * FROM conversations WHERE id = ?")
    .get(result.lastInsertRowid);
  res.status(201).json(conversation);
});

// Delete a conversation
app.delete("/api/conversations/:id", (req, res) => {
  db.prepare("DELETE FROM messages WHERE conversation_id = ?").run(req.params.id);
  db.prepare("DELETE FROM conversations WHERE id = ?").run(req.params.id);
  res.json({ success: true });
});

// ─── Messages ────────────────────────────────────────────────

// Get messages for a conversation
app.get("/api/conversations/:id/messages", (req, res) => {
  const messages = db
    .prepare(
      "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC"
    )
    .all(req.params.id);
  res.json(messages);
});

// Send a message and get AI response
app.post("/api/conversations/:id/messages", async (req, res) => {
  const { content } = req.body;
  const conversationId = req.params.id;

  // Save the user message
  db.prepare(
    "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'user', ?)"
  ).run(conversationId, content);

  // Fetch conversation history for context
  const history = db
    .prepare(
      "SELECT role, content FROM messages WHERE conversation_id = ? ORDER BY created_at ASC"
    )
    .all(conversationId);

  try {
    // Mock AI response (no API key needed)
    const aiReply = mockResponses[Math.floor(Math.random() * mockResponses.length)];

    // Save AI response
    db.prepare(
      "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'assistant', ?)"
    ).run(conversationId, aiReply);

    // Update conversation title from first user message
    const msgCount = db
      .prepare(
        "SELECT COUNT(*) as count FROM messages WHERE conversation_id = ?"
      )
      .get(conversationId).count;
    if (msgCount === 2) {
      const title =
        content.length > 40 ? content.substring(0, 40) + "..." : content;
      db.prepare("UPDATE conversations SET title = ? WHERE id = ?").run(
        title,
        conversationId
      );
    }

    // Update timestamp
    db.prepare(
      "UPDATE conversations SET updated_at = CURRENT_TIMESTAMP WHERE id = ?"
    ).run(conversationId);

    // Return both messages
    const messages = db
      .prepare(
        "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC"
      )
      .all(conversationId);

    res.json(messages);
  } catch (error) {
    console.error("AI API error:", error);
    const fallback = "Sorry, there was an error connecting to the AI service.";
    db.prepare(
      "INSERT INTO messages (conversation_id, role, content) VALUES (?, 'assistant', ?)"
    ).run(conversationId, fallback);

    const messages = db
      .prepare(
        "SELECT * FROM messages WHERE conversation_id = ? ORDER BY created_at ASC"
      )
      .all(conversationId);
    res.status(500).json(messages);
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
