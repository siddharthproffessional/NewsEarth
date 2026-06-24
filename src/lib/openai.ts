// ---------------------------------------------------------------------------
// OpenAI helpers for (a) summarizing a cluster of articles and (b) answering
// natural-language search questions like "What is happening in Dubai?".
// Gracefully degrades to a deterministic local summary when no key is set.
// ---------------------------------------------------------------------------

import OpenAI from "openai";
import type { Article, SummaryResponse } from "./types";

export function hasOpenAIKey(): boolean {
  return Boolean(process.env.OPENAI_API_KEY);
}

function client(): OpenAI {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

const MODEL = process.env.OPENAI_MODEL || "gpt-4o-mini";

function condense(articles: Article[], limit = 12): string {
  return articles
    .slice(0, limit)
    .map((a, i) => `${i + 1}. [${a.source}] ${a.title}${a.description ? ` — ${a.description}` : ""}`)
    .join("\n");
}

/** Summarize a set of articles (e.g. all news for one country) into a brief. */
export async function summarizeArticles(
  articles: Article[],
  context: string
): Promise<SummaryResponse> {
  if (articles.length === 0) {
    return { summary: "No recent coverage found.", bullets: [], source: "fallback" };
  }

  if (!hasOpenAIKey()) {
    return fallbackSummary(articles, context);
  }

  try {
    const completion = await client().chat.completions.create({
      model: MODEL,
      temperature: 0.3,
      messages: [
        {
          role: "system",
          content:
            "You are a concise news editor. Given a list of headlines, write a 2-3 sentence neutral summary of the overall situation, then 3 short bullet points of the key developments. Respond as JSON: {\"summary\": string, \"bullets\": string[]}.",
        },
        {
          role: "user",
          content: `Context: ${context}\n\nHeadlines:\n${condense(articles)}`,
        },
      ],
      response_format: { type: "json_object" },
    });

    const raw = completion.choices[0]?.message?.content ?? "{}";
    const parsed = JSON.parse(raw) as { summary?: string; bullets?: string[] };
    return {
      summary: parsed.summary?.trim() || fallbackSummary(articles, context).summary,
      bullets: Array.isArray(parsed.bullets) ? parsed.bullets.slice(0, 5) : [],
      source: "openai",
    };
  } catch (err) {
    console.error("[openai] summarize falling back:", err);
    return fallbackSummary(articles, context);
  }
}

/** Answer a natural-language question grounded in the provided articles. */
export async function answerQuestion(
  question: string,
  articles: Article[]
): Promise<{ answer: string; source: "openai" | "fallback" }> {
  if (!hasOpenAIKey()) {
    return { answer: fallbackAnswer(question, articles), source: "fallback" };
  }
  try {
    const completion = await client().chat.completions.create({
      model: MODEL,
      temperature: 0.4,
      messages: [
        {
          role: "system",
          content:
            "You are NewsEarth's assistant. Answer the user's question in 3-4 sentences using ONLY the provided headlines as evidence. Be specific and neutral. If the headlines don't cover it, say coverage is limited.",
        },
        {
          role: "user",
          content: `Question: ${question}\n\nRelevant headlines:\n${condense(articles, 16)}`,
        },
      ],
    });
    const answer = completion.choices[0]?.message?.content?.trim();
    return { answer: answer || fallbackAnswer(question, articles), source: "openai" };
  } catch (err) {
    console.error("[openai] answer falling back:", err);
    return { answer: fallbackAnswer(question, articles), source: "fallback" };
  }
}

function fallbackSummary(articles: Article[], context: string): SummaryResponse {
  const top = articles.slice(0, 3);
  const sources = [...new Set(articles.map((a) => a.source))].slice(0, 3).join(", ");
  return {
    summary: `${context}: ${articles.length} recent reports across ${sources || "multiple outlets"}. Leading story: "${top[0]?.title}".`,
    bullets: top.map((a) => a.title),
    source: "fallback",
  };
}

function fallbackAnswer(question: string, articles: Article[]): string {
  if (articles.length === 0) {
    return `I couldn't find recent coverage related to "${question}".`;
  }
  const top = articles.slice(0, 3).map((a) => `• ${a.title}`).join("\n");
  return `Based on ${articles.length} recent reports, here's what's surfacing:\n${top}`;
}
