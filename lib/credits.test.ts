import { describe, it, expect } from "vitest";
import {
  emptyCreditsState,
  computeBalance,
  applyAward,
  recordRedemption,
  registerDailySubdomain,
  CREDIT_AMOUNTS,
  DAILY_BONUS_THRESHOLD,
  type CreditsState,
} from "./credits";

const award = (s: CreditsState, key: string, kind: Parameters<typeof applyAward>[1]["kind"], amount: number) =>
  applyAward(s, { key, kind, amount, label: key, at: 1000 });

describe("applyAward idempotency", () => {
  it("awards once per key and never again", () => {
    let s = emptyCreditsState();
    const first = award(s, "challenge:exploding-loss", "challenge", 1);
    expect(first.granted).not.toBeNull();
    s = first.state;
    expect(computeBalance(s.transactions)).toBe(1);

    // repeat submission / refresh / already-complete → no double credit
    const second = award(s, "challenge:exploding-loss", "challenge", 1);
    expect(second.granted).toBeNull();
    s = second.state;
    expect(computeBalance(s.transactions)).toBe(1);
    expect(s.transactions).toHaveLength(1);
  });

  it("keeps distinct keys independent", () => {
    let s = emptyCreditsState();
    s = award(s, "interview-q:a", "interview", 1).state;
    s = award(s, "interview-q:b", "interview", 1).state;
    s = award(s, "checkpoint:foundations-math", "checkpoint", 5).state;
    expect(computeBalance(s.transactions)).toBe(7);
    expect(Object.keys(s.awarded)).toHaveLength(3);
  });

  it("ignores non-positive amounts", () => {
    const s = emptyCreditsState();
    expect(award(s, "x", "challenge", 0).granted).toBeNull();
    expect(award(s, "x", "challenge", -5).granted).toBeNull();
  });
});

describe("computeBalance", () => {
  it("sums earns and redemptions", () => {
    let s = emptyCreditsState();
    s = award(s, "track:Math", "track", 25).state;
    s = recordRedemption(s, { amount: 10, label: "redeem", at: 2000 }).state;
    expect(computeBalance(s.transactions)).toBe(15);
  });
});

describe("recordRedemption guards", () => {
  it("allows spending up to the balance", () => {
    let s = emptyCreditsState();
    s = award(s, "track:Math", "track", 25).state;
    const r = recordRedemption(s, { amount: 25, label: "spend all" });
    expect(r.ok).toBe(true);
    expect(computeBalance(r.state.transactions)).toBe(0);
  });

  it("refuses to overspend (no negative balance)", () => {
    let s = emptyCreditsState();
    s = award(s, "checkpoint:c", "checkpoint", 5).state;
    const r = recordRedemption(s, { amount: 6, label: "too much" });
    expect(r.ok).toBe(false);
    expect(computeBalance(r.state.transactions)).toBe(5); // unchanged
  });

  it("refuses non-positive redemptions", () => {
    let s = emptyCreditsState();
    s = award(s, "checkpoint:c", "checkpoint", 5).state;
    expect(recordRedemption(s, { amount: 0, label: "zero" }).ok).toBe(false);
    expect(recordRedemption(s, { amount: -3, label: "neg" }).ok).toBe(false);
  });
});

describe("daily 5-subdomain bonus", () => {
  const day = new Date(2026, 0, 15, 10, 0, 0).getTime(); // fixed local day

  it("awards +10 exactly once when 5 distinct sub-domains complete in a day", () => {
    let s = emptyCreditsState();
    let grantedCount = 0;
    for (const slug of ["a", "b", "c", "d"]) {
      const r = registerDailySubdomain(s, slug, day);
      s = r.state;
      if (r.granted) grantedCount++;
    }
    expect(grantedCount).toBe(0); // only 4 so far
    const fifth = registerDailySubdomain(s, "e", day);
    s = fifth.state;
    expect(fifth.granted).not.toBeNull();
    expect(fifth.granted!.amount).toBe(CREDIT_AMOUNTS["daily-bonus"]);
    expect(computeBalance(s.transactions)).toBe(10);

    // a 6th sub-domain the same day does not re-award
    const sixth = registerDailySubdomain(s, "f", day);
    s = sixth.state;
    expect(sixth.granted).toBeNull();
    expect(computeBalance(s.transactions)).toBe(10);
  });

  it("does not double-count the same sub-domain in a day", () => {
    let s = emptyCreditsState();
    for (const slug of ["a", "a", "a", "a", "a"]) {
      s = registerDailySubdomain(s, slug, day).state;
    }
    expect(s.dailyByDate[Object.keys(s.dailyByDate)[0]]).toEqual(["a"]);
    expect(computeBalance(s.transactions)).toBe(0);
  });

  it("resets the count across different days", () => {
    const day2 = new Date(2026, 0, 16, 10, 0, 0).getTime();
    let s = emptyCreditsState();
    for (const slug of ["a", "b", "c", "d", "e"]) s = registerDailySubdomain(s, slug, day).state;
    expect(computeBalance(s.transactions)).toBe(10);
    // next day, 5 more → another bonus
    for (const slug of ["a", "b", "c", "d", "e"]) s = registerDailySubdomain(s, slug, day2).state;
    expect(computeBalance(s.transactions)).toBe(20);
  });

  it("respects the configured threshold", () => {
    expect(DAILY_BONUS_THRESHOLD).toBe(5);
  });
});
