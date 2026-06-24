"use client";

import { useEffect, useState } from "react";
import type { CountryActivity, SummaryResponse } from "@/lib/types";
import { timeAgo } from "@/lib/utils";
import { Skeleton } from "./Loader";

interface Props {
  country: CountryActivity | null;
  accent: string;
  onClose: () => void;
}

/**
 * Slide-in panel shown when a marker is clicked. Lists the country's articles
 * and fetches an AI summary of the cluster on open.
 */
export function NewsCard({ country, accent, onClose }: Props) {
  const [summary, setSummary] = useState<SummaryResponse | null>(null);
  const [loadingSummary, setLoadingSummary] = useState(false);

  useEffect(() => {
    if (!country) {
      setSummary(null);
      return;
    }
    let cancelled = false;
    setLoadingSummary(true);
    setSummary(null);
    fetch("/api/summarize", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        context: `News from ${country.countryName}`,
        articles: country.articles.slice(0, 12),
      }),
    })
      .then((r) => r.json())
      .then((data: SummaryResponse) => {
        if (!cancelled) setSummary(data);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingSummary(false);
      });
    return () => {
      cancelled = true;
    };
  }, [country]);

  if (!country) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 z-40 bg-black/40 backdrop-blur-sm md:hidden"
        onClick={onClose}
      />
      <aside className="fixed right-0 top-16 bottom-0 z-50 flex w-full flex-col border-l border-white/10 bg-space-900/90 backdrop-blur-xl animate-fade-in md:w-[420px]">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 border-b border-white/10 p-5">
          <div>
            <div className="flex items-center gap-2">
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: accent, boxShadow: `0 0 10px ${accent}` }}
              />
              <h2 className="text-lg font-semibold text-white">{country.countryName}</h2>
            </div>
            <p className="mt-1 text-xs text-white/50">
              {country.count} active {country.count === 1 ? "story" : "stories"}
            </p>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-white/50 transition-colors hover:bg-white/10 hover:text-white"
            aria-label="Close"
          >
            <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* AI summary */}
        <div className="border-b border-white/10 p-5">
          <div className="mb-2 flex items-center gap-2">
            <span className="rounded-md bg-neon-violet/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neon-violet">
              AI Summary
            </span>
            {summary && (
              <span className="text-[10px] text-white/30">
                {summary.source === "openai" ? "OpenAI" : "auto"}
              </span>
            )}
          </div>
          {loadingSummary ? (
            <div className="space-y-2">
              <Skeleton className="h-3 w-full" />
              <Skeleton className="h-3 w-5/6" />
              <Skeleton className="h-3 w-2/3" />
            </div>
          ) : (
            <>
              <p className="text-sm leading-relaxed text-white/80">{summary?.summary}</p>
              {summary?.bullets && summary.bullets.length > 0 && (
                <ul className="mt-3 space-y-1.5">
                  {summary.bullets.map((b, i) => (
                    <li key={i} className="flex gap-2 text-xs text-white/60">
                      <span className="text-neon-cyan">▹</span>
                      {b}
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        {/* Articles */}
        <div className="flex-1 space-y-3 overflow-y-auto p-5">
          {country.articles.map((a) => (
            <a
              key={a.id}
              href={a.url}
              target="_blank"
              rel="noopener noreferrer"
              className="block rounded-xl border border-white/10 bg-white/5 p-3 transition-all hover:border-white/20 hover:bg-white/10"
            >
              <h3 className="text-sm font-medium leading-snug text-white">{a.title}</h3>
              {a.description && (
                <p className="mt-1 line-clamp-2 text-xs text-white/50">{a.description}</p>
              )}
              <div className="mt-2 flex items-center gap-2 text-[10px] text-white/40">
                <span className="font-medium text-white/60">{a.source}</span>
                <span>·</span>
                <span>{timeAgo(a.publishedAt)}</span>
              </div>
            </a>
          ))}
        </div>
      </aside>
    </>
  );
}
