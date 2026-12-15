# InvestoDash

InvestoDash is an AI-powered deal OS for angel investors: a persistent CRM plus Claude-driven diligence workspace for managing startup deal flow (built for the Codex Creator Challenge).

## Features

- **Pitch deck intake** — upload PDF or PPTX decks; text is extracted client-side before analysis
- **AI diligence** — structured VC-style reports with thesis fit scoring and web research context
- **Pipeline** — Kanban board from Inbox through Invested
- **Deal room** — notes, files, activity timeline, and re-run analysis per deal
- **Compare** — side-by-side scoring across 2–4 deals (pipeline CTA, deal room **Compare deals**, **Copy share link**, or `/compare?deals=id1,id2`)
- **Export** — download diligence reports as PDF

## Stack

Next.js 14 (App Router), TypeScript, Supabase (auth + Postgres + storage), Tailwind CSS, shadcn/ui, Recharts, jsPDF.

## Quick start (demo, no Supabase)

1. Install dependencies: `pnpm install`
2. Copy env: `cp .env.example .env.local`
3. Enable internal demo login: set `ENABLE_INTERNAL_DEMO=true` in `.env.local`
4. Run: `pnpm dev`
5. Open [http://localhost:3000](http://localhost:3000) → **Demo login** → pipeline at `/dashboard`

Without Supabase credentials the app uses seeded mock deals and in-memory usage limits (3 free analyses). Heuristic analysis runs when `ANTHROPIC_API_KEY` is not set.

## Full setup (Supabase + Claude)

Set in `.env.local`:

| Variable | Purpose |
| -------- | ------- |
| `NEXT_PUBLIC_SUPABASE_URL` | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Supabase anon key |
| `ANTHROPIC_API_KEY` | Claude API key (server-only) |
| `ANTHROPIC_MODEL` | e.g. `claude-sonnet-4-20250514` |
| `ENABLE_INTERNAL_DEMO` | `true` to show demo login on `/login` |
| `NEXT_PUBLIC_SITE_URL` | Canonical site URL for Open Graph / Twitter cards (defaults to production) |

Apply migrations in `supabase/migrations/` to your Supabase project.

## Scripts

```bash
pnpm dev              # development server
pnpm build            # production build
pnpm lint             # ESLint
pnpm check:navigation # guardrails for pipeline vs compare routing
```

## Architecture notes

- Feature modules live under `src/features/` (auth, deals, analysis)
- Server-only AI calls in `src/features/analysis/server/`
- Shared types and data loaders in `src/lib/`

See `AGENTS.md` for contributor conventions.