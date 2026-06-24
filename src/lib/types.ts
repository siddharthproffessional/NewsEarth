// ---------------------------------------------------------------------------
// Shared domain types for NewsEarth
// ---------------------------------------------------------------------------

export type CategoryId =
  | "breaking"
  | "technology"
  | "business"
  | "sports"
  | "entertainment";

export interface Category {
  id: CategoryId;
  label: string;
  /** Tailwind/hex accent color used for markers + UI chips. */
  color: string;
  /** NewsAPI `category` param (null = use top-headlines without category). */
  apiCategory: "general" | "technology" | "business" | "sports" | "entertainment" | null;
}

export const CATEGORIES: Category[] = [
  { id: "breaking", label: "Breaking News", color: "#f43f5e", apiCategory: "general" },
  { id: "technology", label: "Technology", color: "#22d3ee", apiCategory: "technology" },
  { id: "business", label: "Business", color: "#34d399", apiCategory: "business" },
  { id: "sports", label: "Sports", color: "#fbbf24", apiCategory: "sports" },
  { id: "entertainment", label: "Entertainment", color: "#ec4899", apiCategory: "entertainment" },
];

export function categoryById(id: string): Category | undefined {
  return CATEGORIES.find((c) => c.id === id);
}

/** A single news article, normalized away from the raw NewsAPI shape. */
export interface Article {
  id: string;
  title: string;
  description: string | null;
  content: string | null;
  url: string;
  imageUrl: string | null;
  source: string;
  author: string | null;
  publishedAt: string; // ISO
  category: CategoryId;
  /** ISO-2 country code we mapped this article to. */
  countryCode: string;
  countryName: string;
  lat: number;
  lng: number;
}

/** Aggregated activity for a country — drives markers + heatmap. */
export interface CountryActivity {
  countryCode: string;
  countryName: string;
  lat: number;
  lng: number;
  count: number;
  /** Most recent / most relevant articles for this country. */
  articles: Article[];
  /** 0..1 normalized intensity used for marker glow + heatmap color. */
  intensity: number;
}

export interface NewsResponse {
  category: CategoryId;
  countries: CountryActivity[];
  totalArticles: number;
  generatedAt: string;
  source: "live" | "mock";
}

export interface HeatPoint {
  lat: number;
  lng: number;
  intensity: number; // 0..1
  countryName: string;
  count: number;
}

export interface HeatmapResponse {
  points: HeatPoint[];
  generatedAt: string;
  source: "live" | "mock";
}

export interface ReplayFrame {
  date: string; // YYYY-MM-DD
  label: string; // human label e.g. "Today", "3 days ago"
  countries: CountryActivity[];
  totalArticles: number;
}

export interface ReplayResponse {
  frames: ReplayFrame[];
  source: "live" | "mock";
}

export interface SummaryResponse {
  summary: string;
  bullets: string[];
  source: "openai" | "fallback";
}

export interface SearchResponse {
  query: string;
  answer: string;
  countries: CountryActivity[];
  articles: Article[];
  source: "live" | "mock";
}
