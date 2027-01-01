import fs from "node:fs";
import { describe, expect, it } from "vitest";
import { getAiNotes, getAiNotesLesson } from "./ai-notes";
import { CHECKPOINTS } from "./checkpoints";
import { CONCEPT_ORDER } from "./concepts";
import { INTERVIEW_QUIZZES } from "./interview";
import { TRACKS, trackOfSlug } from "./programs";
import { findSubTopic } from "./topics";
import { TOPIC_LESSONS } from "./topicLessons";
import { kebab } from "./biotech/topics";

const notes = getAiNotes();
/** Share of questions whose right answer sits at each position. */
const spread = (answers: number[], i: number) => answers.filter((a) => a === i).length / answers.length;

describe("AI & ML lessons written as notes", () => {
  it("cover real topics only, in the file named after their track", () => {
    for (const file of fs.readdirSync("data/ai-lessons").filter((f) => f.endsWith(".md"))) {
      for (const [, slug] of fs.readFileSync(`data/ai-lessons/${file}`, "utf-8").matchAll(/^## (\S+)/gm)) {
        expect(findSubTopic(slug), slug).toBeDefined();
        expect(`${kebab(trackOfSlug(slug)!.name)}.md`, slug).toBe(file);
      }
    }
  });

  it("never duplicate a lesson that already exists", () => {
    const existing = new Set<string>([...CONCEPT_ORDER, ...Object.keys(TOPIC_LESSONS)]);
    expect([...notes.keys()].filter((s) => existing.has(s))).toEqual([]);
  });

  it("are complete: an idea, something to uncover, a short line to remember, and working questions", () => {
    for (const [slug, { content }] of notes) {
      expect(content.sections.length, slug).toBeGreaterThanOrEqual(2);
      expect(content.sections.every((s) => s.blocks.length > 0), slug).toBe(true);
      expect(content.remember.length, slug).toBeLessThanOrEqual(75);
      const l = getAiNotesLesson(slug)!;
      for (const q of [l.predict, ...l.check]) {
        expect(new Set(q.options.map((o) => o.text)).size, slug).toBe(3);
        expect(new Set(q.options.map((o) => o.from)).size, slug).toBe(3);
      }
    }
  });

  it("have a distinct line to remember and a distinct picture, so questions have one right answer", () => {
    for (const pick of [(c: { remember: string }) => c.remember, (c: { analogy?: string }) => c.analogy]) {
      const lines = [...notes.values()].map((n) => pick(n.content)).filter(Boolean);
      expect(lines.filter((l, i) => lines.indexOf(l) !== i)).toEqual([]);
    }
  });

  it("only attach visualizations that exist", () => {
    const kinds = new Set([...fs.readFileSync("components/visualizations/TopicViz.tsx", "utf-8").matchAll(/case "(\w+)":/g)].map((m) => m[1]));
    for (const [slug, { viz }] of notes) if (viz) expect(kinds.has(viz.kind), `${slug}: ${viz.kind}`).toBe(true);
  });
});

describe("right answers aren't always the first option", () => {
  it.each([
    ["lesson guesses", Object.values(TOPIC_LESSONS).flatMap((l) => (l.predict ? [l.predict.correctIndex] : []))],
    ["lesson missions", Object.values(TOPIC_LESSONS).flatMap((l) => (l.missionChallenge ? [l.missionChallenge.options.findIndex((o) => o.correct)] : []))],
    ["interview rounds", INTERVIEW_QUIZZES.flatMap((q) => q.questions.map((x) => x.correctIndex))],
    ["checkpoints", CHECKPOINTS.flatMap((c) => c.questions.map((x) => x.correctIndex))],
  ])("%s", (_, answers) => {
    expect(Math.min(...answers)).toBeGreaterThanOrEqual(0);
    // A handful of questions can bunch up by chance, so small sets get more room.
    expect(spread(answers, 0)).toBeLessThan(answers.length < 30 ? 0.65 : 0.5);
  });
});

it("every track has a page of its own", () => {
  for (const tracks of Object.values(TRACKS)) expect(new Set(tracks.map((t) => t.slug)).size).toBe(tracks.length);
});
