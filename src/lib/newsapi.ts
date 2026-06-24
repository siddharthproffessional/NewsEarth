// ---------------------------------------------------------------------------
// NewsAPI client. Normalizes raw NewsAPI articles into our Article shape and
// geocodes each to a country. Falls back to deterministic mock data whenever
// NEWS_API_KEY is missing or a request fails, so the app always renders.
// ---------------------------------------------------------------------------

import { countryByCode, detectCountry } from "./countries";
import { generateMockArticles } from "./mock";
import { CATEGORIES, type Article, type CategoryId } from "./types";
import { hashId } from "./utils";

const NEWS_API_BASE = "https://newsapi.org/v2";

interface RawArticle {
  source: { id: string | null; name: string };
  author: string | null;
  title: string | null;
  description: string | null;
  content: string | null;
  url: string;
  urlToImage: string | null;
  publishedAt: string;
}

interface RawResponse {
  status: string;
  totalResults: number;
  articles: RawArticle[];
  code?: string;
  message?: string;
}

export function hasNewsKey(): boolean {
  return Boolean(process.env.NEWS_API_KEY);
}

/**
 * Countries we light up on the globe. NewsAPI's `top-headlines?country=` now
 * returns 0 results for non-US countries on the free tier, so we instead query
 * the `/everything` endpoint per country (which is richly populated) using the
 * country name + category keywords. This gives genuine worldwide spread.
 */
const TARGET_COUNTRIES = [
  "US", "GB", "DE", "FR", "IN", "JP", "CN", "RU",
  "BR", "ZA", "AE", "AU", "KR", "MX",
];

/** Extra search keywords per category to bias /everything results. */
const CATEGORY_QUERY: Record<CategoryId, string> = {
  breaking: "(breaking OR crisis OR election OR government OR emergency)",
  technology: "(technology OR tech OR AI OR software OR startup)",
  business: "(business OR economy OR market OR trade OR finance)",
  sports: "(sports OR football OR cricket OR match OR championship)",
  entertainment: "(entertainment OR film OR music OR celebrity OR festival)",
};

function normalize(raw: RawArticle, category: CategoryId): Article | null {
  if (!raw.title || raw.title === "[Removed]") return null;

  const text = [raw.title, raw.description, raw.content, raw.source?.name]
    .filter(Boolean)
    .join(" ");
  const country = detectCountry(text) ?? countryByCode("US")!; // default bucket

  return {
    id: hashId(raw.url || raw.title),
    title: raw.title,
    description: raw.description,
    content: raw.content,
    url: raw.url,
    imageUrl: raw.urlToImage,
    source: raw.source?.name ?? "Unknown",
    author: raw.author,
    publishedAt: raw.publishedAt,
    category,
    countryCode: country.code,
    countryName: country.name,
    lat: country.lat,
    lng: country.lng,
  };
}

/**
 * Fetch recent news for a single country via /everything, querying by country
 * name + category keywords, and tag every result to that country's centroid.
 */
async function fetchCountryEverything(
  countryCode: string,
  category: CategoryId,
  perCountry: number
): Promise<Article[]> {
  const info = countryByCode(countryCode);
  if (!info) return [];

  const q = `"${info.name}" AND ${CATEGORY_QUERY[category]}`;
  const params = new URLSearchParams({
    q,
    language: "en",
    sortBy: "publishedAt",
    pageSize: String(perCountry),
    apiKey: process.env.NEWS_API_KEY!,
  });

  const res = await fetch(`${NEWS_API_BASE}/everything?${params.toString()}`, {
    // Cache 30 min — keeps us well under free-tier limits.
    next: { revalidate: 1800 },
  });
  if (!res.ok) throw new Error(`NewsAPI ${res.status}`);
  const data: RawResponse = await res.json();
  if (data.status !== "ok") throw new Error(data.message ?? "NewsAPI error");

  // Tag every article to this country's centroid (no fuzzy geocoding needed).
  return data.articles
    .map((raw) => {
      const base = normalize(raw, category);
      if (!base) return null;
      return {
        ...base,
        countryCode: info.code,
        countryName: info.name,
        lat: info.lat,
        lng: info.lng,
      };
    })
    .filter((a): a is Article => a !== null);
}

async function fetchTopHeadlines(category: CategoryId): Promise<Article[]> {
  // Query a spread of countries in parallel for global coverage. Each country
  // request is independent; failures just drop that country.
  const settled = await Promise.allSettled(
    TARGET_COUNTRIES.map((code) => fetchCountryEverything(code, category, 6))
  );

  return settled
    .filter((s): s is PromiseFulfilledResult<Article[]> => s.status === "fulfilled")
    .flatMap((s) => s.value);
}

/** Public: get geocoded articles for a category, with mock fallback. */
export async function getNewsByCategory(
  category: CategoryId
): Promise<{ articles: Article[]; source: "live" | "mock" }> {
  if (!hasNewsKey()) {
    return { articles: generateMockArticles(category), source: "mock" };
  }
  try {
    const articles = await fetchTopHeadlines(category);
    if (articles.length === 0) {
      return { articles: generateMockArticles(category), source: "mock" };
    }
    return { articles, source: "live" };
  } catch (err) {
    console.error("[newsapi] falling back to mock:", err);
    return { articles: generateMockArticles(category), source: "mock" };
  }
}

/** Free-text search via NewsAPI /everything, with mock fallback. */
export async function searchNews(
  query: string
): Promise<{ articles: Article[]; source: "live" | "mock" }> {
  if (!hasNewsKey()) {
    return { articles: mockSearch(query), source: "mock" };
  }
  try {
    // Turn a natural-language question ("What is happening in Dubai?") into an
    // effective NewsAPI query: detect a country and strip filler words.
    const detected = detectCountry(query);
    const q = buildSearchQuery(query, detected?.name);

    const params = new URLSearchParams({
      q,
      language: "en",
      sortBy: "publishedAt",
      pageSize: "60",
      apiKey: process.env.NEWS_API_KEY!,
    });
    const res = await fetch(`${NEWS_API_BASE}/everything?${params.toString()}`, {
      next: { revalidate: 1800 },
    });
    if (!res.ok) throw new Error(`NewsAPI ${res.status}`);
    const data: RawResponse = await res.json();
    if (data.status !== "ok") throw new Error(data.message ?? "NewsAPI error");

    const articles = data.articles
      .map((r) => normalize(r, "breaking"))
      .map((a) => {
        // If the query named a country, anchor markers to that country.
        if (a && detected) {
          return {
            ...a,
            countryCode: detected.code,
            countryName: detected.name,
            lat: detected.lat,
            lng: detected.lng,
          };
        }
        return a;
      })
      .filter((a): a is Article => a !== null);
    if (articles.length === 0) return { articles: mockSearch(query), source: "mock" };
    return { articles, source: "live" };
  } catch (err) {
    console.error("[newsapi] search falling back to mock:", err);
    return { articles: mockSearch(query), source: "mock" };
  }
}

const STOPWORDS = new Set([
  "what", "is", "are", "the", "a", "an", "in", "on", "at", "of", "to", "for",
  "happening", "happened", "going", "whats", "what's", "news", "latest",
  "update", "updates", "about", "tell", "me", "show", "any", "now", "today",
  "currently", "with", "and", "or", "how", "do", "does", "did",
]);

/**
 * Build a NewsAPI `/everything` query from a free-text question. Keeps the
 * detected country name as a quoted phrase and ORs in remaining keywords.
 */
function buildSearchQuery(query: string, countryName?: string): string {
  const cleaned = query
    .toLowerCase()
    .replace(/[?.!,]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOPWORDS.has(w));

  // Remove words that are part of the detected country name to avoid dupes.
  const countryWords = new Set((countryName ?? "").toLowerCase().split(/\s+/));
  const keywords = [...new Set(cleaned.filter((w) => !countryWords.has(w)))];

  if (countryName) {
    const tail = keywords.length ? ` AND (${keywords.join(" OR ")})` : "";
    return `"${countryName}"${tail}`;
  }
  return keywords.length ? keywords.join(" OR ") : query;
}

/** Mock search: detect a country in the query and bias results to it. */
function mockSearch(query: string): Article[] {
  const target = detectCountry(query);
  const pool = CATEGORIES.flatMap((c) => generateMockArticles(c.id, 0, 20));
  if (!target) return pool.slice(0, 40);
  const local = pool.filter((a) => a.countryCode === target.code);
  // Ensure at least a few results for the queried country.
  if (local.length >= 6) return local;
  const extra = generateMockArticles("breaking", 0, 12).map((a) => ({
    ...a,
    countryCode: target.code,
    countryName: target.name,
    lat: target.lat,
    lng: target.lng,
    title: a.title.replace(/—.*$/, `— ${target.name}`),
  }));
  return [...local, ...extra];
}
