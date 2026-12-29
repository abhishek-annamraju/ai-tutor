/**
 * Questions for the biotech lessons, built only from the learner's own curriculum: the wrong options
 * are real pictures / summary lines belonging to neighbouring topics, so nothing is invented and every
 * wrong answer can say where it actually came from. Deterministic per topic (same page on every build).
 */
export type QuizOption = { text: string; /** the topic this line really belongs to */ from: string };
export type QuizQuestion = { prompt: string; quote?: string; options: QuizOption[]; answer: number };

export type QuizTopic = { id: number; title: string; analogy?: string; remember: string };

/** Small seeded PRNG (mulberry32). */
function rng(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rand: () => number): T[] {
  const a = [...items];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const firstLine = (s: string) => s.split("\n")[0].trim();

/** Up to `n` other topics with distinct titles — from the subdomain first, then the rest of the track. */
function neighbours(topic: QuizTopic, pools: QuizTopic[][], n: number, rand: () => number, ok: (t: QuizTopic) => boolean = () => true) {
  const picked: QuizTopic[] = [];
  const titles = new Set([topic.title]);
  for (const pool of pools) {
    for (const t of shuffle(pool, rand)) {
      if (picked.length === n) return picked;
      if (titles.has(t.title) || !ok(t)) continue;
      titles.add(t.title);
      picked.push(t);
    }
  }
  return picked;
}

function build(prompt: string, right: QuizOption, wrong: QuizOption[], rand: () => number, quote?: string): QuizQuestion {
  const options = shuffle([right, ...wrong], rand);
  return { prompt, quote, options, answer: options.indexOf(right) };
}

/**
 * - `predict`: asked before the lesson — which everyday picture fits this topic?
 * - `check`: asked after it — recall this topic's summary line, then place a line from the
 *   neighbouring topic (interleaved recall, so earlier lessons get revisited).
 */
export function buildQuestions(
  topic: QuizTopic,
  subdomain: QuizTopic[],
  track: QuizTopic[]
): { predict: QuizQuestion; check: QuizQuestion[] } {
  const rand = rng(topic.id * 7919);
  const pools = [subdomain, track];
  const remember = (t: QuizTopic): QuizOption => ({ text: t.remember, from: t.title });
  const picture = (t: QuizTopic): QuizOption => ({ text: firstLine(t.analogy!), from: t.title });

  const predict = topic.analogy
    ? build(
        `Before you read on: which picture fits “${topic.title}”?`,
        picture(topic),
        neighbours(topic, pools, 2, rand, (t) => !!t.analogy).map(picture),
        rand
      )
    : build(
        `Before you read on: which line do you think is about “${topic.title}”?`,
        remember(topic),
        neighbours(topic, pools, 2, rand).map(remember),
        rand
      );

  const at = subdomain.findIndex((t) => t.id === topic.id);
  const other =
    subdomain.slice(0, at).reverse().concat(subdomain.slice(at + 1), track).find((t) => t.title !== topic.title) ?? topic;
  const recall = build(
    `Which line sums up “${topic.title}”?`,
    remember(topic),
    // not the line the next question asks about — this one's feedback would give it away
    neighbours(topic, pools, 2, rand, (t) => t.id !== other.id).map(remember),
    rand
  );

  const extra = neighbours(other, pools, 1, rand, (t) => t.title !== topic.title);
  const place = build(
    "One from next door: which topic does this line belong to?",
    { text: other.title, from: other.title },
    [topic, ...extra].filter((t) => t !== other).map((t) => ({ text: t.title, from: t.title })),
    rand,
    other.remember
  );

  return { predict, check: [recall, place] };
}
