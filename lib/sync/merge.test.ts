import { describe, it, expect } from "vitest";
import { mergeState, normalizeAppState, emptyAppState, type AppState } from "./merge";
import type { ConceptMastery } from "@/lib/mastery";
import type { CreditTransaction } from "@/lib/credits";

const concept = (p: Partial<ConceptMastery>): ConceptMastery => ({
  understanding: 0,
  visualIntuition: 0,
  application: 0,
  checkpoint: 0,
  interview: 0,
  overall: 0,
  ...p,
});

const tx = (p: Partial<CreditTransaction> & { key: string }): CreditTransaction => ({
  id: p.id ?? p.key,
  kind: "challenge",
  amount: 1,
  label: p.key,
  at: 1000,
  ...p,
});

describe("mergeState — mastery", () => {
  it("takes the element-wise MAX per dimension and recomputes overall", () => {
    const local: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { vectors: concept({ understanding: 80, application: 20 }) }, completions: {} },
    };
    const cloud: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { vectors: concept({ understanding: 40, application: 90, interview: 70 }) }, completions: {} },
    };
    const { mastery } = mergeState(local, cloud);
    expect(mastery.concepts.vectors.understanding).toBe(80);
    expect(mastery.concepts.vectors.application).toBe(90);
    expect(mastery.concepts.vectors.interview).toBe(70);
    // overall recomputed from merged dims (0.25*80 + 0.2*90 + 0.15*70 = 20+18+10.5 = 48.5 -> 49)
    expect(mastery.concepts.vectors.overall).toBe(49);
  });

  it("unions concepts that exist on only one side", () => {
    const local: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { vectors: concept({ understanding: 50 }) }, completions: {} },
    };
    const cloud: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { matrices: concept({ understanding: 30 }) }, completions: {} },
    };
    const { mastery } = mergeState(local, cloud);
    expect(Object.keys(mastery.concepts).sort()).toEqual(["matrices", "vectors"]);
  });

  it("keeps the EARLIEST completion timestamp per slug", () => {
    const local: AppState = { ...emptyAppState(), mastery: { concepts: {}, completions: { vectors: 5000 } } };
    const cloud: AppState = { ...emptyAppState(), mastery: { concepts: {}, completions: { vectors: 2000, matrices: 900 } } };
    const { mastery } = mergeState(local, cloud);
    expect(mastery.completions.vectors).toBe(2000);
    expect(mastery.completions.matrices).toBe(900);
  });

  it("picks the more recently visited concept as lastConceptSlug", () => {
    const local: AppState = {
      ...emptyAppState(),
      mastery: {
        concepts: { vectors: concept({ lastVisited: 100 }), matrices: concept({ lastVisited: 500 }) },
        completions: {},
        lastConceptSlug: "vectors",
      },
    };
    const cloud: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { matrices: concept({ lastVisited: 500 }) }, completions: {}, lastConceptSlug: "matrices" },
    };
    expect(mergeState(local, cloud).mastery.lastConceptSlug).toBe("matrices");
  });
});

describe("mergeState — credits", () => {
  it("unions transactions by idempotency key (no double count) keeping the earliest", () => {
    const local: AppState = {
      ...emptyAppState(),
      credits: {
        transactions: [tx({ key: "challenge:a", at: 5000 }), tx({ key: "subdomain:x", kind: "subdomain", amount: 2, at: 1000 })],
        awarded: { "challenge:a": true, "subdomain:x": true },
        dailyByDate: {},
      },
    };
    const cloud: AppState = {
      ...emptyAppState(),
      credits: {
        transactions: [tx({ key: "challenge:a", at: 2000 }), tx({ key: "interview:y", kind: "interview", at: 3000 })],
        awarded: { "challenge:a": true, "interview:y": true },
        dailyByDate: {},
      },
    };
    const { credits } = mergeState(local, cloud);
    // 3 distinct keys, not 4
    expect(credits.transactions.map((t) => t.key).sort()).toEqual(["challenge:a", "interview:y", "subdomain:x"]);
    // kept the earliest instance of the shared key
    expect(credits.transactions.find((t) => t.key === "challenge:a")!.at).toBe(2000);
    // sorted by time ascending
    expect(credits.transactions.map((t) => t.at)).toEqual([1000, 2000, 3000]);
  });

  it("unions the awarded ledger and distinct dailyByDate slugs", () => {
    const local: AppState = {
      ...emptyAppState(),
      credits: { transactions: [], awarded: { a: true }, dailyByDate: { "2026-01-01": ["x", "y"] } },
    };
    const cloud: AppState = {
      ...emptyAppState(),
      credits: { transactions: [], awarded: { b: true }, dailyByDate: { "2026-01-01": ["y", "z"], "2026-01-02": ["w"] } },
    };
    const { credits } = mergeState(local, cloud);
    expect(credits.awarded).toEqual({ a: true, b: true });
    expect([...credits.dailyByDate["2026-01-01"]].sort()).toEqual(["x", "y", "z"]);
    expect(credits.dailyByDate["2026-01-02"]).toEqual(["w"]);
  });
});

describe("mergeState — planet & tour", () => {
  it("prefers the side that has chosen a planet", () => {
    const local: AppState = { ...emptyAppState(), planet: { planet: "aeris", chosen: true } };
    const cloud: AppState = { ...emptyAppState(), planet: { planet: "nivara", chosen: false } };
    expect(mergeState(local, cloud).planet).toEqual({ planet: "aeris", chosen: true });
  });

  it("lets the account win when both have chosen", () => {
    const local: AppState = { ...emptyAppState(), planet: { planet: "aeris", chosen: true } };
    const cloud: AppState = { ...emptyAppState(), planet: { planet: "nivara", chosen: true } };
    expect(mergeState(local, cloud).planet).toEqual({ planet: "nivara", chosen: true });
  });

  it("ORs the tour-seen flag", () => {
    const local: AppState = { ...emptyAppState(), tour: { seen: false } };
    const cloud: AppState = { ...emptyAppState(), tour: { seen: true } };
    expect(mergeState(local, cloud).tour.seen).toBe(true);
  });
});

describe("mergeState — robustness", () => {
  it("handles null / empty cloud (fresh account) without losing local", () => {
    const local: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { vectors: concept({ understanding: 70 }) }, completions: { vectors: 1000 } },
      tour: { seen: true },
    };
    const merged = mergeState(local, null);
    expect(merged.mastery.concepts.vectors.understanding).toBe(70);
    expect(merged.tour.seen).toBe(true);
  });

  it("normalizes a partial blob to full defaults", () => {
    const n = normalizeAppState({ tour: { seen: true } });
    expect(n.credits.transactions).toEqual([]);
    expect(n.planet).toEqual({ planet: "nivara", chosen: false });
    expect(n.tour.seen).toBe(true);
  });

  it("is idempotent and order-independent for the union rules", () => {
    const a: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { v: concept({ understanding: 80 }) }, completions: { v: 500 } },
      credits: { transactions: [tx({ key: "k1", at: 100 })], awarded: { k1: true }, dailyByDate: { d: ["x"] } },
    };
    const b: AppState = {
      ...emptyAppState(),
      mastery: { concepts: { v: concept({ application: 60 }) }, completions: { v: 200 } },
      credits: { transactions: [tx({ key: "k2", at: 300 })], awarded: { k2: true }, dailyByDate: { d: ["y"] } },
    };
    const ab = mergeState(a, b);
    const ba = mergeState(b, a);
    expect(ab.mastery).toEqual(ba.mastery);
    expect(ab.credits).toEqual(ba.credits);
    // merging the result with either input again changes nothing
    expect(mergeState(ab, a).mastery).toEqual(ab.mastery);
  });
});
