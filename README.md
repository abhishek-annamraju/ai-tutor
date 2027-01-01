# Learning Lab — an interactive ML/DL/AI learning engine

**V0.** A base version of an interactive learning product built on top of a 1,760-topic
ML/DL/AI curriculum (`data/curriculum.csv`). Instead of rendering that curriculum as a static
reference, 12 foundational concepts get the full treatment: context → intuition → an interactive,
hand-built visualization → an AI tutor grounded in that concept → real-world application →
checkpoint quiz. The rest of the curriculum is browsable in the **Library**.

## What's in V0

- **`/learn`** — 12 concepts (Vectors, Matrices, Dot Product, Derivatives, Probability
  Distributions, Loss Functions, Gradient Descent, Linear Regression, Classification,
  Overfitting, Neural Networks, Backpropagation), grouped into 3 clusters. Each concept page runs
  Context → Learn (progressive-disclosure layers) → a bespoke interactive visualization (real
  computed math — actual gradient descent steps, actual least-squares fits, actual softmax/ReLU
  forward passes — not canned animations) → an AI tutor chat scoped to that concept → applied
  scenarios → mastery tracking.
- **`/checkpoint/[id]`** — a mixed-question quiz (recall/conceptual/prediction/debugging/
  application) after each of the 3 concept clusters.
- **`/challenge/[id]`** — failure-based learning: reproduce a broken model (an exploding loss from
  too high a learning rate) in the visualization, then diagnose the cause.
- **`/interview/[id]`** — free-text interview practice, graded by Claude against a rubric across
  conceptual understanding, technical accuracy, reasoning, and communication.
- **`/tracks`** — every AI & ML lesson by track. Most are written as short notes in `data/ai-lessons/`
  (see [docs/AI_LESSONS.md](docs/AI_LESSONS.md)).
- **`/library`** — all 1,760 source topics, searchable and filterable by track, with a link to the
  lesson where there is one.
- **Mastery model** — per-concept mastery across 5 dimensions (understanding, visual intuition,
  application, checkpoint score, interview score), stored client-side in `localStorage` (no
  backend/auth in V0), surfaced as progress rings and per-cluster progress bars on the home
  dashboard.

## Stack

Next.js 16 (App Router) + TypeScript + Tailwind CSS v4 + Framer Motion + Zustand (mastery store,
persisted to `localStorage`) + the Claude API (`@anthropic-ai/sdk`) for the tutor and interview
evaluator.

## Running it

```bash
npm install
cp .env.local.example .env.local   # then fill in ANTHROPIC_API_KEY
npm run dev
```

Without `ANTHROPIC_API_KEY` set, everything works except the tutor chat and interview grading,
which will show a clear error instead of a response.

## Deploying (no local machine required)

This is a standard Next.js app (SSG pages + two API routes), so it deploys from GitHub with no
local build step on your end:

1. Push this repo to GitHub (already done for this branch).
2. Import the repo into **Vercel** (Hobby tier is free and is the most natural fit for Next.js —
   confirm this is really what didn't work before reaching for an alternative), **Cloudflare
   Pages**, or **Netlify** — all three support Next.js SSR + API routes on their free tiers.
   Avoid GitHub Pages: it's static-only and can't run `/api/tutor` or `/api/evaluate` without
   exposing the Anthropic API key in the browser.
3. Set `ANTHROPIC_API_KEY` in that platform's project environment variables.
4. Every push to this branch (or a merge to main) triggers a new deploy automatically.

## What's deliberately out of scope for V0

- Only 3 of the 12 concepts (Vectors, Gradient Descent, Linear Regression) are called out as
  "flagship" in `lib/concepts.ts`, but all 12 have a real, working, bespoke interactive
  visualization — none are placeholders.
- Only 1 checkpoint set per cluster, 1 challenge, and 1 interview question are seeded — the data
  shapes (`lib/checkpoints.ts`, `lib/challenges.ts`, `lib/interview.ts`) are built to add more
  without touching the UI.
- No backend, auth, or cross-device sync — mastery lives in the browser's `localStorage`.
- No spaced-repetition/retrieval scheduling, no personalized next-topic recommendation, no
  knowledge graph beyond the static `prereqs` list per concept — all called out as V1/V2 ideas in
  the original product plan.
