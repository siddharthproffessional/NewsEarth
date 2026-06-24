"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { CategoryFilter } from "@/components/ui/CategoryFilter";
import { SearchBox } from "@/components/ui/SearchBox";
import { NewsCard } from "@/components/ui/NewsCard";
import { Loader } from "@/components/ui/Loader";
import {
  CATEGORIES,
  categoryById,
  type CategoryId,
  type CountryActivity,
  type NewsResponse,
  type SearchResponse,
} from "@/lib/types";

// Three.js / R3F only run in the browser.
const EarthScene = dynamic(() => import("@/components/earth/EarthScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <Loader />
    </div>
  ),
});

interface Props {
  initialCategory?: CategoryId;
}

export function GlobeExplorer({ initialCategory = "breaking" }: Props) {
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [data, setData] = useState<NewsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<CountryActivity | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(false);
  const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);
  const [search, setSearch] = useState<SearchResponse | null>(null);
  const [source, setSource] = useState<"live" | "mock">("mock");

  const accent = categoryById(category)?.color ?? "#22d3ee";

  // Load category news whenever the category changes (and clear search view).
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSearch(null);
    fetch(`/api/news?category=${category}`)
      .then((r) => r.json())
      .then((d: NewsResponse) => {
        if (cancelled) return;
        setData(d);
        setSource(d.source);
        setSelected(null);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [category]);

  // Countries currently driving the globe: search results take precedence.
  const countries = useMemo(
    () => search?.countries ?? data?.countries ?? [],
    [search, data]
  );

  const handleSearch = useCallback((res: SearchResponse) => {
    setSearch(res);
    setSelected(null);
    const top = res.countries[0];
    if (top) setFocus({ lat: top.lat, lng: top.lng });
  }, []);

  const handleSelect = useCallback((c: CountryActivity) => {
    setSelected(c);
    setFocus({ lat: c.lat, lng: c.lng });
  }, []);

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden">
      {/* The globe fills the screen behind the UI */}
      <div className="absolute inset-0">
        <EarthScene
          countries={countries}
          accent={accent}
          showHeatmap={showHeatmap}
          onSelect={handleSelect}
          selectedCode={selected?.countryCode}
          focus={focus}
        />
      </div>

      {/* Top-left: title + search + categories */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 p-4 sm:p-6">
        <div className="pointer-events-auto mx-auto max-w-2xl space-y-4 md:mx-0 md:max-w-md">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              The world, <span className="text-neon-cyan">live</span>.
            </h1>
            <p className="mt-1 text-sm text-white/50">
              Headlines mapped to the planet in real time. Click a glowing marker
              to read what&apos;s happening there.
            </p>
          </div>

          <SearchBox onResult={handleSearch} />
          <CategoryFilter active={category} onChange={setCategory} />
        </div>
      </div>

      {/* AI search answer banner */}
      {search && (
        <div className="pointer-events-auto absolute inset-x-0 bottom-28 z-30 mx-auto max-w-2xl px-4 sm:bottom-24 md:left-6 md:mx-0">
          <div className="rounded-2xl border border-neon-violet/30 bg-space-900/85 p-4 backdrop-blur-xl animate-fade-in">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="rounded-md bg-neon-violet/20 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-neon-violet">
                AI Answer
              </span>
              <button
                onClick={() => setSearch(null)}
                className="text-xs text-white/40 hover:text-white"
              >
                Clear
              </button>
            </div>
            <p className="text-sm leading-relaxed text-white/85 whitespace-pre-line">
              {search.answer}
            </p>
            <p className="mt-2 text-[11px] text-white/40">
              “{search.query}” · {search.articles.length} sources
            </p>
          </div>
        </div>
      )}

      {/* Bottom controls: heatmap toggle + legend + status */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 flex items-end justify-between gap-3 p-4 sm:p-6">
        <div className="pointer-events-auto flex items-center gap-3">
          <button
            onClick={() => setShowHeatmap((v) => !v)}
            className={`rounded-full border px-4 py-2 text-xs font-medium backdrop-blur-xl transition-all ${
              showHeatmap
                ? "border-neon-amber/40 bg-neon-amber/10 text-neon-amber shadow-glow"
                : "border-white/10 bg-space-900/70 text-white/70 hover:text-white"
            }`}
          >
            {showHeatmap ? "🔥 Heatmap on" : "Heatmap"}
          </button>

          {showHeatmap && (
            <div className="hidden items-center gap-2 rounded-full border border-white/10 bg-space-900/70 px-3 py-2 text-[10px] text-white/60 backdrop-blur-xl sm:flex">
              <span>Low</span>
              <span className="h-2 w-24 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" />
              <span>High</span>
            </div>
          )}
        </div>

        <div className="pointer-events-auto rounded-full border border-white/10 bg-space-900/70 px-3 py-2 text-[10px] text-white/50 backdrop-blur-xl">
          {loading ? (
            "Loading…"
          ) : (
            <>
              <span className="font-medium text-white/70">
                {countries.reduce((n, c) => n + c.count, 0)}
              </span>{" "}
              stories ·{" "}
              <span className={source === "live" ? "text-neon-green" : "text-neon-amber"}>
                {source === "live" ? "LIVE" : "DEMO DATA"}
              </span>
            </>
          )}
        </div>
      </div>

      <NewsCard country={selected} accent={accent} onClose={() => setSelected(null)} />
    </div>
  );
}
