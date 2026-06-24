"use client";

import { useMemo } from "react";
import type { Article, CountryActivity } from "@/lib/types";
import { categoryById } from "@/lib/types";
import { timeAgo } from "@/lib/utils";

interface Props {
  countries: CountryActivity[];
  onSelectCountry: (c: CountryActivity) => void;
  selectedCode?: string;
}

/**
 * Live news feed — a dense, scannable Bloomberg-style list of the latest
 * articles across all active countries, newest first. Clicking a row focuses
 * that country on the globe.
 */
export function LiveFeed({ countries, onSelectCountry, selectedCode }: Props) {
  const rows = useMemo(() => {
    const byCountry = new Map(countries.map((c) => [c.countryCode, c]));
    const all: Article[] = countries.flatMap((c) => c.articles);
    all.sort(
      (a, b) => new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );
    return all.slice(0, 40).map((a) => ({ article: a, country: byCountry.get(a.countryCode) }));
  }, [countries]);

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-white/10 px-4 py-3">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-neon-green" />
          <span className="panel-label">Live News Feed</span>
        </div>
        <span className="data-num text-[10px] text-white/40">{rows.length} items</span>
      </header>

      <ul className="flex-1 divide-y divide-white/5 overflow-y-auto">
        {rows.map(({ article, country }) => {
          const color = categoryById(article.category)?.color ?? "#22d3ee";
          const active = article.countryCode === selectedCode;
          return (
            <li key={article.id}>
              <button
                onClick={() => country && onSelectCountry(country)}
                className={`group flex w-full cursor-pointer items-start gap-3 px-4 py-2.5 text-left transition-colors duration-200 ${
                  active ? "bg-white/10" : "hover:bg-white/5"
                }`}
              >
                <span className="data-num mt-0.5 w-12 shrink-0 text-[10px] text-white/40">
                  {timeAgo(article.publishedAt)}
                </span>
                <span
                  className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full"
                  style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
                />
                <span className="min-w-0 flex-1">
                  <span className="line-clamp-2 text-[12.5px] leading-snug text-white/85 group-hover:text-white">
                    {article.title}
                  </span>
                  <span className="mt-1 flex items-center gap-2 text-[10px] text-white/40">
                    <span className="data-num rounded bg-white/5 px-1.5 py-0.5 font-semibold text-white/55">
                      {article.countryCode}
                    </span>
                    <span className="truncate">{article.source}</span>
                  </span>
                </span>
              </button>
            </li>
          );
        })}
        {rows.length === 0 && (
          <li className="px-4 py-8 text-center text-xs text-white/40">No live items.</li>
        )}
      </ul>
    </div>
  );
}
