"use client";

import { useEffect, useState } from "react";
import type { ReplayFrame } from "@/lib/types";

interface Props {
  frames: ReplayFrame[];
  index: number;
  onChange: (index: number) => void;
}

/**
 * Scrubbable timeline for Earth Replay. Includes a play/pause that steps
 * through frames automatically (oldest -> today).
 */
export function ReplayTimeline({ frames, index, onChange }: Props) {
  const [playing, setPlaying] = useState(false);

  // Auto-advance through frames while playing (loops back to the start).
  useEffect(() => {
    if (!playing) return;
    const id = setInterval(() => {
      onChange(index >= frames.length - 1 ? 0 : index + 1);
    }, 1200);
    return () => clearInterval(id);
  }, [playing, index, frames.length, onChange]);

  const frame = frames[index];

  return (
    <div className="rounded-2xl border border-white/10 bg-space-900/80 p-4 backdrop-blur-xl">
      <div className="mb-3 flex items-center justify-between">
        <div>
          <p className="text-xs uppercase tracking-wider text-white/40">Earth Replay</p>
          <p className="text-sm font-semibold text-white">
            {frame?.label} <span className="text-white/40">· {frame?.date}</span>
          </p>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-neon-cyan">{frame?.totalArticles ?? 0}</p>
          <p className="text-[10px] text-white/40">events tracked</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <button
          onClick={() => setPlaying((p) => !p)}
          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-gradient-to-r from-neon-cyan to-neon-blue text-space-950 transition-transform hover:scale-110"
          aria-label={playing ? "Pause" : "Play"}
        >
          {playing ? (
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M6 5h4v14H6zM14 5h4v14h-4z" />
            </svg>
          ) : (
            <svg className="h-4 w-4" fill="currentColor" viewBox="0 0 24 24">
              <path d="M8 5v14l11-7z" />
            </svg>
          )}
        </button>

        <input
          type="range"
          min={0}
          max={Math.max(0, frames.length - 1)}
          value={index}
          onChange={(e) => {
            setPlaying(false);
            onChange(Number(e.target.value));
          }}
          className="newsearth-range h-1.5 w-full cursor-pointer appearance-none rounded-full bg-white/10"
        />
      </div>

      <div className="mt-2 flex justify-between text-[10px] text-white/30">
        <span>{frames[0]?.label}</span>
        <span>{frames[frames.length - 1]?.label}</span>
      </div>
    </div>
  );
}
