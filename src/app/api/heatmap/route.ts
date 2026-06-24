import { NextRequest, NextResponse } from "next/server";
import { getNewsByCategory } from "@/lib/newsapi";
import { aggregateByCountry } from "@/lib/utils";
import { CATEGORIES, categoryById, type CategoryId, type HeatmapResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/heatmap?category=all
 * Aggregates news activity into normalized heat points. `all` blends every
 * category to show overall global activity.
 */
export async function GET(req: NextRequest) {
  const param = req.nextUrl.searchParams.get("category") ?? "all";

  let articles;
  let source: "live" | "mock" = "mock";

  if (param === "all") {
    const results = await Promise.all(
      CATEGORIES.map((c) => getNewsByCategory(c.id))
    );
    articles = results.flatMap((r) => r.articles);
    source = results.every((r) => r.source === "live") ? "live" : results.some((r) => r.source === "live") ? "live" : "mock";
  } else {
    const category: CategoryId = categoryById(param)?.id ?? "breaking";
    const r = await getNewsByCategory(category);
    articles = r.articles;
    source = r.source;
  }

  const countries = aggregateByCountry(articles);
  const body: HeatmapResponse = {
    points: countries.map((c) => ({
      lat: c.lat,
      lng: c.lng,
      intensity: c.intensity,
      countryName: c.countryName,
      count: c.count,
    })),
    generatedAt: new Date().toISOString(),
    source,
  };

  return NextResponse.json(body);
}
