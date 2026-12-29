/** Real computation behind the biotech labs. Pure and unit-tested (biotech.test.ts); no React. */

export type LabKind = "codon" | "pcr" | "binding" | "pk" | "screening" | "sir" | "power" | "hwe";

/** Which topics (by curriculum id) get a hands-on lab. Only where the topic itself is quantitative. */
export const LAB_BY_TOPIC: Record<number, LabKind> = {
  1: "codon", 502: "codon", 503: "codon",
  19: "hwe",
  154: "pk",
  155: "binding", 166: "binding", 363: "binding",
  506: "pcr", 1023: "pcr", 1024: "pcr",
  709: "screening", 1539: "screening",
  1006: "power",
  1494: "sir",
};

// ————— Central dogma —————
const BASES = "UCAG";
// Standard genetic code, codons ordered UUU, UUC, UUA, UUG, UCU … GGG ("*" = stop).
const CODE = "FFLLSSSSYY**CC*WLLLLPPPPHHQQRRRRIIIMTTTTNNKKSSRRVVVVAAAADDEEGGGG";
const AMINO: Record<string, string> = {
  A: "Ala", R: "Arg", N: "Asn", D: "Asp", C: "Cys", Q: "Gln", E: "Glu", G: "Gly", H: "His", I: "Ile",
  L: "Leu", K: "Lys", M: "Met", F: "Phe", P: "Pro", S: "Ser", T: "Thr", W: "Trp", Y: "Tyr", V: "Val", "*": "Stop",
};

/** Coding-strand DNA → mRNA (T becomes U). */
export const transcribe = (dna: string) => dna.toUpperCase().replace(/T/g, "U");

export function codonToAmino(codon: string): string {
  const [a, b, c] = [...codon].map((x) => BASES.indexOf(x));
  return AMINO[CODE[16 * a + 4 * b + c]];
}

/** Every codon in frame; translation ends at (and includes) the first stop. */
export function translate(dna: string): string[] {
  const out: string[] = [];
  const rna = transcribe(dna);
  for (let i = 0; i + 3 <= rna.length; i += 3) {
    const aa = codonToAmino(rna.slice(i, i + 3));
    out.push(aa);
    if (aa === "Stop") break;
  }
  return out;
}

export function mutationEffect(before: string, after: string): "none" | "silent" | "missense" | "nonsense" {
  if (before === after) return "none";
  const [a, b] = [translate(before), translate(after)];
  if (a.join() === b.join()) return "silent";
  return b.length < a.length ? "nonsense" : "missense";
}

// ————— PCR —————
/** Copies after n cycles; efficiency 1 doubles every cycle, 0.9 multiplies by 1.9. */
export const pcrCopies = (start: number, cycles: number, efficiency = 1) => start * (1 + efficiency) ** cycles;
/** First cycle (fractional) at which the copy number reaches a detection threshold — the Ct. */
export const pcrCt = (start: number, threshold: number, efficiency = 1) =>
  Math.max(0, Math.log(threshold / start) / Math.log(1 + efficiency));

// ————— Binding —————
/** Fraction of targets filled at equilibrium: [drug] / ([drug] + Kd). */
export const occupancy = (conc: number, kd: number) => conc / (conc + kd);

// ————— Pharmacokinetics —————
/**
 * Blood level (mg/L) at time t (h) for repeated oral doses: one compartment, first-order absorption
 * and elimination, doses superposed.
 */
export function drugLevel(t: number, p: { dose: number; interval: number; halfLife: number; doses: number }): number {
  const ka = 1.2; // absorption per hour
  const volume = 40; // litres
  const ke = Math.LN2 / p.halfLife;
  let c = 0;
  for (let i = 0; i < p.doses; i++) {
    const dt = t - i * p.interval;
    if (dt <= 0) break;
    c +=
      Math.abs(ka - ke) < 1e-6
        ? (p.dose / volume) * ka * dt * Math.exp(-ke * dt)
        : ((p.dose * ka) / (volume * (ka - ke))) * (Math.exp(-ke * dt) - Math.exp(-ka * dt));
  }
  return c;
}

// ————— Screening —————
export function screen(people: number, prevalence: number, sensitivity: number, specificity: number) {
  const sick = people * prevalence;
  const healthy = people - sick;
  const caught = sick * sensitivity;
  const falseAlarms = healthy * (1 - specificity);
  const positives = caught + falseAlarms;
  return { sick, healthy, caught, missed: sick - caught, falseAlarms, positives, ppv: positives > 0 ? caught / positives : 0 };
}

// ————— Epidemic (SIR) —————
export type SirPoint = { day: number; s: number; i: number; r: number };
/** SIR as fractions of the population, integrated with RK4; one point per day. */
export function sir(beta: number, gamma: number, immune: number, days: number): SirPoint[] {
  const i0 = 0.0001;
  let s = Math.max(0, 1 - immune - i0);
  let i = i0;
  const out: SirPoint[] = [{ day: 0, s, i, r: 1 - s - i }];
  const h = 0.1;
  const f = (S: number, I: number): [number, number] => [-beta * S * I, beta * S * I - gamma * I];
  for (let day = 1; day <= days; day++) {
    for (let k = 0; k < 10; k++) {
      const [a1, b1] = f(s, i);
      const [a2, b2] = f(s + (h / 2) * a1, i + (h / 2) * b1);
      const [a3, b3] = f(s + (h / 2) * a2, i + (h / 2) * b2);
      const [a4, b4] = f(s + h * a3, i + h * b3);
      s += (h / 6) * (a1 + 2 * a2 + 2 * a3 + a4);
      i += (h / 6) * (b1 + 2 * b2 + 2 * b3 + b4);
    }
    out.push({ day, s, i, r: 1 - s - i });
  }
  return out;
}
/** Share that must be immune before an outbreak can't grow: 1 − 1/R0. */
export const herdThreshold = (r0: number) => (r0 > 1 ? 1 - 1 / r0 : 0);

// ————— Study size —————
/** Lehr's rule — people per group for 80% power at p < 0.05. */
export const perGroup = (effect: number) => Math.ceil(16 / effect ** 2 - 1e-9);

// ————— Hardy–Weinberg —————
export const hardyWeinberg = (q: number) => ({ AA: (1 - q) ** 2, Aa: 2 * q * (1 - q), aa: q * q });
