"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { CategoryFilter } from "@/components/ui/CategoryFilter";
import { NewsCard } from "@/components/ui/NewsCard";
import { ReplayTimeline } from "@/components/ui/ReplayTimeline";
import { Loader } from "@/components/ui/Loader";
import { Ticker } from "./Ticker";
import { LiveFeed } from "./LiveFeed";
import { AIPanel } from "./AIPanel";
import { TerminalSearch } from "./TerminalSearch";
import {
  categoryById,
  type CategoryId,
  type CountryActivity,
  type NewsResponse,
  type ReplayResponse,
  type SearchResponse,
} from "@/lib/types";

const EarthScene = dynamic(() => import("@/components/earth/EarthScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <Loader />
    </div>
  ),
});

type MobileTab = "feed" | "ai" | "time" | null;

export function TerminalShell({ initialCategory = "breaking" }: { initialCategory?: CategoryId }) {
  const [category, setCategory] = useState<CategoryId>(initialCategory);
  const [live, setLive] = useState<NewsResponse | null>(null);
  const [replay, setReplay] = useState<ReplayResponse | null>(null);
  const [timeIndex, setTimeIndex] = useState<number>(0); // index into replay.frames
  const [loading, setLoading] = useState(true);

  const [selected, setSelected] = useState<CountryActivity | null>(null);
  const [showHeatmap, setShowHeatmap] = useState(true);
  const [focus, setFocus] = useState<{ lat: number; lng: number } | null>(null);
  const [search, setSearch] = useState<SearchResponse | null>(null);
  const [mobileTab, setMobileTab] = useState<MobileTab>(null);

  const accent = categoryById(category)?.color ?? "#22d3ee";

  // Fetch live news + replay frames whenever the category changes.
  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setSearch(null);
    Promise.all([
      fetch(`/api/news?category=${category}`).then((r) => r.json() as Promise<NewsResponse>),
      fetch(`/api/replay?category=${category}&days=7`).then((r) => r.json() as Promise<ReplayResponse>),
    ])
      .then(([newsData, replayData]) => {
        if (cancelled) return;
        setLive(newsData);
        setReplay(replayData);
        setTimeIndex(replayData.frames.length - 1); // default to "Today"
        setSelected(null);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [category]);

  const isToday = replay ? timeIndex === replay.frames.length - 1 : true;

  // Globe data precedence: search > timeline(past) > live(today).
  const countries: CountryActivity[] = useMemo(() => {
    if (search) return search.countries;
    if (replay && !isToday) return replay.frames[timeIndex]?.countries ?? [];
    return live?.countries ?? [];
  }, [search, replay, isToday, timeIndex, live]);

  const tickerArticles = useMemo(
    () => countries.flatMap((c) => c.articles).slice(0, 24),
    [countries]
  );

  const source = live?.source ?? "mock";
  const totalStories = countries.reduce((n, c) => n + c.count, 0);

  const handleSearch = useCallback((res: SearchResponse) => {
    setSearch(res);
    setSelected(null);
    const top = res.countries[0];
    if (top) setFocus({ lat: top.lat, lng: top.lng });
  }, []);

  const handleSelect = useCallback((c: CountryActivity) => {
    setSelected(c);
    setFocus({ lat: c.lat, lng: c.lng });
    setMobileTab(null);
  }, []);

  const currentFrameLabel = replay?.frames[timeIndex]?.label ?? "Today";

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden">
      {/* Spatial background: the globe + faint terminal grid */}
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
      <div className="terminal-grid pointer-events-none absolute inset-0 opacity-60" />

      {/* Top ticker */}
      <div className="pointer-events-auto absolute inset-x-0 top-0 z-30">
        <Ticker articles={tickerArticles} />
      </div>

      {/* ===================== DESKTOP: left control column ===================== */}
      <div className="pointer-events-none absolute bottom-40 left-4 top-14 z-30 hidden w-80 flex-col gap-3 lg:flex">
        <div className="glass glass-sheen pointer-events-auto p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <span className="panel-label">Command</span>
            <span className="data-num text-[10px] text-white/40">{currentFrameLabel}</span>
          </div>
          <TerminalSearch onResult={handleSearch} />
          <div className="mt-3">
            <CategoryFilter active={category} onChange={setCategory} />
          </div>

          {search && (
            <div className="mt-3 animate-fade-in rounded-xl border border-neon-violet/25 bg-neon-violet/5 p-2.5">
              <div className="mb-1 flex items-center justify-between">
                <span className="panel-label text-neon-violet/70">Answer · “{search.query}”</span>
                <button
                  onClick={() => setSearch(null)}
                  className="cursor-pointer text-[10px] text-white/40 transition-colors duration-200 hover:text-white"
                >
                  Clear
                </button>
              </div>
              <p className="line-clamp-3 text-[12px] leading-relaxed text-white/85">{search.answer}</p>
            </div>
          )}
        </div>

        <div className="glass glass-sheen pointer-events-auto min-h-0 flex-1">
          <AIPanel onResult={handleSearch} />
        </div>
      </div>

      {/* ===================== DESKTOP: right live feed ===================== */}
      <div className="pointer-events-none absolute bottom-40 right-4 top-14 z-30 hidden w-80 lg:block">
        <div className="glass glass-sheen pointer-events-auto h-full">
          <LiveFeed
            countries={countries}
            onSelectCountry={handleSelect}
            selectedCode={selected?.countryCode}
          />
        </div>
      </div>

      {/* ===================== DESKTOP bottom bar: timeline + heatmap + stats ===================== */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 hidden p-4 lg:block">
        <div className="pointer-events-auto ml-[21rem] mr-[21rem] flex flex-col gap-2">
          {replay && replay.frames.length > 0 && (
            <div className="glass glass-sheen p-1">
              <ReplayTimeline frames={replay.frames} index={timeIndex} onChange={setTimeIndex} />
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <button
              onClick={() => setShowHeatmap((v) => !v)}
              className={`flex cursor-pointer items-center gap-2 rounded-full border px-3.5 py-2 text-[11px] font-medium backdrop-blur-xl transition-colors duration-200 ${
                showHeatmap
                  ? "border-neon-amber/40 bg-neon-amber/10 text-neon-amber"
                  : "border-white/10 bg-space-900/70 text-white/70 hover:text-white"
              }`}
            >
              <span className="h-2 w-2 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" />
              Heatmap {showHeatmap ? "ON" : "OFF"}
            </button>

            <div className="glass data-num flex items-center gap-3 px-3 py-2 text-[10px] text-white/50">
              <span>
                <span className="text-white/80">{totalStories}</span> stories
              </span>
              <span className="text-white/15">|</span>
              <span>
                <span className="text-white/80">{countries.length}</span> regions
              </span>
              <span className="text-white/15">|</span>
              <span className={source === "live" ? "text-neon-green" : "text-neon-amber"}>
                {source === "live" ? "LIVE" : "DEMO"}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* ===================== MOBILE: bottom tab bar + sheets ===================== */}
      <div className="pointer-events-auto absolute inset-x-0 bottom-0 z-40 lg:hidden">
        {/* Slim heatmap + stats row */}
        <div className="mx-2 mb-2 flex items-center justify-between gap-2">
          <button
            onClick={() => setShowHeatmap((v) => !v)}
            className={`flex min-h-[40px] cursor-pointer items-center gap-2 rounded-full border px-3 py-1.5 text-[11px] font-medium backdrop-blur-xl transition-colors duration-200 ${
              showHeatmap
                ? "border-neon-amber/40 bg-neon-amber/10 text-neon-amber"
                : "border-white/10 bg-space-900/70 text-white/70"
            }`}
          >
            <span className="h-2 w-2 rounded-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500" />
            Heat
          </button>
          <div className="glass data-num flex items-center gap-2 px-3 py-1.5 text-[10px] text-white/50">
            <span className="text-white/80">{totalStories}</span> stories
            <span className="text-white/15">|</span>
            <span className={source === "live" ? "text-neon-green" : "text-neon-amber"}>
              {source === "live" ? "LIVE" : "DEMO"}
            </span>
          </div>
        </div>

        {mobileTab && (
          <div className="glass-strong mx-2 mb-2 h-[52vh] overflow-hidden rounded-2xl animate-fade-in">
            {mobileTab === "feed" && (
              <LiveFeed countries={countries} onSelectCountry={handleSelect} selectedCode={selected?.countryCode} />
            )}
            {mobileTab === "ai" && <AIPanel onResult={handleSearch} />}
            {mobileTab === "time" && (
              <div className="space-y-3 p-3">
                <TerminalSearch onResult={handleSearch} />
                <CategoryFilter active={category} onChange={setCategory} />
                {replay && <ReplayTimeline frames={replay.frames} index={timeIndex} onChange={setTimeIndex} />}
              </div>
            )}
          </div>
        )}
        <nav className="glass-strong mx-2 mb-2 flex items-center justify-around rounded-2xl px-2 py-1">
          {([
            ["feed", "Feed"],
            ["ai", "AI"],
            ["time", "Search"],
          ] as [Exclude<MobileTab, null>, string][]).map(([id, label]) => (
            <button
              key={id}
              onClick={() => setMobileTab((t) => (t === id ? null : id))}
              className={`flex min-h-[44px] flex-1 cursor-pointer items-center justify-center rounded-xl px-3 text-[12px] font-medium transition-colors duration-200 ${
                mobileTab === id ? "bg-white/10 text-white" : "text-white/55"
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </div>

      {loading && (
        <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
          <Loader />
        </div>
      )}

      <NewsCard country={selected} accent={accent} onClose={() => setSelected(null)} />
    </div>
  );
}
