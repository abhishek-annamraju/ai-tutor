# Biotech & Drug Discovery program

A second program alongside AI & Machine Learning: 19 tracks, 162 subdomains, 1,900 topics. Every row of
`data/biotech-curriculum.csv` is a lesson at `/learn/bio-<id>-<title>`; the program's front page is `/biotech`.

## Editing or adding topics

1. Edit `data/biotech-curriculum.csv` (`ID,Track,Subdomain,Topic,Details`).
2. Run `node scripts/build-biotech-index.mjs`.
3. Run `npm test`. It fails if a row is missing, the index is stale, or any text wouldn't be shown.

**Details format:** labelled paragraphs that open with `Idea:` and close with `Remember:`. Each label in
between becomes one step of the lesson. `Think of it like:` is also used for the opening guess. Anything
above a `--- Simple version ---` line is shown as "Original study notes".

**Keep IDs and titles stable once live.** Both are part of the slug that learners' progress is saved under.

## How a lesson is built

- Quiz questions are generated from the curriculum itself (`lib/biotech/quiz.ts`): wrong options are real
  lines from neighbouring topics, so nothing is made up.
- Labs (`lib/biotech/labs.ts`, `components/biotech/Labs.tsx`) are attached by topic id in `LAB_BY_TOPIC`.
- Only ids and titles ship to the browser (`data/biotech-index.json`). Lesson text stays on the server.
- Progress, colony, credits and cloud sync use the same stores as every other lesson.

## Choosing a program

After picking a planet, learners are asked what they want to learn (`components/onboarding/ProgramGate.tsx`),
and the nav, home page, colony areas and tour then show only that program. The nav switch reopens the question.
Opening a page that belongs to a program selects it (`programForPath` in `lib/programs.ts`), so add new
top-level routes there. The choice is stored on the device (`lib/program-store.ts`); progress in both is kept.
