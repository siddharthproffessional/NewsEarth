"use client";

import { useEffect, useMemo, useState } from "react";
import dynamic from "next/dynamic";
import { CategoryFilter } from "@/components/ui/CategoryFilter";
import { ReplayTimeline } from "@/components/ui/ReplayTimeline";
import { NewsCard } from "@/components/ui/NewsCard";
import { Loader } from "@/components/ui/Loader";
import {
  categoryById,
  type CategoryId,
  type CountryActivity,
  type ReplayResponse,
} from "@/lib/types";

const EarthScene = dynamic(() => import("@/components/earth/EarthScene"), {
  ssr: false,
  loading: () => (
    <div className="flex h-full w-full items-center justify-center">
      <Loader label="Rewinding the planet…" />
    </div>
  ),
});

export function ReplayExplorer() {
  const [category, setCategory] = useState<CategoryId>("breaking");
  const [replay, setReplay] = useState<ReplayResponse | null>(null);
  const [index, setIndex] = useState(0);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<CountryActivity | null>(null);

  const accent = categoryById(category)?.color ?? "#22d3ee";

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    fetch(`/api/replay?category=${category}&days=7`)
      .then((r) => r.json())
      .then((d: ReplayResponse) => {
        if (cancelled) return;
        setReplay(d);
        setIndex(d.frames.length - 1); // start on "Today"
        setSelected(null);
      })
      .catch(() => {})
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, [category]);

  const frames = replay?.frames ?? [];
  const current = frames[index];
  const countries = useMemo(() => current?.countries ?? [], [current]);

  return (
    <div className="relative h-[calc(100vh-4rem)] w-full overflow-hidden">
      <div className="absolute inset-0">
        <EarthScene
          countries={countries}
          accent={accent}
          showHeatmap
          onSelect={(c) => setSelected(c)}
          selectedCode={selected?.countryCode}
          focus={null}
        />
      </div>

      {/* Header */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 p-4 sm:p-6">
        <div className="pointer-events-auto max-w-md space-y-3">
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-3xl">
              Earth <span className="text-neon-cyan">Replay</span>
            </h1>
            <p className="mt-1 text-sm text-white/50">
              Scrub through the last 7 days and watch where the world&apos;s
              attention moved, day by day.
            </p>
          </div>
          <CategoryFilter active={category} onChange={setCategory} />
        </div>
      </div>

      {/* Timeline */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 p-4 sm:p-6">
        <div className="pointer-events-auto mx-auto max-w-2xl">
          {!loading && frames.length > 0 && (
            <ReplayTimeline frames={frames} index={index} onChange={setIndex} />
          )}
        </div>
      </div>

      <NewsCard country={selected} accent={accent} onClose={() => setSelected(null)} />
    </div>
  );
}
