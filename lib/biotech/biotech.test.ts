import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import { describe, expect, it } from "vitest";
import { getBiotechContent, getBiotechLesson } from "./lesson";
import { parseDetails, type ParsedDetails } from "@/lib/notes/parse";
import { BIOTECH_SUBDOMAINS, BIOTECH_TOPIC_COUNT, BIOTECH_TRACKS, isBiotechSlug } from "./topics";
import * as labs from "./labs";
import { SUBDOMAINS, findSubTopic } from "@/lib/topics";
import { CONCEPT_ORDER } from "@/lib/concepts";
import { getAiNotes } from "@/lib/ai-notes";
import { TOPIC_LESSONS } from "@/lib/topicLessons";
import { getTutorTopic } from "@/lib/tutor-context";
import { isLearned, nextInTrack } from "@/lib/programs";

const csv = fs.readFileSync(path.join(process.cwd(), "data", "biotech-curriculum.csv"), "utf-8").replace(/^\uFEFF/, "");
const rows = Papa.parse<Record<"ID" | "Track" | "Subdomain" | "Topic" | "Details", string>>(csv, {
  header: true,
  skipEmptyLines: true,
}).data;
const topics = BIOTECH_TRACKS.flatMap((t) => t.topics);
const words = (s: string) => s.replace(/\s+/g, " ").trim();

describe("every CSV row becomes a lesson", () => {
  it("has all 1,900 rows, in order, under the right track and subdomain", () => {
    expect(rows).toHaveLength(1900);
    expect(BIOTECH_TOPIC_COUNT).toBe(1900);
    // Also catches a stale data/biotech-index.json — rerun scripts/build-biotech-index.mjs.
    const fromIndex = BIOTECH_SUBDOMAINS.flatMap((s) => s.topics.map((t) => [t.id, s.track, s.name, t.title].join("|")));
    expect(fromIndex).toEqual(rows.map((r) => [r.ID, r.Track.trim(), r.Subdomain.trim(), r.Topic.trim()].join("|")));
  });

  it("builds a complete lesson for each one", () => {
    for (const t of topics) {
      const l = getBiotechLesson(t.slug)!;
      expect(l.title).toBe(t.title);
      expect(l.content.idea.blocks.length).toBeGreaterThan(0);
      expect(l.content.remember).not.toBe("");
      for (const q of [l.predict, ...l.check]) {
        expect(q.options, t.slug).toHaveLength(3);
        expect(new Set(q.options.map((o) => o.text)).size, t.slug).toBe(3);
        expect(new Set(q.options.map((o) => o.from)).size, t.slug).toBe(3);
        expect(q.answer).toBeGreaterThanOrEqual(0);
      }
      expect(l.predict.options[l.predict.answer].from).toBe(t.title);
      expect(l.check[0].options[l.check[0].answer].text).toBe(l.content.remember);
      // The first question's feedback must not give away the second.
      expect(l.check[0].options.map((o) => o.text), t.slug).not.toContain(l.check[1].quote);
    }
  });

  it("drops none of the written text", () => {
    const rebuild = (p: ParsedDetails) =>
      words(
        [p.notes && `${p.notes} --- Simple version ---`, ...[p.idea, ...p.sections].map((s) => `${s.label}: ${s.raw}`), `Remember: ${p.remember}`]
          .filter(Boolean)
          .join("\n")
      );
    const strip = (s: string) => words(s).replace(/ /g, "");
    for (const r of rows) {
      const p = getBiotechContent().get(Number(r.ID))!;
      expect(rebuild(p), r.ID).toBe(words(r.Details));
      // …and what the page renders (blocks) carries the same characters, minus the list markers.
      for (const s of [p.idea, ...p.sections]) {
        const shown = s.blocks.map((b) => (b.kind === "text" ? b.text : b.items.join(" "))).join(" ");
        const source = s.raw.split("\n").map((l) => l.replace(/^\s*(-|\d+[.)])\s+/, "")).join(" ");
        expect(strip(shown), r.ID).toBe(strip(source));
      }
    }
  });

  it("spreads the right answers across all three positions", () => {
    for (const pick of [0, 1, 2]) {
      const n = topics.map((t) => getBiotechLesson(t.slug)!).filter((l) => l.check[0].answer === pick).length;
      expect(n / topics.length).toBeGreaterThan(0.28);
      expect(n / topics.length).toBeLessThan(0.39);
    }
  });

  it("rejects text that doesn't follow the format instead of losing it", () => {
    expect(() => parseDetails("stray line\nIdea: x\nRemember: y")).toThrow();
    expect(() => parseDetails("Idea: x")).toThrow();
  });
});

describe("fits alongside the AI & ML program", () => {
  it("adds no slug that collides with an existing lesson", () => {
    const existing = new Set<string>([...CONCEPT_ORDER, ...Object.keys(TOPIC_LESSONS)]);
    expect(topics.filter((t) => existing.has(t.slug))).toEqual([]);
    expect([...existing].filter(isBiotechSlug)).toEqual([]);
    expect(new Set(topics.map((t) => t.slug)).size).toBe(1900);
  });

  it("keeps track names and subdomain credit keys unique", () => {
    const bio = new Set(BIOTECH_TRACKS.map((t) => t.name));
    const ml = SUBDOMAINS.filter((s) => !bio.has(s.track));
    expect(new Set(ml.map((s) => s.track)).size).toBe(13);
    expect(new Set(BIOTECH_SUBDOMAINS.map((s) => s.slug)).size).toBe(162);
    expect(ml.filter((s) => BIOTECH_SUBDOMAINS.some((b) => b.slug === s.slug))).toEqual([]);
  });

  it("grounds the tutor on every lesson in the app", () => {
    for (const slug of [...CONCEPT_ORDER, ...Object.keys(TOPIC_LESSONS), ...getAiNotes().keys(), ...topics.map((t) => t.slug)]) {
      expect(getTutorTopic(slug)?.context.length ?? 0, slug).toBeGreaterThan(80);
    }
    expect(getTutorTopic("not-a-topic")).toBeUndefined();
    expect(getTutorTopic(topics[0].slug)?.rules).toContain("doctor");
  });

  it("finds the next unlearned topic in a track", () => {
    const { name, topics: list } = BIOTECH_TRACKS[0];
    expect(nextInTrack(name, {})?.slug).toBe(list[0].slug);
    const done = { understanding: 100, visualIntuition: 100, application: 100, checkpoint: 0, interview: 0, overall: 65 };
    expect(isLearned({ [list[0].slug]: done }, list[0].slug)).toBe(true);
    expect(nextInTrack(name, { [list[0].slug]: done })?.slug).toBe(list[1].slug);
    // Jumping into the middle carries on from there, and wraps back to what was skipped at the end.
    const at = (i: number) => ({ [list[i].slug]: done });
    expect(nextInTrack(name, at(40), list[40].slug)?.slug).toBe(list[41].slug);
    expect(nextInTrack(name, at(99), list[99].slug)?.slug).toBe(list[0].slug);
    expect(findSubTopic(list[0].slug)?.subdomain.track).toBe(name);
  });
});

describe("labs agree with the lessons they sit in", () => {
  it("attaches only to topics that exist", () => {
    const ids = new Set(topics.map((t) => t.id));
    expect(Object.keys(labs.LAB_BY_TOPIC).filter((id) => !ids.has(Number(id)))).toEqual([]);
  });

  it("genetic code: 61 codons for amino acids, 3 stops, UUU = Phe (topic 503)", () => {
    const all = [..."UCAG"].flatMap((a) => [..."UCAG"].flatMap((b) => [..."UCAG"].map((c) => labs.codonToAmino(a + b + c))));
    expect(all.filter((a) => a === "Stop")).toHaveLength(3);
    expect(new Set(all).size).toBe(21);
    expect(labs.codonToAmino("UUU")).toBe("Phe");
    expect(labs.translate("ATGGAGTAA")).toEqual(["Met", "Glu", "Stop"]);
    expect(labs.mutationEffect("ATGGAG", "ATGGTG")).toBe("missense"); // sickle cell, Glu → Val
    expect(labs.mutationEffect("ATGGAG", "ATGGAA")).toBe("silent");
    expect(labs.mutationEffect("ATGGAGAAA", "ATGTAGAAA")).toBe("nonsense");
  });

  it("PCR: 30 rounds ≈ a billion, 3 rounds = 8× (topics 1023, 1024)", () => {
    expect(labs.pcrCopies(1, 30)).toBeCloseTo(1.0737e9, -6);
    expect(labs.pcrCt(100, 1e9) - labs.pcrCt(800, 1e9)).toBeCloseTo(3);
  });

  it("binding: half filled at Kd, 90% at 9 × Kd (topic 166)", () => {
    expect(labs.occupancy(5, 5)).toBe(0.5);
    expect(labs.occupancy(45, 5)).toBeCloseTo(0.9);
  });

  it("PK: level halves every half-life once absorbed, including when ka ≈ ke", () => {
    const p = { dose: 400, interval: 8, halfLife: 6, doses: 1 };
    expect(labs.drugLevel(30, p) / labs.drugLevel(24, p)).toBeCloseTo(0.5, 2);
    expect(Number.isFinite(labs.drugLevel(3, { ...p, halfLife: Math.LN2 / 1.2 }))).toBe(true);
  });

  it("screening: 1 in 1,000 with a 99% test gives 9% (topic 1539), 10% with a 90% test gives half (709)", () => {
    const rare = labs.screen(100_000, 0.001, 0.99, 0.99);
    expect(rare.caught).toBeCloseTo(99);
    expect(rare.falseAlarms).toBeCloseTo(999);
    expect(rare.ppv).toBeCloseTo(0.09, 2);
    expect(labs.screen(1000, 0.1, 0.9, 0.9).ppv).toBeCloseTo(0.5);
  });

  it("SIR: b 0.3, g 0.1 → 67% threshold, ~94% infected, no wave once immune (topic 1494)", () => {
    expect(labs.herdThreshold(3)).toBeCloseTo(0.667, 3);
    expect(labs.sir(0.3, 0.1, 0, 400).at(-1)!.r).toBeCloseTo(0.94, 2);
    const immune = labs.sir(0.3, 0.1, 0.7, 200);
    expect(Math.max(...immune.map((p) => p.i))).toBe(immune[0].i);
  });

  it("study size: d = 1, 0.5, 0.2 → 16, 64, 400 (topic 1006)", () => {
    expect([1, 0.5, 0.2].map(labs.perGroup)).toEqual([16, 64, 400]);
  });

  it("Hardy–Weinberg: q = 0.1 → 81 / 18 / 1% (topic 19)", () => {
    const { AA, Aa, aa } = labs.hardyWeinberg(0.1);
    expect([AA, Aa, aa].map((x) => Math.round(x * 100))).toEqual([81, 18, 1]);
  });
});

describe("everything is free", () => {
  it("opens every topic that has a lesson, and marks the rest as not written", () => {
    const written = new Set<string>([...CONCEPT_ORDER, ...Object.keys(TOPIC_LESSONS), ...getAiNotes().keys(), ...topics.map((t) => t.slug)]);
    const wrong = SUBDOMAINS.flatMap((s) => s.topics).filter((t) => t.hasLesson !== written.has(t.slug));
    expect(wrong.map((t) => t.slug)).toEqual([]);
  });
});
