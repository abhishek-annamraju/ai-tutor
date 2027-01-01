/** Small seeded PRNG (mulberry32). */
export function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function shuffle<T>(items: readonly T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** A stable seed from text, so a question's options are in the same order on every build and visit. */
export function seedFrom(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return h >>> 0;
}

/**
 * Put a multiple-choice question's options in a stable mixed order. Most questions are written with the
 * right answer first, which would make "always pick the first one" a winning strategy.
 */
export function mixOptions<Q extends { options: string[]; correctIndex: number }>(q: Q, seed: string): Q {
  const right = q.options[q.correctIndex];
  const options = shuffle(q.options, rng(seedFrom(seed)));
  return { ...q, options, correctIndex: options.indexOf(right) };
}
