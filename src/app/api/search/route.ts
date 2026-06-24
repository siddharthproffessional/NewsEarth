import { NextRequest, NextResponse } from "next/server";
import { searchNews } from "@/lib/newsapi";
import { answerQuestion } from "@/lib/openai";
import { aggregateByCountry } from "@/lib/utils";
import type { SearchResponse } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/search   body: { query: string }
 * Natural-language search ("What is happening in Dubai?"):
 *  1. pull matching articles from NewsAPI (or mock),
 *  2. geocode + aggregate to countries (for globe focus),
 *  3. ask OpenAI to answer the question grounded in those articles.
 */
export async function POST(req: NextRequest) {
  let query = "";
  try {
    const body = await req.json();
    query = String(body?.query ?? "").trim();
  } catch {
    /* ignore */
  }

  if (!query) {
    return NextResponse.json({ error: "Missing query" }, { status: 400 });
  }

  const { articles, source } = await searchNews(query);
  const countries = aggregateByCountry(articles);
  const { answer } = await answerQuestion(query, articles);

  const body: SearchResponse = {
    query,
    answer,
    countries,
    articles: articles.slice(0, 24),
    source,
  };

  return NextResponse.json(body);
}
