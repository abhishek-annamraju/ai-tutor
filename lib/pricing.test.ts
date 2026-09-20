import { describe, it, expect } from "vitest";
import {
  applyCredits,
  creditsToRupees,
  maxDiscountRupees,
  bundleSavings,
  getPlan,
  PLANS,
} from "./pricing";

describe("creditsToRupees", () => {
  it("converts at 5 credits = ₹1, flooring partial blocks", () => {
    expect(creditsToRupees(0)).toBe(0);
    expect(creditsToRupees(4)).toBe(0);
    expect(creditsToRupees(5)).toBe(1);
    expect(creditsToRupees(9)).toBe(1);
    expect(creditsToRupees(100)).toBe(20);
  });
  it("never returns negative for negative input", () => {
    expect(creditsToRupees(-50)).toBe(0);
  });
});

describe("maxDiscountRupees", () => {
  it("is 50% of the price, floored", () => {
    expect(maxDiscountRupees(129)).toBe(64);
    expect(maxDiscountRupees(549)).toBe(274);
    expect(maxDiscountRupees(1799)).toBe(899);
  });
});

describe("applyCredits", () => {
  it("matches the spec example: ₹129 + 100 credits → ₹20 off → ₹109", () => {
    const r = applyCredits(129, 100);
    expect(r.discountRupees).toBe(20);
    expect(r.creditsUsed).toBe(100);
    expect(r.payableRupees).toBe(109);
  });

  it("auto-applies the maximum eligible discount", () => {
    // balance worth ₹40, well under the ₹64 cap → uses all 200 credits
    const r = applyCredits(129, 200);
    expect(r.discountRupees).toBe(40);
    expect(r.payableRupees).toBe(89);
    expect(r.creditsUsed).toBe(200);
  });

  it("caps the discount at 50% of the price even with a huge balance", () => {
    const r = applyCredits(129, 100000);
    expect(r.discountRupees).toBe(64); // floor(129*0.5)
    expect(r.payableRupees).toBe(65);
    expect(r.creditsUsed).toBe(320); // 64 * 5
    expect(r.maxUsableCredits).toBe(320);
  });

  it("never makes a purchase free", () => {
    for (const p of PLANS) {
      const r = applyCredits(p.priceRupees, 10_000_000);
      expect(r.payableRupees).toBeGreaterThan(0);
      expect(r.payableRupees).toBeGreaterThanOrEqual(p.priceRupees - maxDiscountRupees(p.priceRupees));
    }
  });

  it("lets the user request fewer credits (clamped to available)", () => {
    const r = applyCredits(129, 100, 25); // request 25 credits → ₹5 off
    expect(r.discountRupees).toBe(5);
    expect(r.creditsUsed).toBe(25);
    expect(r.payableRupees).toBe(124);
  });

  it("clamps a request above the usable max", () => {
    const r = applyCredits(129, 100, 999);
    expect(r.creditsUsed).toBe(100); // limited by balance
    expect(r.payableRupees).toBe(109);
  });

  it("spends only whole-₹ credit blocks (multiples of 5)", () => {
    const r = applyCredits(129, 100, 23); // 23 credits → ₹4 off, spends 20
    expect(r.discountRupees).toBe(4);
    expect(r.creditsUsed).toBe(20);
    expect(r.payableRupees).toBe(125);
  });

  it("handles a zero balance", () => {
    const r = applyCredits(129, 0);
    expect(r.discountRupees).toBe(0);
    expect(r.payableRupees).toBe(129);
  });
});

describe("bundleSavings", () => {
  it("shows savings vs buying equivalent single tracks", () => {
    expect(bundleSavings(getPlan("bundle"))).toBe(129 * 5 - 549); // 96
    expect(bundleSavings(getPlan("all"))).toBe(129 * 18 - 1799); // 523
    expect(bundleSavings(getPlan("single"))).toBe(0);
  });
});
