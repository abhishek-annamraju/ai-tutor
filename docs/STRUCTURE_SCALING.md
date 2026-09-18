# Structure scaling — subdomains as structures, topics as parts (design context)

Context for a **future** phase (not yet built). Captures the agreed model so implementation can pick
it up later. The immediate, shipped change is the per-concept mastery breakdown (see "Shipped" below).

## The model

- **1 subdomain → 1 structure.** Today the colony shows 12 hand-placed structures (the 12 curated
  concepts). At full scale, each curriculum **subdomain** becomes its own structure. ~100 subdomains →
  ~100 structures. These live in the **World map's district drill-in**, not all on the Home colony
  (Home stays a curated highlight of the core concepts).
- **A structure builds in parts, one per topic.** A subdomain with N topics has an N-part structure.
  Mastering one topic raises **one part**, not the whole building. Example: Linear Algebra with 15
  topics → a 15-part structure; finishing "matrices" raises the first part only.
- **Built fraction = topics mastered / topics in subdomain.** The structure renders partial
  construction (`k / N` parts) rather than the current discrete 0→3 stages.

## Data we already have

- `lib/curriculum.ts` → `getCurriculum()` gives 1,760 rows across 18 tracks, each row carrying
  `track` + `subdomain` + `topic` (+ id). Group rows by `track` then `subdomain` to get, per subdomain,
  its ordered topic list and count N. `lib/districts.ts` already groups by track (district); extend the
  same idea one level down to subdomain.
- `lib/concepts.ts` maps the 12 curated concepts to `csvId`s; `csvIdToSlug` (in `lib/districts.ts`)
  links a curriculum row to a real lesson when one exists.

## "A part lights up" = ?

Decision to confirm at build time: a part should light when that topic's **Learn bucket = 100%**
(its own lesson done) — see `masteryBuckets()` in `lib/mastery.ts`. Challenge + Interview then roll up
at the district/subdomain level rather than gating each part. Only the ~12 topics with real lessons
can be mastered today; the rest are "reference" and stay dark until authored, so a structure honestly
shows e.g. "3 / 15 parts".

## What to build (later)

1. **Data**: `getSubdomains()` (or extend `getDistricts()`) → per subdomain `{ id, name, track, topics[],
   builtParts, totalParts }`, with `builtParts` = count of its topics whose Learn bucket is 100.
2. **Parametric structure renderer**: a structure that draws N segments/tiers and reveals
   `builtParts` of them (generalize the iso renderer in `components/home/NivaraColony.tsx`, which today
   hard-codes 0→3 stages). Deterministic placement seeded by index so 100+ need no hand layout.
3. **Placement**: World map district view → subdomain structures; click a part → its topic lesson.
4. Keep it planet-aware (Nivara/Aeris palettes) and performant (one district's structures at a time).

## Shipped now (phase A)

Per-concept mastery is shown as three honest buckets — **Learn / Challenge / Interview** — on the topic
page (`components/learn/TopicView.tsx`, `masteryBuckets()` in `lib/mastery.ts`), and a "Finish mastering"
block links the two off-page steps (Challenge = the cluster assessment route `/checkpoint/[cluster]`,
Interview = `/interview/[slug]`). "Checkpoint" wording is surfaced to the learner as **Challenge**.
