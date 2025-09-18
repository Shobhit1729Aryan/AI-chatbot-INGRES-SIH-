import React from "react";

function Chatbot({ from = "bot", text = "" }) {
  const isUser = from === "user";

  return (
    <div
      className={`min-w-[120px] min-h-[48px] max-w-[80%] px-4 py-2 rounded-lg text-sm shadow-md transition-all duration-200 hover:shadow-lg ${
        isUser
          ? "bg-gradient-to-br from-blue-500 to-blue-600 text-white rounded-br-none hover:from-blue-600 hover:to-blue-700"
          : "bg-gradient-to-br from-gray-100 to-gray-200 text-gray-800 rounded-bl-none hover:from-gray-200 hover:to-gray-300"
      }`}
      role="dialog"
      aria-label={`${from} message`}
    >
      {text.trim() !== "" ? (
        <span className="block leading-relaxed">{text}</span>
      ) : (
        <span className="italic text-opacity-60 animate-pulse">...</span>
      )}
    </div>
  );
}

export default Chatbot;