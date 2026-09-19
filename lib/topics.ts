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
/** A topic that's activated in the structure/district but whose lesson is still being authored. */
const TX = (id: number, title: string, slug: string): SubTopic => ({ id, title, slug, hasLesson: false });

const TRACK = "Mathematics for ML & DL";
const CML = "Classical Machine Learning";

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

  // ═══════════════════════════ Classical Machine Learning ═══════════════════════════
  {
    name: "Data Preparation",
    slug: "data-preparation",
    track: CML,
    topics: [
      TX(61, "Missing Value Imputation", "missing-value-imputation"),
      TX(62, "Outlier Detection", "outlier-detection"),
      TX(63, "Feature Scaling", "feature-scaling"),
      TX(64, "Standardization", "standardization"),
      TX(65, "Normalization", "normalization"),
      TX(66, "Label Encoding", "label-encoding"),
      TX(67, "One-Hot Encoding", "one-hot-encoding"),
      TX(68, "Target Encoding", "target-encoding"),
      TX(69, "Class Imbalance Handling", "class-imbalance-handling"),
      TX(70, "Data Leakage Prevention", "data-leakage-prevention"),
    ],
  },
  {
    name: "Feature Engineering",
    slug: "feature-engineering",
    track: CML,
    topics: [
      TX(71, "Feature Selection", "feature-selection"),
      TX(72, "Feature Importance", "feature-importance"),
      TX(73, "Correlation Analysis", "correlation-analysis"),
      T(74, "Mutual Information", "mutual-information"),
      TX(75, "Polynomial Features", "polynomial-features"),
      TX(76, "Interaction Features", "interaction-features"),
      TX(77, "Binning", "binning"),
      TX(78, "Dimensionality Reduction", "dimensionality-reduction"),
      T(79, "PCA", "pca"),
      TX(80, "Feature Stores", "feature-stores"),
    ],
  },
  {
    name: "Model Evaluation",
    slug: "model-evaluation",
    track: CML,
    topics: [
      TX(81, "Train Validation Test Split", "train-validation-test-split"),
      TX(82, "K-Fold Cross Validation", "k-fold-cross-validation"),
      TX(83, "Stratified K-Fold", "stratified-k-fold"),
      TX(84, "Leave-One-Out Validation", "leave-one-out-validation"),
      TX(85, "Bias-Variance Tradeoff", "bias-variance-tradeoff"),
      T(86, "Overfitting", "overfitting"),
      TX(87, "Underfitting", "underfitting"),
      TX(88, "Confusion Matrix", "confusion-matrix"),
      TX(89, "ROC Curve", "roc-curve"),
      TX(90, "Precision Recall Curve", "precision-recall-curve"),
      TX(91, "AUC ROC", "auc-roc"),
      TX(92, "F1 Score", "f1-score"),
      TX(93, "Log Loss", "log-loss"),
      TX(94, "Calibration", "calibration"),
      TX(95, "Model Explainability", "model-explainability"),
    ],
  },
  {
    name: "Linear Models",
    slug: "linear-models",
    track: CML,
    topics: [
      T(96, "Linear Regression", "linear-regression"),
      TX(97, "Multiple Linear Regression", "multiple-linear-regression"),
      TX(98, "Ridge Regression", "ridge-regression"),
      TX(99, "Lasso Regression", "lasso-regression"),
      TX(100, "Elastic Net", "elastic-net"),
      TX(101, "Logistic Regression", "logistic-regression"),
      TX(102, "Multinomial Logistic Regression", "multinomial-logistic-regression"),
      TX(103, "Generalized Linear Models", "generalized-linear-models"),
      TX(104, "Regularization", "regularization"),
      TX(105, "Interpretability of Linear Models", "interpretability-of-linear-models"),
    ],
  },
  {
    name: "Tree-Based Models",
    slug: "tree-based-models",
    track: CML,
    topics: [
      TX(106, "Decision Trees", "decision-trees"),
      TX(107, "Tree Pruning", "tree-pruning"),
      TX(108, "CART", "cart"),
      TX(109, "Random Forest", "random-forest"),
      TX(110, "Extra Trees", "extra-trees"),
      TX(111, "AdaBoost", "adaboost"),
      TX(112, "Gradient Boosting", "gradient-boosting"),
      TX(113, "XGBoost", "xgboost"),
      TX(114, "LightGBM", "lightgbm"),
      TX(115, "CatBoost", "catboost"),
      TX(116, "Feature Importance in Trees", "feature-importance-in-trees"),
      TX(117, "SHAP for Trees", "shap-for-trees"),
      TX(118, "Monotonic Constraints", "monotonic-constraints"),
      TX(119, "Hyperparameter Tuning", "hyperparameter-tuning"),
      TX(120, "Ensemble Stacking", "ensemble-stacking"),
    ],
  },
  {
    name: "Distance-Based Models",
    slug: "distance-based-models",
    track: CML,
    topics: [
      TX(121, "K Nearest Neighbors", "k-nearest-neighbors"),
      TX(122, "Approximate Nearest Neighbors", "approximate-nearest-neighbors"),
      T(123, "Distance Metrics", "distance-metrics"),
      TX(124, "Kernel Density Estimation", "kernel-density-estimation"),
      TX(125, "Local Outlier Factor", "local-outlier-factor"),
      TX(126, "Nearest Neighbor Search", "nearest-neighbor-search"),
      TX(127, "KD Trees", "kd-trees"),
      TX(128, "Ball Trees", "ball-trees"),
      TX(129, "Similarity Search", "similarity-search"),
      TX(130, "Metric Learning", "metric-learning"),
    ],
  },
  {
    name: "Kernel Methods",
    slug: "kernel-methods",
    track: CML,
    topics: [
      TX(131, "Support Vector Machines", "support-vector-machines"),
      TX(132, "Linear SVM", "linear-svm"),
      TX(133, "Kernel Trick", "kernel-trick"),
      TX(134, "RBF Kernel", "rbf-kernel"),
      TX(135, "Polynomial Kernel", "polynomial-kernel"),
      TX(136, "Support Vector Regression", "support-vector-regression"),
      TX(137, "Margin Maximization", "margin-maximization"),
      TX(138, "Hinge Loss", "hinge-loss"),
      TX(139, "Kernel PCA", "kernel-pca"),
      TX(140, "One-Class SVM", "one-class-svm"),
    ],
  },
  {
    name: "Probabilistic Models",
    slug: "probabilistic-models",
    track: CML,
    topics: [
      TX(141, "Naive Bayes", "naive-bayes"),
      TX(142, "Gaussian Naive Bayes", "gaussian-naive-bayes"),
      TX(143, "Bayesian Networks", "bayesian-networks"),
      TX(144, "Hidden Markov Models", "hidden-markov-models"),
      TX(145, "Expectation Maximization", "expectation-maximization"),
      TX(146, "Gaussian Mixture Models", "gaussian-mixture-models"),
      TX(147, "Markov Random Fields", "markov-random-fields"),
      T(148, "Probabilistic Graphical Models", "probabilistic-graphical-models"),
      TX(149, "Bayesian Optimization", "bayesian-optimization"),
      TX(150, "Uncertainty Estimation", "uncertainty-estimation"),
    ],
  },
  {
    name: "Modern ML",
    slug: "modern-ml",
    track: CML,
    topics: [
      TX(151, "Causal Inference", "causal-inference"),
      TX(152, "Counterfactual Analysis", "counterfactual-analysis"),
      TX(153, "Uplift Modeling", "uplift-modeling"),
      TX(154, "Time Series Forecasting", "time-series-forecasting"),
      TX(155, "Prophet", "prophet"),
      TX(156, "Chronos", "chronos"),
      TX(157, "TimeGPT", "timegpt"),
      TX(158, "TabPFN", "tabpfn"),
      TX(159, "AutoML", "automl"),
      TX(160, "Data-Centric AI", "data-centric-ai"),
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
