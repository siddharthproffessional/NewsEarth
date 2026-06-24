"use client";

import type { Article } from "@/lib/types";
import { categoryById } from "@/lib/types";

/**
 * Bloomberg-style scrolling headline ticker. Content is duplicated so the CSS
 * marquee loops seamlessly. Pauses on hover; disabled under reduced-motion.
 */
export function Ticker({ articles }: { articles: Article[] }) {
  const items = articles.slice(0, 24);
  if (items.length === 0) return null;

  const Row = ({ keyPrefix }: { keyPrefix: string }) => (
    <div className="marquee-track" aria-hidden={keyPrefix === "b"}>
      {items.map((a, i) => {
        const color = categoryById(a.category)?.color ?? "#22d3ee";
        return (
          <span key={`${keyPrefix}-${a.id}-${i}`} className="inline-flex items-center gap-2 px-5">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: color, boxShadow: `0 0 6px ${color}` }}
            />
            <span className="data-num text-[11px] font-semibold text-white/70">
              {a.countryCode}
            </span>
            <span className="text-[12px] text-white/85">{a.title}</span>
            <span className="text-white/20">•</span>
          </span>
        );
      })}
    </div>
  );

  return (
    <div className="flex items-center gap-3 overflow-hidden border-y border-white/10 bg-space-950/60 py-1.5 backdrop-blur-xl">
      <span className="z-10 ml-3 flex shrink-0 items-center gap-1.5 rounded bg-neon-red/15 px-2 py-0.5">
        <span className="h-1.5 w-1.5 animate-pulse-glow rounded-full bg-neon-red" />
        <span className="data-num text-[10px] font-bold uppercase tracking-wider text-neon-red">
          Live
        </span>
      </span>
      <div className="relative flex-1 overflow-hidden">
        <div className="flex">
          <Row keyPrefix="a" />
          <Row keyPrefix="b" />
        </div>
      </div>
    </div>
  );
}
