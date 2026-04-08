import Head from "next/head";
import { useState, useRef, useEffect } from "react";
import { v4 as uuidv4 } from "uuid";

// Suggested questions shown on the welcome screen
const SUGGESTIONS = [
  "How many calories should I eat to lose weight?",
  "What's the best exercise routine for fat loss?",
  "Help me create a healthy meal plan",
  "How do I stay motivated to work out?",
];

export default function Home() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sessionId, setSessionId] = useState("");
  const chatEndRef = useRef(null);
  const textareaRef = useRef(null);

  // Generate a session ID on first load (keeps conversation memory working)
  useEffect(() => {
    const stored = sessionStorage.getItem("fitcoach-session");
    if (stored) {
      setSessionId(stored);
    } else {
      const newId = uuidv4();
      sessionStorage.setItem("fitcoach-session", newId);
      setSessionId(newId);
    }
  }, []);

  // Auto-scroll to bottom when new messages appear
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Send a message to the AI
  async function sendMessage(text) {
    const trimmed = text.trim();
    if (!trimmed || isLoading) return;

    // Add user message to chat
    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setIsLoading(true);

    // Reset textarea height
    if (textareaRef.current) {
      textareaRef.current.style.height = "auto";
    }

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: trimmed, sessionId }),
      });

      const data = await res.json();

      // Add bot response to chat
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: data.response || "Sorry, I couldn't process that." },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "bot", content: "Sorry, I'm having trouble connecting. Please try again." },
      ]);
    }

    setIsLoading(false);
  }

  // Handle Enter key (send) and Shift+Enter (new line)
  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage(input);
    }
  }

  // Auto-resize textarea as user types
  function handleInputChange(e) {
    setInput(e.target.value);
    e.target.style.height = "auto";
    e.target.style.height = Math.min(e.target.scrollHeight, 120) + "px";
  }

  return (
    <>
      <Head>
        <title>FitCoach AI — Your Weight Loss Coach</title>
        <meta name="description" content="AI-powered fitness coach for weight loss" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
      </Head>

      <div className="app">
        {/* Header */}
        <header className="header">
          <span className="header-icon">💪</span>
          <span className="header-title">FitCoach AI</span>
          <span className="header-badge">Weight Loss Expert</span>
        </header>

        {/* Chat Area */}
        <div className="chat-area">
          <div className="chat-container">
            {/* Welcome screen (only shows when no messages yet) */}
            {messages.length === 0 && (
              <div className="welcome">
                <div className="welcome-icon">🏋️</div>
                <h1 className="welcome-title">Hey! I'm your AI Fitness Coach</h1>
                <p className="welcome-subtitle">
                  I specialize in weight loss. Ask me about diet, exercise,
                  calories, meal plans, or anything fitness-related.
                </p>
                <div className="welcome-chips">
                  {SUGGESTIONS.map((q) => (
                    <button
                      key={q}
                      className="welcome-chip"
                      onClick={() => sendMessage(q)}
                    >
                      {q}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Messages */}
            {messages.map((msg, i) => (
              <div key={i} className={`message ${msg.role === "user" ? "message-user" : ""}`}>
                <div className={`message-avatar ${msg.role === "user" ? "message-avatar-user" : "message-avatar-bot"}`}>
                  {msg.role === "user" ? "🙂" : "💪"}
                </div>
                <div className={`message-bubble ${msg.role === "user" ? "message-bubble-user" : "message-bubble-bot"}`}>
                  {msg.content}
                </div>
              </div>
            ))}

            {/* Typing indicator */}
            {isLoading && (
              <div className="typing">
                <div className="message-avatar message-avatar-bot">💪</div>
                <div className="typing-dots">
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                  <div className="typing-dot" />
                </div>
              </div>
            )}

            {/* Invisible element to scroll to */}
            <div ref={chatEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="input-area">
          <div className="input-container">
            <div className="input-wrapper">
              <textarea
                ref={textareaRef}
                className="input-field"
                placeholder="Ask me about weight loss, diet, exercise..."
                value={input}
                onChange={handleInputChange}
                onKeyDown={handleKeyDown}
                rows={1}
                disabled={isLoading}
              />
            </div>
            <button
              className="send-button"
              onClick={() => sendMessage(input)}
              disabled={isLoading || !input.trim()}
            >
              ➤
            </button>
          </div>
        </div>
      </div>
    </>
  );
}
