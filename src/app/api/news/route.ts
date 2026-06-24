import { NextRequest, NextResponse } from "next/server";
import { getNewsByCategory } from "@/lib/newsapi";
import { aggregateByCountry } from "@/lib/utils";
import { categoryById, type CategoryId, type NewsResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * GET /api/news?category=breaking
 * Returns per-country activity (markers + heatmap source) for a category.
 */
export async function GET(req: NextRequest) {
  const param = req.nextUrl.searchParams.get("category") ?? "breaking";
  const category: CategoryId = categoryById(param)?.id ?? "breaking";

  const { articles, source } = await getNewsByCategory(category);
  const countries = aggregateByCountry(articles);

  const body: NewsResponse = {
    category,
    countries,
    totalArticles: articles.length,
    generatedAt: new Date().toISOString(),
    source,
  };

  return NextResponse.json(body);
}
