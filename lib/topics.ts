/**
 * Expansion topics grouped by subdomain — the data behind the "one structure per subdomain, one part
 * per topic" model (see docs/STRUCTURE_SCALING.md). Client-safe (no fs). Each topic maps to a lesson
 * slug; flagship concepts use their existing concept slug, everything else uses a kebab slug served by
 * ExpansionTopicView. The whole "Mathematics for ML & DL" track is activated.
 */
export type SubTopic = {
  /** curriculum.csv ID */
  id: number;
  title: string;
  /** lesson slug — a flagship concept slug where one exists, otherwise a kebab slug. */
  slug: string;
  /** true once a real lesson exists at /learn/[slug]. */
  hasLesson: boolean;
};

export type Subdomain = {
  name: string;
  slug: string;
  /** the curriculum track this subdomain belongs to (its district on the World map). */
  track: string;
  topics: SubTopic[];
};

const T = (id: number, title: string, slug: string): SubTopic => ({ id, title, slug, hasLesson: true });

const TRACK = "Mathematics for ML & DL";

export const SUBDOMAINS: Subdomain[] = [
  {
    name: "Linear Algebra",
    slug: "linear-algebra",
    track: TRACK,
    topics: [
      T(1, "Vector Spaces", "vectors"),
      T(2, "Dot Product", "dot-product"),
      T(3, "Matrix Multiplication", "matrices"),
      T(4, "Matrix Factorization", "matrix-factorization"),
      T(5, "Eigenvectors", "eigenvectors"),
      T(6, "Eigenvalues", "eigenvalues"),
      T(7, "Singular Value Decomposition (SVD)", "svd"),
      T(8, "Principal Component Analysis (PCA)", "pca"),
      T(9, "Orthogonality", "orthogonality"),
      T(10, "Norms (L1, L2)", "norms"),
    ],
  },
  {
    name: "Similarity & Distance",
    slug: "similarity-distance",
    track: TRACK,
    topics: [
      T(11, "Distance Metrics", "distance-metrics"),
      T(12, "Cosine Similarity", "cosine-similarity"),
      T(13, "Euclidean Distance", "euclidean-distance"),
      T(14, "Manhattan Distance", "manhattan-distance"),
      T(15, "Mahalanobis Distance", "mahalanobis-distance"),
    ],
  },
  {
    name: "Probability",
    slug: "probability",
    track: TRACK,
    topics: [
      T(16, "Probability Distributions", "probability-distributions"),
      T(17, "Conditional Probability", "conditional-probability"),
      T(18, "Bayes Theorem", "bayes-theorem"),
      T(19, "Likelihood", "likelihood"),
      T(20, "Maximum Likelihood Estimation", "maximum-likelihood-estimation"),
      T(21, "Maximum A Posteriori Estimation", "maximum-a-posteriori"),
      T(22, "Bayesian Inference", "bayesian-inference"),
      T(23, "Posterior Distribution", "posterior-distribution"),
      T(24, "Prior Distribution", "prior-distribution"),
      T(25, "Probabilistic Graphical Models", "probabilistic-graphical-models"),
    ],
  },
  {
    name: "Information Theory",
    slug: "information-theory",
    track: TRACK,
    topics: [
      T(26, "Entropy", "entropy"),
      T(27, "Cross Entropy", "cross-entropy"),
      T(28, "KL Divergence", "kl-divergence"),
      T(29, "Jensen-Shannon Divergence", "jensen-shannon-divergence"),
      T(30, "Mutual Information", "mutual-information"),
      T(31, "Information Gain", "information-gain"),
      T(32, "Compression Theory", "compression-theory"),
      T(33, "Channel Capacity", "channel-capacity"),
      T(34, "Bits and Encoding", "bits-and-encoding"),
      T(35, "Shannon Information", "shannon-information"),
    ],
  },
  {
    name: "Calculus",
    slug: "calculus",
    track: TRACK,
    topics: [
      T(36, "Gradient", "gradient"),
      T(37, "Partial Derivatives", "derivatives"),
      T(38, "Chain Rule", "chain-rule"),
      T(39, "Jacobian Matrix", "jacobian-matrix"),
      T(40, "Hessian Matrix", "hessian-matrix"),
      T(41, "Vector Calculus", "vector-calculus"),
      T(42, "Taylor Series", "taylor-series"),
      T(43, "Multivariable Optimization", "multivariable-optimization"),
      T(44, "Directional Derivatives", "directional-derivatives"),
      T(45, "Gradient Flow", "gradient-flow"),
    ],
  },
  {
    name: "Optimization",
    slug: "optimization",
    track: TRACK,
    topics: [
      T(46, "Gradient Descent", "gradient-descent"),
      T(47, "Stochastic Gradient Descent", "stochastic-gradient-descent"),
      T(48, "Mini-batch Gradient Descent", "mini-batch-gradient-descent"),
      T(49, "Momentum", "momentum"),
      T(50, "Nesterov Momentum", "nesterov-momentum"),
      T(51, "RMSProp", "rmsprop"),
      T(52, "Adam", "adam"),
      T(53, "AdamW", "adamw"),
      T(54, "Learning Rate Scheduling", "learning-rate-scheduling"),
      T(55, "Warmup Strategies", "warmup-strategies"),
      T(56, "Convex Optimization", "convex-optimization"),
      T(57, "Non-Convex Optimization", "non-convex-optimization"),
      T(58, "Local Minima", "local-minima"),
      T(59, "Global Minima", "global-minima"),
      T(60, "Saddle Points", "saddle-points"),
    ],
  },
];

/** The tracks that have activated subdomain structures (for the World map to switch on). */
export const STRUCTURE_TRACKS = new Set(SUBDOMAINS.map((s) => s.track));

export function subdomainsForTrack(track: string): Subdomain[] {
  return SUBDOMAINS.filter((s) => s.track === track);
}

export function findSubTopic(slug: string): { topic: SubTopic; subdomain: Subdomain } | undefined {
  for (const subdomain of SUBDOMAINS) {
    const topic = subdomain.topics.find((t) => t.slug === slug);
    if (topic) return { topic, subdomain };
  }
  return undefined;
}
