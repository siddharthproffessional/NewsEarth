# 🌍 NewsEarth

A futuristic **3D news platform**. World headlines are mapped onto a rotating Earth — glowing markers light up countries where news is breaking, click one to read the stories and an AI-generated summary, switch categories, ask questions in plain English ("What is happening in Dubai?"), toggle a global activity **heatmap**, and **replay** the news of the past week.

Built with **Next.js 15 (App Router) · TypeScript · TailwindCSS · Three.js / React Three Fiber · NewsAPI · OpenAI**.

> **Runs with zero API keys.** Without keys the app serves realistic, deterministic mock data so you can develop the UI and 3D globe immediately. Add keys to go live.

> ### ⚠️ Heads-up about NewsAPI's free tier
> The free **Developer** plan has two hard limits that shape this app:
> 1. **~100 requests/day** — so the globe polls a curated set of ~14 countries per category and caches each response for 30 minutes (`revalidate: 1800`). If you exceed the quota, NewsAPI returns `rateLimited` and the app **gracefully falls back to demo data**.
> 2. **localhost only** — the free plan rejects requests from deployed servers, so **on Vercel the live calls fail and the app serves demo data**. For real live news in production you need a paid NewsAPI plan (or swap in another provider in `lib/newsapi.ts`).
>
> The app is built so none of this breaks the experience — it always renders a full, good-looking globe.

---

## ✨ Features

| # | Feature | Where |
|---|---------|-------|
| 1 | Rotating 3D Earth with atmosphere glow + starfield | `components/earth/` |
| 2 | Glowing, pulsing markers sized by news intensity | `components/earth/Markers.tsx` |
| 3 | Click a marker → slide-in news card with AI summary | `components/ui/NewsCard.tsx` |
| 4 | Categories: Breaking, Technology, Business, Sports, Entertainment | `lib/types.ts` |
| 5 | Natural-language search powered by OpenAI | `components/ui/SearchBox.tsx`, `api/search` |
| 6 | News activity **heatmap** (green → amber → red) | `components/earth/HeatLayer.tsx`, `api/heatmap` |
| 7 | **Earth Replay** timeline of the last 7 days | `app/replay`, `api/replay` |
| 8 | Dark, futuristic, fully responsive theme | `globals.css`, `tailwind.config.ts` |

---

## 🚀 Quick start

```bash
# 1. install
npm install

# 2. (optional) add API keys
cp .env.local.example .env.local
#   NEWS_API_KEY=...      https://newsapi.org/register
#   OPENAI_API_KEY=...    https://platform.openai.com/api-keys

# 3. run
npm run dev
# open http://localhost:3000
```

No keys? It just works with mock data — you'll see a `DEMO DATA` badge in the corner.

---

## 🗂 Project structure

```
src/
├── app/
│   ├── layout.tsx                 # Root layout, fonts, navbar
│   ├── page.tsx                   # Home — the live globe
│   ├── globals.css                # Theme + custom scrollbar/slider
│   ├── loading.tsx / not-found.tsx
│   ├── category/[slug]/page.tsx   # Globe filtered to one category
│   ├── replay/page.tsx            # Earth Replay timeline
│   └── api/
│       ├── news/route.ts          # GET per-category country activity
│       ├── search/route.ts        # POST natural-language search + AI answer
│       ├── summarize/route.ts     # POST AI summary of an article cluster
│       ├── heatmap/route.ts       # GET aggregated heat points
│       └── replay/route.ts        # GET multi-day timeline frames
├── components/
│   ├── earth/                     # Globe, Atmosphere, Starfield, Markers, HeatLayer, EarthScene
│   ├── ui/                        # Navbar, SearchBox, NewsCard, CategoryFilter, ReplayTimeline, Loader
│   ├── GlobeExplorer.tsx          # Home page client orchestrator
│   └── ReplayExplorer.tsx         # Replay page client orchestrator
└── lib/
    ├── types.ts                   # Domain types + category config
    ├── countries.ts               # Country centroids + geocoding
    ├── geo.ts                     # lat/lng → 3D vector
    ├── newsapi.ts                 # NewsAPI client (+ mock fallback)
    ├── openai.ts                  # AI summaries + Q&A (+ fallback)
    ├── mock.ts                    # Deterministic mock news engine
    └── utils.ts                   # Aggregation + helpers
```

---

## 🔌 How the data flows

1. **`/api/news?category=`** fetches NewsAPI top-headlines, normalizes each article, and **geocodes** it to a country by scanning its text against `lib/countries.ts`.
2. Articles are aggregated per-country into **intensity** (0–1), which drives marker size, glow, and heatmap color.
3. Clicking a marker calls **`/api/summarize`**, which asks OpenAI for a 2–3 sentence brief + bullets.
4. The search box posts to **`/api/search`**, which pulls matching articles and asks OpenAI to answer the question grounded in those headlines, then flies the globe to the most relevant country.
5. **`/api/replay`** returns N daily frames; the timeline scrubs between them.

> NewsAPI's free tier doesn't allow historical date-ranged headlines, so replay's past days use the deterministic mock engine while today uses live data when a key is present.

---

## ☁️ Deploy to Vercel

1. Push this folder to a Git repo.
2. Import it at [vercel.com/new](https://vercel.com/new) — the framework is auto-detected (`vercel.json` included).
3. Add environment variables in **Project → Settings → Environment Variables**:
   - `NEWS_API_KEY`
   - `OPENAI_API_KEY`
   - `OPENAI_MODEL` *(optional, defaults to `gpt-4o-mini`)*
4. Deploy. That's it.

```bash
# or from the CLI
npm i -g vercel
vercel
```

---

## 🛠 Tech notes

- The globe is rendered client-side only (`dynamic(..., { ssr: false })`) since Three.js needs the DOM.
- Earth textures load from the official three.js CDN; the atmosphere is a custom GLSL shader shell.
- All API routes are `runtime = "nodejs"` so they can read server-only env vars; keys never reach the client.
- Everything degrades gracefully: missing NewsAPI → mock news; missing OpenAI → local extractive summaries.

---

Made for exploring the planet, one headline at a time. 🛰
