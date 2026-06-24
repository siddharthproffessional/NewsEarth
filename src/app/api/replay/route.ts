import { NextRequest, NextResponse } from "next/server";
import { hasNewsKey } from "@/lib/newsapi";
import { generateMockArticles } from "@/lib/mock";
import { aggregateByCountry } from "@/lib/utils";
import { categoryById, type CategoryId, type ReplayFrame, type ReplayResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/replay?category=breaking&days=7
 *
 * Builds an "Earth Replay" timeline of the last N days. NewsAPI's free tier
 * does not allow date-ranged historical top-headlines, so historical frames
 * are generated deterministically from our mock engine; today's frame uses
 * live data when a key is present (handled client-side by the live /api/news).
 * This keeps the replay rich and stable regardless of plan.
 */
export async function GET(req: NextRequest) {
  const param = req.nextUrl.searchParams.get("category") ?? "breaking";
  const category: CategoryId = categoryById(param)?.id ?? "breaking";
  const days = Math.min(14, Math.max(2, Number(req.nextUrl.searchParams.get("days")) || 7));

  const now = Date.now();
  const frames: ReplayFrame[] = [];

  for (let offset = days - 1; offset >= 0; offset--) {
    const articles = generateMockArticles(category, offset, 50);
    const countries = aggregateByCountry(articles);
    const dateMs = now - offset * 24 * 60 * 60 * 1000;
    const date = new Date(dateMs).toISOString().slice(0, 10);
    frames.push({
      date,
      label: offset === 0 ? "Today" : offset === 1 ? "Yesterday" : `${offset} days ago`,
      countries,
      totalArticles: articles.length,
    });
  }

  const body: ReplayResponse = {
    frames,
    source: hasNewsKey() ? "live" : "mock",
  };

  return NextResponse.json(body);
}
