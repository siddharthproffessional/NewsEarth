import type { Article, CountryActivity } from "./types";

/** Tiny className combiner (no clsx dependency). */
export function cn(...classes: (string | false | null | undefined)[]): string {
  return classes.filter(Boolean).join(" ");
}

/** Deterministic-ish id from a string (stable across renders for keys). */
export function hashId(input: string): string {
  let h = 0;
  for (let i = 0; i < input.length; i++) {
    h = (Math.imul(31, h) + input.charCodeAt(i)) | 0;
  }
  return (h >>> 0).toString(36);
}

export function timeAgo(iso: string): string {
  const then = new Date(iso).getTime();
  if (Number.isNaN(then)) return "";
  const diff = Date.now() - then;
  const mins = Math.round(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.round(hrs / 24);
  return `${days}d ago`;
}

/**
 * Group a flat list of geocoded articles into per-country activity buckets and
 * compute a normalized 0..1 intensity used by markers + heatmap.
 */
export function aggregateByCountry(articles: Article[]): CountryActivity[] {
  const map = new Map<string, CountryActivity>();

  for (const a of articles) {
    const key = a.countryCode;
    const existing = map.get(key);
    if (existing) {
      existing.count += 1;
      existing.articles.push(a);
    } else {
      map.set(key, {
        countryCode: a.countryCode,
        countryName: a.countryName,
        lat: a.lat,
        lng: a.lng,
        count: 1,
        articles: [a],
        intensity: 0,
      });
    }
  }

  const buckets = [...map.values()];
  const max = buckets.reduce((m, b) => Math.max(m, b.count), 1);
  for (const b of buckets) {
    b.intensity = Math.min(1, b.count / max);
    b.articles.sort(
      (x, y) => new Date(y.publishedAt).getTime() - new Date(x.publishedAt).getTime()
    );
  }
  buckets.sort((a, b) => b.count - a.count);
  return buckets;
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
