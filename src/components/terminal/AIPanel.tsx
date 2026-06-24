"use client";

import { useRef, useState, useEffect } from "react";
import type { SearchResponse } from "@/lib/types";

interface Message {
  role: "user" | "ai";
  text: string;
  sources?: number;
  query?: string;
}

interface Props {
  onResult: (res: SearchResponse) => void;
}

const SUGGESTIONS = [
  "What is happening in Dubai?",
  "Tech news in Japan",
  "Breaking news in Ukraine",
];

/**
 * Vision-Pro style AI assistant panel. Natural-language questions are answered
 * by /api/search (OpenAI-grounded), and the globe flies to the relevant region.
 */
export function AIPanel({ onResult }: Props) {
  const [messages, setMessages] = useState<Message[]>([
    {
      role: "ai",
      text: "Ask me anything about world events. I'll answer from live coverage and pin the location on the globe.",
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, loading]);

  async function ask(q: string) {
    const query = q.trim();
    if (!query || loading) return;
    setInput("");
    setMessages((m) => [...m, { role: "user", text: query }]);
    setLoading(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
      });
      if (!res.ok) throw new Error("failed");
      const data: SearchResponse = await res.json();
      setMessages((m) => [
        ...m,
        { role: "ai", text: data.answer, sources: data.articles.length, query },
      ]);
      onResult(data);
    } catch {
      setMessages((m) => [
        ...m,
        { role: "ai", text: "I couldn't reach the news service. Please try again." },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="flex h-5 w-5 items-center justify-center rounded-md bg-neon-violet/20">
            <svg className="h-3 w-3 text-neon-violet" viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2l1.6 4.8L18 8.4l-4 2.9 1.5 4.7L12 13.4 8.5 16l1.5-4.7-4-2.9 4.4-1.6z" />
            </svg>
          </span>
          <span className="panel-label">AI Assistant</span>
        </div>
        <span className="data-num text-[10px] text-neon-violet/70">GPT</span>
      </header>

      <div ref={scrollRef} className="flex-1 space-y-3 overflow-y-auto px-4 py-3">
        {messages.map((m, i) => (
          <div key={i} className={m.role === "user" ? "flex justify-end" : "flex justify-start"}>
            <div
              className={`max-w-[88%] rounded-2xl px-3 py-2 text-[12.5px] leading-relaxed ${
                m.role === "user"
                  ? "bg-gradient-to-br from-neon-cyan/25 to-neon-blue/25 text-white"
                  : "border border-white/10 bg-white/5 text-white/85"
              }`}
            >
              <p className="whitespace-pre-line">{m.text}</p>
              {m.sources !== undefined && (
                <p className="data-num mt-1.5 text-[10px] text-white/40">
                  grounded in {m.sources} sources
                </p>
              )}
            </div>
          </div>
        ))}
        {loading && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl border border-white/10 bg-white/5 px-3 py-2.5">
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neon-violet [animation-delay:-0.3s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neon-violet [animation-delay:-0.15s]" />
              <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-neon-violet" />
            </div>
          </div>
        )}
      </div>

      {messages.length <= 1 && (
        <div className="flex flex-wrap gap-1.5 px-4 pb-2">
          {SUGGESTIONS.map((s) => (
            <button
              key={s}
              onClick={() => ask(s)}
              className="cursor-pointer rounded-full border border-white/10 bg-white/5 px-2.5 py-1 text-[10.5px] text-white/55 transition-colors duration-200 hover:border-neon-violet/40 hover:text-white"
            >
              {s}
            </button>
          ))}
        </div>
      )}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          ask(input);
        }}
        className="border-t border-white/10 p-3"
      >
        <label htmlFor="ai-input" className="sr-only">
          Ask the AI assistant
        </label>
        <div className="flex items-center gap-2 rounded-xl border border-white/10 bg-space-950/60 px-3 py-2 focus-within:border-neon-violet/50">
          <input
            id="ai-input"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about any region…"
            className="w-full bg-transparent text-[12.5px] text-white placeholder:text-white/35 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || !input.trim()}
            aria-label="Send"
            className="flex h-7 w-7 shrink-0 cursor-pointer items-center justify-center rounded-lg bg-gradient-to-br from-neon-violet to-neon-blue text-white transition-transform duration-200 hover:scale-105 disabled:opacity-40"
          >
            <svg className="h-3.5 w-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14M13 6l6 6-6 6" />
            </svg>
          </button>
        </div>
      </form>
    </div>
  );
}
