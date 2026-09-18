/**
 * Authored lesson content for activated expansion topics (non-flagship). Rendered by
 * ExpansionTopicView with a real interactive visualization. Content is written from each topic's
 * curriculum Details into a consistent shape. Flagship concepts (vectors, dot-product, …) keep their
 * own richer content in lib/concepts.ts and are NOT listed here.
 */
export type TopicVizKind = "distance";

export type TopicLesson = {
  slug: string;
  title: string;
  emoji: string;
  subdomainName: string;
  /** The one-sentence definition. */
  oneLiner: string;
  /** How to feel it. */
  intuition: string;
  /** Optional formula, shown in mono. */
  formula?: string;
  /** A concrete, memorable example. */
  example: string;
  /** Where it shows up in real ML. */
  whereUsed: string;
  /** Which interactive visualization to mount, and which metric it should foreground. */
  viz: TopicVizKind;
  vizMetric: "euclidean" | "manhattan" | "cosine" | "mahalanobis" | "all";
  /** A Socratic prompt to seed the Veda tutor. */
  interactPrompt: string;
};

export const TOPIC_LESSONS: Record<string, TopicLesson> = {
  "distance-metrics": {
    slug: "distance-metrics",
    title: "Distance Metrics",
    emoji: "📏",
    subdomainName: "Similarity & Distance",
    oneLiner:
      "A distance metric turns 'how alike are these two things?' into a single number — smaller means more similar.",
    intuition:
      "Every way of measuring 'how far apart' two points are is a different lens on similarity. Straight-line (Euclidean) and grid-walking (Manhattan) are the two you'll reach for most, and they can disagree about which pairs are 'closest.'",
    formula: "d(a, b) ≥ 0,  d(a, a) = 0,  d(a, b) = d(b, a)",
    example:
      "On a map, Euclidean distance is the crow's flight between two addresses; Manhattan distance is what your car actually drives along the streets — usually longer.",
    whereUsed:
      "k-nearest-neighbours, clustering (k-means), vector search, and anomaly detection all rank or group points by a distance metric — the choice of metric quietly decides what 'similar' means.",
    viz: "distance",
    vizMetric: "all",
    interactPrompt: "When would Euclidean and Manhattan distance disagree about which of two points is 'closer'?",
  },
  "euclidean-distance": {
    slug: "euclidean-distance",
    title: "Euclidean Distance",
    emoji: "📐",
    subdomainName: "Similarity & Distance",
    oneLiner: "Euclidean distance is the straight-line distance between two points — the Pythagorean theorem in n dimensions.",
    intuition:
      "Drop a ruler between the two points and read it off. Because it squares each coordinate difference, a single large gap in one dimension dominates the total.",
    formula: "d(a, b) = √( Σ (aᵢ − bᵢ)² )",
    example:
      "Two songs described by (tempo, loudness): the straight-line gap between their points is how different they 'feel' overall, weighting a big tempo gap heavily.",
    whereUsed:
      "The default distance in k-means and k-NN, and the L2 term behind least-squares regression. It assumes every dimension is on a comparable scale — so features usually need standardizing first.",
    viz: "distance",
    vizMetric: "euclidean",
    interactPrompt: "Why does Euclidean distance care so much about a single very large difference in one dimension?",
  },
  "manhattan-distance": {
    slug: "manhattan-distance",
    title: "Manhattan Distance",
    emoji: "🚕",
    subdomainName: "Similarity & Distance",
    oneLiner: "Manhattan (taxicab) distance sums the absolute differences along each axis — the distance you'd travel on a grid.",
    intuition:
      "You can't cut through buildings; you walk along blocks. It adds up each coordinate's gap without squaring, so no single dimension dominates the way it does for Euclidean.",
    formula: "d(a, b) = Σ |aᵢ − bᵢ|",
    example:
      "Google-Maps driving distance in a gridded city: two avenues over and three streets up is 5 blocks, whatever the diagonal 'crow's flight' says.",
    whereUsed:
      "Preferred in very high dimensions (it degrades more gracefully than Euclidean) and underlies L1 regularization (Lasso), which drives weights to exactly zero.",
    viz: "distance",
    vizMetric: "manhattan",
    interactPrompt: "In what situations is summing absolute gaps (Manhattan) more honest than the straight-line distance?",
  },
  "cosine-similarity": {
    slug: "cosine-similarity",
    title: "Cosine Similarity",
    emoji: "🧭",
    subdomainName: "Similarity & Distance",
    oneLiner: "Cosine similarity measures the angle between two vectors, ignoring their length — 1 = same direction, 0 = unrelated, −1 = opposite.",
    intuition:
      "It asks 'are we pointing the same way?' not 'did we walk the same distance?' Two documents on the same topic point the same direction even if one is far longer.",
    formula: "cos(θ) = (a · b) / (‖a‖ · ‖b‖)",
    example:
      "Compare two research papers by word-frequency vectors: a long paper and a short abstract on the same subject have high cosine similarity, even though their Euclidean distance is large.",
    whereUsed:
      "The default for comparing text/embeddings in semantic search, RAG retrieval, and recommendation — because there magnitude (document length) shouldn't count, only direction (meaning).",
    viz: "distance",
    vizMetric: "cosine",
    interactPrompt: "Why can two points be far apart in Euclidean distance yet have cosine similarity near 1?",
  },
  "mahalanobis-distance": {
    slug: "mahalanobis-distance",
    title: "Mahalanobis Distance",
    emoji: "🎯",
    subdomainName: "Similarity & Distance",
    oneLiner:
      "Mahalanobis distance measures how unusual a point is relative to a whole dataset, accounting for the data's spread and correlations.",
    intuition:
      "Euclidean distance treats every direction equally; Mahalanobis first reshapes space by the data's covariance, so 'far' means far along the directions the data actually varies. A point can be close in raw units yet very unusual for this cloud.",
    formula: "d(x) = √( (x − μ)ᵀ Σ⁻¹ (x − μ) )",
    example:
      "A 2.0 m height and 55 kg weight are each individually plausible, but that combination is far from the height–weight cloud — Mahalanobis flags it as an outlier where Euclidean wouldn't.",
    whereUsed:
      "Anomaly and fraud detection, and Gaussian models — it's the exponent inside a multivariate normal, so it's literally how 'surprising' a point is under the fitted distribution.",
    viz: "distance",
    vizMetric: "mahalanobis",
    interactPrompt: "How can a point be a Mahalanobis outlier even though each of its coordinates looks normal on its own?",
  },
};

export function getTopicLesson(slug: string): TopicLesson | undefined {
  return TOPIC_LESSONS[slug];
}
