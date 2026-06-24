// ---------------------------------------------------------------------------
// Realistic mock news generator. Lets the entire app (globe, markers, heatmap,
// replay, search) run with zero API keys configured. Swapped out automatically
// once NEWS_API_KEY is present.
// ---------------------------------------------------------------------------

import { COUNTRIES } from "./countries";
import type { Article, CategoryId } from "./types";
import { hashId } from "./utils";

const HEADLINES: Record<CategoryId, string[]> = {
  breaking: [
    "Government announces emergency response to escalating crisis",
    "Major earthquake felt across the region, rescue efforts underway",
    "Leaders convene for high-stakes summit amid global tension",
    "Historic election result reshapes the political landscape",
    "Severe storm system disrupts travel for thousands",
  ],
  technology: [
    "New AI model sets benchmark records, raising industry stakes",
    "Tech giant unveils next-generation chip architecture",
    "Startup secures landmark funding round for quantum research",
    "Regulators propose sweeping rules for autonomous systems",
    "Breakthrough in battery tech promises week-long charge",
  ],
  business: [
    "Markets rally as central bank signals rate decision",
    "Energy firm posts record quarter on rising demand",
    "Cross-border merger creates new industry heavyweight",
    "Currency swings ripple through global supply chains",
    "Sovereign fund expands stake in renewable infrastructure",
  ],
  sports: [
    "Underdogs stun favorites in dramatic championship final",
    "Star athlete signs record-breaking transfer deal",
    "National team clinches qualification with last-minute goal",
    "City prepares to host international sporting spectacle",
    "Veteran announces retirement after storied career",
  ],
  entertainment: [
    "Blockbuster premiere draws record crowds and rave reviews",
    "Music festival lineup sparks frenzy among fans",
    "Streaming series becomes global cultural phenomenon",
    "Award nominations celebrate a landmark year for cinema",
    "Beloved artist announces sold-out world tour",
  ],
};

const SOURCES = [
  "Global Wire",
  "The Daily Orbit",
  "Meridian Post",
  "Atlas Report",
  "Vanguard News",
  "Horizon Times",
];

// Simple seeded PRNG so a given (category, dayOffset) is stable across requests
// within a deploy — important so markers don't teleport on every refresh.
function mulberry32(seed: number) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function pick<T>(rng: () => number, arr: T[]): T {
  return arr[Math.floor(rng() * arr.length)];
}

/**
 * Generate a believable set of articles for a category on a given day offset
 * (0 = today). Country weighting makes some regions consistently "hotter".
 */
export function generateMockArticles(
  category: CategoryId,
  dayOffset = 0,
  count = 60
): Article[] {
  const seed = (category.length * 7919 + dayOffset * 104729) >>> 0;
  const rng = mulberry32(seed);

  // Weight countries so the heatmap has clear hot spots.
  const weighted = COUNTRIES.flatMap((c) => {
    const heat = 1 + Math.floor(rng() * 5);
    return Array.from({ length: heat }, () => c);
  });

  const now = Date.now() - dayOffset * 24 * 60 * 60 * 1000;
  const articles: Article[] = [];

  for (let i = 0; i < count; i++) {
    const country = pick(rng, weighted);
    const title = pick(rng, HEADLINES[category]);
    const source = pick(rng, SOURCES);
    const publishedAt = new Date(now - Math.floor(rng() * 20 * 60 * 60 * 1000)).toISOString();
    const seedStr = `${category}-${dayOffset}-${i}-${country.code}-${title}`;

    articles.push({
      id: hashId(seedStr),
      title: `${title} — ${country.name}`,
      description: `Reports from ${country.name} indicate developing details. Officials and analysts continue to monitor the situation closely as more information emerges.`,
      content: `Full coverage from ${country.name}. ${title}. Sources on the ground describe a fast-moving story with regional and international implications.`,
      url: `https://example.com/${category}/${hashId(seedStr)}`,
      imageUrl: null,
      source,
      author: pick(rng, ["Staff Reporter", "Correspondent", "News Desk", null]),
      publishedAt,
      category,
      countryCode: country.code,
      countryName: country.name,
      lat: country.lat,
      lng: country.lng,
    });
  }

  return articles;
}
