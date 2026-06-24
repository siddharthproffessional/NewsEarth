"use client";

import { useState } from "react";
import type { SearchResponse } from "@/lib/types";

interface Props {
  onResult: (res: SearchResponse) => void;
}

const SUGGESTIONS = [
  "What is happening in Dubai?",
  "Latest technology news in Japan",
  "Breaking news in Ukraine",
  "Business headlines in the United States",
];

export function SearchBox({ onResult }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function run(q: string) {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      if (!res.ok) throw new Error("Search failed");
      const data: SearchResponse = await res.json();
      onResult(data);
    } catch (e) {
      setError("Something went wrong. Try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          run(query);
        }}
        className="group relative"
      >
        <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-neon-cyan/30 via-neon-blue/20 to-neon-violet/30 opacity-0 blur transition-opacity group-focus-within:opacity-100" />
        <div className="relative flex items-center gap-2 rounded-2xl border border-white/10 bg-space-900/80 px-4 py-3 backdrop-blur-xl">
          <svg
            className="h-5 w-5 shrink-0 text-neon-cyan"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.3-4.3m1.8-4.7a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="What is happening in Dubai?"
            className="w-full bg-transparent text-sm text-white placeholder:text-white/40 focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading}
            className="shrink-0 rounded-xl bg-gradient-to-r from-neon-cyan to-neon-blue px-4 py-1.5 text-xs font-semibold text-space-950 transition-transform hover:scale-105 disabled:opacity-50"
          >
            {loading ? "Asking AI…" : "Ask"}
          </button>
        </div>
      </form>

      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.map((s) => (
          <button
            key={s}
            onClick={() => {
              setQuery(s);
              run(s);
            }}
            className="rounded-full border border-white/10 bg-white/5 px-3 py-1 text-[11px] text-white/50 transition-colors hover:text-white hover:border-neon-cyan/40"
          >
            {s}
          </button>
        ))}
      </div>

      {error && <p className="mt-2 text-xs text-neon-red">{error}</p>}
    </div>
  );
}
