import { NextRequest, NextResponse } from "next/server";
import { summarizeArticles } from "@/lib/openai";
import type { Article } from "@/lib/types";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * POST /api/summarize
 * body: { context: string, articles: Article[] }
 * Returns an AI-generated brief for a cluster of articles (e.g. one country).
 */
export async function POST(req: NextRequest) {
  let context = "News update";
  let articles: Article[] = [];

  try {
    const body = await req.json();
    context = String(body?.context ?? "News update");
    articles = Array.isArray(body?.articles) ? body.articles : [];
  } catch {
    return NextResponse.json({ error: "Invalid body" }, { status: 400 });
  }

  const result = await summarizeArticles(articles, context);
  return NextResponse.json(result);
}
