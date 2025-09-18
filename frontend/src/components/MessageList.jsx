import React from "react";

/**
 * Renders a list of chat messages
 * 
 * Props:
 * - messages: Array of { sender: 'user' | 'bot', text: string }
 */
const MessageList = ({ messages = [] }) => {
  return (
    <div className="messages" role="log" aria-live="polite">
      {messages.map((msg, i) => {
        const { sender, text } = msg;
        const displayName = sender === "user" ? "You" : "Bot";

        return (
          <div key={i} className={`message ${sender}`} role="article">
            <strong>{displayName}:</strong> {text}
          </div>
        );
      })}
    </div>
  );
};

export default MessageList;
