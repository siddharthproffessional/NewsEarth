"use client";

import { useState } from "react";
import type { SearchResponse } from "@/lib/types";

interface Props {
  onResult: (res: SearchResponse) => void;
  onSearching?: (active: boolean) => void;
}

/**
 * Compact command-bar style search for the terminal. Feeds results to the globe
 * and the AI answer banner. Bloomberg "<GO>" affordance for flavor.
 */
export function TerminalSearch({ onResult, onSearching }: Props) {
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(false);

  async function run(q: string) {
    const trimmed = q.trim();
    if (!trimmed) return;
    setLoading(true);
    onSearching?.(true);
    try {
      const res = await fetch("/api/search", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: trimmed }),
      });
      if (res.ok) onResult(await res.json());
    } finally {
      setLoading(false);
      onSearching?.(false);
    }
  }

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(query);
      }}
      className="flex items-center gap-2 rounded-xl border border-white/10 bg-space-950/60 px-3 py-2 focus-within:border-neon-cyan/50"
    >
      <svg className="h-4 w-4 shrink-0 text-neon-cyan" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-4.3-4.3m1.8-4.7a6.5 6.5 0 11-13 0 6.5 6.5 0 0113 0z" />
      </svg>
      <label htmlFor="terminal-search" className="sr-only">
        Search world news
      </label>
      <input
        id="terminal-search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="Search the planet…"
        className="w-full bg-transparent text-[12.5px] text-white placeholder:text-white/35 focus:outline-none"
      />
      <button
        type="submit"
        disabled={loading}
        className="data-num shrink-0 cursor-pointer rounded-md border border-neon-cyan/30 bg-neon-cyan/10 px-1.5 py-0.5 text-[10px] font-bold tracking-wider text-neon-cyan transition-colors duration-200 hover:bg-neon-cyan/20 disabled:opacity-50"
      >
        {loading ? "···" : "GO"}
      </button>
    </form>
  );
}
