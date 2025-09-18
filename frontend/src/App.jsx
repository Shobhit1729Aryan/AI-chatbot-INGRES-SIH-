import { useState, useEffect, useRef } from "react";
import Graph from "./components/Graph";

function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState([]);

  const chatEndRef = useRef(null);

  // Scroll to bottom when messages update
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const sendMessage = async () => {
    if (!input.trim()) return;

    const userMessage = { sender: "user", text: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    try {
      const res = await fetch("http://localhost:5000/api/query", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userQuery: input.trim() }),
      });

      const data = await res.json();
      console.log("Backend results:", data);

      const botMessage = {
        sender: "bot",
        text: data.aiSummary?.summary || "No summary available",
      };

      setMessages((prev) => [...prev, botMessage]);

      if (Array.isArray(data.results)) {
        setResults(data.results);
      }
    } catch (err) {
      console.error(err);
      setMessages((prev) => [
        ...prev,
        { sender: "bot", text: "Error connecting to server." },
      ]);
    }

    setInput("");
    setLoading(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      sendMessage();
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 text-gray-800 p-6 flex flex-col max-w-full mx-auto">
      <h1 className="text-4xl font-bold mb-8 text-center bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent select-none drop-shadow-sm">
        IN-GRES AI CHATBOT
      </h1>

      {/* Flex container for chat + graphs */}
      <div className="flex gap-8 flex-1 min-h-[40rem] overflow-hidden">
        {/* Chat window section */}
        <section
          className="bg-white/80 backdrop-blur-sm shadow-xl rounded-2xl p-6 max-h-[35rem] overflow-y-auto space-y-4 min-w-[60%] flex flex-col flex-grow border border-white/20"
          role="log"
          aria-live="polite"
          aria-relevant="additions"
          aria-label="Chat messages"
        >
          {messages.map((msg, idx) => (
            <article
              key={idx}
              className={`p-4 rounded-2xl max-w-xl break-words shadow-sm transition-all duration-300 ease-in-out hover:shadow-md ${
                msg.sender === "user"
                  ? "bg-gradient-to-r from-blue-500 to-indigo-600 text-white text-right ml-auto transform hover:scale-[1.02]"
                  : "bg-gradient-to-r from-gray-50 to-white text-left mr-auto border border-gray-100 transform hover:scale-[1.02]"
              }`}
              role="article"
              aria-label={`${msg.sender === "user" ? "You" : "Bot"} message`}
            >
              <strong className={`block mb-2 text-sm font-semibold select-text ${
                msg.sender === "user" ? "text-blue-100" : "text-indigo-600"
              }`}>
                {msg.sender === "user" ? "You" : "Bot"}
              </strong>
              <p className="leading-relaxed">{msg.text}</p>
            </article>
          ))}
          {loading && (
            <div className="flex items-center space-x-2 text-sm text-gray-500 select-none p-4">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-blue-500 border-t-transparent"></div>
              <span className="italic">Thinking...</span>
            </div>
          )}
          <div ref={chatEndRef} />
        </section>

        {/* Results + Graphs section */}
        <section className="bg-white/80 backdrop-blur-sm rounded-2xl shadow-xl p-8 border border-white/20 overflow-y-auto max-h-[35rem] min-w-[40%] flex flex-col space-y-12 overflow-x-auto">
          {results.length === 0 && (
            <div className="flex flex-col items-center justify-center mt-16 text-gray-400">
              <div className="w-16 h-16 mb-4 rounded-full bg-gradient-to-r from-blue-100 to-indigo-100 flex items-center justify-center">
                <svg className="w-8 h-8 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <p className="text-center select-none font-medium">
                No graphs to display yet.
              </p>
              <p className="text-sm text-gray-300 mt-2 select-none">
                Ask about datasets to see visualizations here
              </p>
            </div>
          )}
          {results.map((r, idx) => (
            <div key={idx} className="bg-gradient-to-r from-gray-50/50 to-white/50 rounded-xl p-6 border border-gray-100/50 shadow-sm hover:shadow-md transition-all duration-300">
              <h2 className="text-3xl font-bold mb-6 bg-gradient-to-r from-gray-700 to-gray-900 bg-clip-text text-transparent">
                {r.dataset}
              </h2>

              {r.stats ? (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 mb-8">
                    {[
                      { label: "Average", value: typeof r.stats.avg === "number" ? r.stats.avg.toFixed(3) : "N/A", color: "from-blue-500 to-blue-600" },
                      { label: "Minimum", value: r.stats.min != null ? r.stats.min : "N/A", color: "from-green-500 to-green-600" },
                      { label: "Maximum", value: r.stats.max != null ? r.stats.max : "N/A", color: "from-red-500 to-red-600" },
                      ...(r.stats.total !== undefined ? [{ label: "Total", value: typeof r.stats.total === "number" ? r.stats.total.toFixed(2) : r.stats.total, color: "from-purple-500 to-purple-600" }] : [])
                    ].map((stat, statIdx) => (
                      <div key={statIdx} className={`bg-gradient-to-r ${stat.color} p-4 rounded-xl text-white shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-300`}>
                        <p className="text-xs font-semibold text-white/80 uppercase tracking-wide mb-1">
                          {stat.label}
                        </p>
                        <p className="text-lg font-bold">
                          {stat.value}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="bg-white/70 rounded-xl p-4 shadow-inner border border-gray-100">
                    <Graph data={r.stats} dataset={r.dataset} />
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
                    <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
                    </svg>
                  </div>
                  <p className="text-sm text-gray-500 font-medium">
                    No data available for {r.dataset}
                  </p>
                </div>
              )}
            </div>
          ))}
        </section>
      </div>

      {/* Input area */}
      <div
        className="flex items-center gap-4 mt-6 bg-white/80 backdrop-blur-sm p-4 rounded-2xl shadow-lg border border-white/20"
        aria-label="Send message form"
      >
        <textarea
          rows={1}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Ask something about datasets..."
          className="flex-grow p-4 border border-gray-200 rounded-xl shadow-sm resize-none
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-300
            max-h-24 overflow-y-auto bg-white/90 backdrop-blur-sm placeholder-gray-400
            hover:shadow-md focus:shadow-md"
          aria-label="Message input"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 
            disabled:opacity-50 disabled:cursor-not-allowed transition-all duration-300 font-semibold shadow-lg
            hover:shadow-xl transform hover:scale-105 disabled:transform-none disabled:shadow-lg
            focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"
          aria-label="Send message"
        >
          {loading ? (
            <div className="flex items-center space-x-2">
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white border-t-transparent"></div>
              <span>Send</span>
            </div>
          ) : (
            "Send"
          )}
        </button>
      </div>
    </div>
  );
}

export default App;