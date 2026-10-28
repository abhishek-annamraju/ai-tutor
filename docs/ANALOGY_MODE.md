# "Explain it my way" — analogy mode

Learners can view every **Mathematics for ML & DL** concept (60 topics) through a familiar world —
🍳 Kitchen, 🚗 Driving, or 🏏 Cricket — alongside the real definition. Scope is limited to that track.

## What the learner sees
- A **world toggle** (Off / Kitchen / Driving / Cricket) on each Math topic page and on `/learn`.
  The choice is saved per-browser (localStorage, guarded — works if storage is unavailable). Default **Off**.
- When a world is on, an **analogy card** with four parts: *In your world* (the analogy),
  *What it really is* (the precise definition), *Where this analogy breaks* (mandatory), and a
  *Quick check* (2 MCQs that test the **real** concept, instant feedback). Completing the quick check
  bumps the topic's mastery, so it counts toward colony progress like a lesson.
- The **AI tutor (Niv)** picks up the selected world: follow-up answers use that world and always tie
  back to the real concept and its limits.
- A **"🚩 This analogy doesn't fit"** button records feedback.

## Where the content lives
- `data/analogies.json` — a static file of **180 entries** (60 topics × 3 worlds). Each entry:
  `{ topicId, world, analogy, definition, breaks, quiz: [2 × {q, options, answer, explanation}], reviewed, source }`.
  Everything ships with `reviewed: false` and `source: "ai-generated"`, and cards show an
  **"AI-generated analogy"** label until reviewed.
- Loader + scope gate: `lib/analogy/analogies.ts` (`getAnalogy`, `hasAnalogy`, `ANALOGY_TOPICS`).

## Reviewing / editing cards
Open **`/review/analogies`** (noindex). It lists every card by topic and world. You can:
- edit the three prose fields and tick **Reviewed**;
- filter by subdomain or to unreviewed only;
- click **⬇ Export JSON** to download the merged `analogies.json`.

Review edits are kept in a **localStorage overlay** in your browser (the content is a static file a web
page can't write back to). To make edits permanent: edit/mark in `/review/analogies`, click
**Export JSON**, and replace `data/analogies.json` in the repo with the download, then commit.
Quiz questions are shown read-only there — edit those directly in `data/analogies.json`.

## Feedback storage
`lib/analogy/feedback.ts` always logs "doesn't fit" feedback to **localStorage**
(`learning-lab-analogy-feedback`). If Supabase is configured it **also** inserts into an
`analogy_feedback` table (best-effort). To enable the server-side copy, run this in Supabase:

```sql
create table if not exists public.analogy_feedback (
  id         uuid primary key default gen_random_uuid(),
  topic_id   text not null,
  world      text not null,
  comment    text,
  created_at timestamptz not null default now()
);
alter table public.analogy_feedback enable row level security;
-- Allow anyone (incl. anonymous) to submit feedback; no one can read it back from the client.
drop policy if exists "analogy_feedback_insert" on public.analogy_feedback;
create policy "analogy_feedback_insert" on public.analogy_feedback for insert with check (true);
```

Without Supabase, feedback stays in the browser log only (read it via the dev console:
`JSON.parse(localStorage["learning-lab-analogy-feedback"])`).

## Regenerating the content
The authored source is `scratchpad/gen_analogies.py` (not committed). Running it emits the JSON; the
committed file is `data/analogies.json`.
