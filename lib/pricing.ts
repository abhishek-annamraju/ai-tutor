/**
 * Pricing + Discovery-Credits redemption math. Pure functions (no React, no storage) so they are
 * trivially unit-testable. Currency is whole Indian rupees (₹). Credits convert at 5 credits = ₹1 and
 * can cover at most 50% of any purchase — a purchase is never free.
 */

export const CREDITS_PER_RUPEE = 5;
/** Credits can never discount more than this fraction of a purchase. */
export const MAX_DISCOUNT_FRACTION = 0.5;

export type PlanId = "single" | "bundle" | "all";

export type Plan = {
  id: PlanId;
  name: string;
  priceRupees: number;
  /** how many tracks this plan unlocks */
  tracks: number;
  /** access duration, human-readable */
  access: string;
  tagline: string;
};

/** Total number of curriculum tracks (matches the "All 18 Tracks" plan). */
export const TOTAL_TRACKS = 18;

export const PLANS: Plan[] = [
  { id: "single", name: "Single Track", priceRupees: 129, tracks: 1, access: "6 months access", tagline: "Go deep on one track." },
  { id: "bundle", name: "5-Track Bundle", priceRupees: 549, tracks: 5, access: "6 months access", tagline: "Mix and match five tracks." },
  { id: "all", name: "All 18 Tracks", priceRupees: 1799, tracks: TOTAL_TRACKS, access: "1 year access", tagline: "The whole expedition, best value." },
];

export function getPlan(id: PlanId): Plan {
  return PLANS.find((p) => p.id === id) ?? PLANS[0];
}

/** Whole rupees a given number of credits is worth (floor — only complete ₹1 blocks count). */
export function creditsToRupees(credits: number): number {
  return Math.floor(Math.max(0, credits) / CREDITS_PER_RUPEE);
}

/** The largest rupee discount credits may apply to a purchase (50% cap, floored to whole rupees). */
export function maxDiscountRupees(priceRupees: number): number {
  return Math.floor(priceRupees * MAX_DISCOUNT_FRACTION);
}

export type CreditApplication = {
  /** rupees taken off the price */
  discountRupees: number;
  /** credits actually spent to produce that discount (whole-₹ blocks only) */
  creditsUsed: number;
  /** final amount payable after the discount */
  payableRupees: number;
  /** the 50%-cap ceiling for this price, in rupees */
  capRupees: number;
  /** the most credits that could usefully be applied to this purchase (for a slider max) */
  maxUsableCredits: number;
};

/**
 * Work out the credit discount for a purchase.
 * - Auto-applies the maximum eligible discount (limited by balance and the 50% cap).
 * - Pass `requestedCredits` to apply fewer (the user can dial it down); it's clamped to [0, max].
 * - Only whole-₹ blocks (5 credits) are spent, so creditsUsed is always a multiple of 5.
 * - Never returns a payable ≤ 0.
 */
export function applyCredits(priceRupees: number, balance: number, requestedCredits?: number): CreditApplication {
  const price = Math.max(0, Math.round(priceRupees));
  const capRupees = maxDiscountRupees(price);
  // credits needed to reach the cap, and what the balance can actually fund
  const creditsForCap = capRupees * CREDITS_PER_RUPEE;
  const maxUsableCredits = Math.max(0, Math.min(Math.max(0, Math.floor(balance)), creditsForCap));

  const chosen = requestedCredits === undefined
    ? maxUsableCredits
    : Math.max(0, Math.min(Math.floor(requestedCredits), maxUsableCredits));

  const discountRupees = creditsToRupees(chosen); // whole ₹ only
  const creditsUsed = discountRupees * CREDITS_PER_RUPEE; // spend only what produced a whole-₹ discount
  const payableRupees = price - discountRupees;

  return { discountRupees, creditsUsed, payableRupees, capRupees, maxUsableCredits };
}

/** Rupees saved versus buying the equivalent number of single tracks. */
export function bundleSavings(plan: Plan): number {
  const single = getPlan("single").priceRupees;
  return Math.max(0, single * plan.tracks - plan.priceRupees);
}
