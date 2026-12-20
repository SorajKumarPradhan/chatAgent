import { useEffect, useRef, useState, type FormEvent } from "react";
import { ArrowDown, ArrowUp } from "lucide-react";
import "./App.css";

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

type RawMessage = {
  role?: string;
  content?: unknown;
};

// Handles normal strings and future multimodal arrays without crashing React
function getText(content: unknown): string {
  if (typeof content === "string") return content;
  if (Array.isArray(content)) {
    return content
      .map((part) =>
        part?.type === "text" ? String(part.text ?? "") : "[attachment]",
      )
      .join(" ");
  }
  return "";
}

function App() {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [showScrollDown, setShowScrollDown] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  // 1. Load saved chat history from GET /api/chat/history on page load
  useEffect(() => {
    async function fetchHistory() {
      try {
        const res = await fetch("http://localhost:3000/api/chat/history");
        if (!res.ok) return; // Handles 404 smoothly if history is empty

        const data = (await res.json()) as { history?: RawMessage[] };
        if (!Array.isArray(data.history)) return;

        const cleanHistory: ChatMessage[] = data.history
          .filter(
            (m): m is RawMessage & { role: "user" | "assistant" } =>
              m.role === "user" || m.role === "assistant",
          )
          .map((m) => ({
            role: m.role,
            content: getText(m.content),
          }))
          .filter((m) => m.content.trim().length > 0);

        setMessages(cleanHistory);
      } catch {
        setError(
          "Could not load chat history. Check if your server is running.",
        );
      }
    }

    fetchHistory();
  }, []);

  // 2. Auto-scroll to newest message
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function handleScroll() {
    const el = scrollRef.current;
    if (!el) return;
    const distanceFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollDown(distanceFromBottom > 120);
  }

  // 3. Send prompt to POST /api/chat with optimistic update + rollback on error
  async function handleSend(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const text = prompt.trim();
    if (!text || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: text }]);
    setPrompt("");
    setError("");
    setLoading(true);

    try {
      const res = await fetch("http://localhost:3000/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: text }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        assistantMsg?: string;
        msg?: string;
      };

      if (!res.ok || !data.assistantMsg) {
        throw new Error(data.msg || "Failed to get AI response.");
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: data.assistantMsg! },
      ]);
    } catch (err) {
      // Roll back the user bubble and restore the typed text on failure
      setMessages((prev) => prev.slice(0, -1));
      setPrompt(text);
      setError(
        err instanceof Error
          ? err.message
          : "Could not reach server on port 3000.",
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-950 text-white pt-4">
      {/* Top Navbar */}
      <nav className="h-14 shrink-0 mx-auto rounded-2xl bg-white/15 border border-white/15 backdrop-blur-md flex justify-between items-center px-6 w-[92%] max-w-3xl">
        <h1 className="text-lg font-semibold tracking-tight">chatAgent</h1>
        <button
          type="button"
          className="text-sm px-4 py-1.5 rounded-xl bg-white/15 hover:bg-white/25 transition cursor-pointer"
        >
          signin
        </button>
      </nav>

      {/* Main Chat Area (stacked vertically) */}
      <main className="relative flex-1 min-h-0 flex flex-col items-center w-full px-4">
        {/* Scrollable Message List */}
        <div
          ref={scrollRef}
          onScroll={handleScroll}
          className="flex-1 min-h-0 w-full max-w-3xl overflow-y-auto py-6 space-y-4"
        >
          {messages.length === 0 && !loading && (
            <p className="text-center text-white/50 mt-20">
              Ask anything to start a conversation.
            </p>
          )}

          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm sm:text-base whitespace-pre-wrap break-words ${
                  msg.role === "user"
                    ? "bg-emerald-500 text-slate-950 font-medium rounded-br-sm"
                    : "bg-white/10 backdrop-blur-md border border-white/10 text-white rounded-bl-sm"
                }`}
              >
                {msg.content}
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="rounded-2xl rounded-bl-sm px-4 py-3 bg-white/10 border border-white/10 text-white/70 text-sm">
                Thinking...
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>

        {/* Scroll-to-bottom button (uses your ArrowDown import) */}
        {showScrollDown && (
          <button
            type="button"
            onClick={() =>
              bottomRef.current?.scrollIntoView({ behavior: "smooth" })
            }
            aria-label="Scroll to bottom"
            className="absolute bottom-24 p-2 rounded-full bg-white/20 hover:bg-white/30 backdrop-blur-md border border-white/20 transition cursor-pointer"
          >
            <ArrowDown className="w-4 h-4" />
          </button>
        )}

        {/* Error Banner */}
        {error && (
          <p className="w-full max-w-3xl mb-2 text-sm text-red-200 bg-red-500/20 border border-red-400/30 rounded-xl px-4 py-2">
            {error}
          </p>
        )}

        {/* Input Form (Enter or click ArrowUp to send) */}
        <form
          onSubmit={handleSend}
          className="shrink-0 mb-6 w-full max-w-3xl h-14 flex items-center"
        >
          <input
            id="prompt"
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Message chatAgent..."
            disabled={loading}
            className="bg-white/10 border border-white/15 border-r-0 backdrop-blur-xl w-full h-full rounded-l-3xl px-5 text-base placeholder:text-white/40 outline-none focus:bg-white/15 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading || !prompt.trim()}
            aria-label="Send message"
            className="h-full w-14 shrink-0 flex items-center justify-center bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-r-3xl border border-emerald-400/40 transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
        </form>
      </main>
    </div>
  );
}

export default App;
