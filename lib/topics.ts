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
  /** true for subdomains gated behind a subscription — shown but not learnable until unlocked. */
  locked?: boolean;
};

const T = (id: number, title: string, slug: string): SubTopic => ({ id, title, slug, hasLesson: true });
/** A topic inside a locked subdomain: shown in the structure but not yet learnable. */
const LT = (id: number, title: string, slug: string): SubTopic => ({ id, title, slug, hasLesson: false });

const TRACK = "Mathematics for ML & DL";
const CML = "Classical Machine Learning";
const DLF = "Deep Learning Foundations";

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
      T(61, "Missing Value Imputation", "missing-value-imputation"),
      T(62, "Outlier Detection", "outlier-detection"),
      T(63, "Feature Scaling", "feature-scaling"),
      T(64, "Standardization", "standardization"),
      T(65, "Normalization", "normalization"),
      T(66, "Label Encoding", "label-encoding"),
      T(67, "One-Hot Encoding", "one-hot-encoding"),
      T(68, "Target Encoding", "target-encoding"),
      T(69, "Class Imbalance Handling", "class-imbalance-handling"),
      T(70, "Data Leakage Prevention", "data-leakage-prevention"),
    ],
  },
  {
    name: "Feature Engineering",
    slug: "feature-engineering",
    track: CML,
    topics: [
      T(71, "Feature Selection", "feature-selection"),
      T(72, "Feature Importance", "feature-importance"),
      T(73, "Correlation Analysis", "correlation-analysis"),
      T(74, "Mutual Information", "mutual-information"),
      T(75, "Polynomial Features", "polynomial-features"),
      T(76, "Interaction Features", "interaction-features"),
      T(77, "Binning", "binning"),
      T(78, "Dimensionality Reduction", "dimensionality-reduction"),
      T(79, "PCA", "pca"),
      T(80, "Feature Stores", "feature-stores"),
    ],
  },
  {
    name: "Model Evaluation",
    slug: "model-evaluation",
    track: CML,
    topics: [
      T(81, "Train Validation Test Split", "train-validation-test-split"),
      T(82, "K-Fold Cross Validation", "k-fold-cross-validation"),
      T(83, "Stratified K-Fold", "stratified-k-fold"),
      T(84, "Leave-One-Out Validation", "leave-one-out-validation"),
      T(85, "Bias-Variance Tradeoff", "bias-variance-tradeoff"),
      T(86, "Overfitting", "overfitting"),
      T(87, "Underfitting", "underfitting"),
      T(88, "Confusion Matrix", "confusion-matrix"),
      T(89, "ROC Curve", "roc-curve"),
      T(90, "Precision Recall Curve", "precision-recall-curve"),
      T(91, "AUC ROC", "auc-roc"),
      T(92, "F1 Score", "f1-score"),
      T(93, "Log Loss", "log-loss"),
      T(94, "Calibration", "calibration"),
      T(95, "Model Explainability", "model-explainability"),
    ],
  },
  {
    name: "Linear Models",
    slug: "linear-models",
    track: CML,
    topics: [
      T(96, "Linear Regression", "linear-regression"),
      T(97, "Multiple Linear Regression", "multiple-linear-regression"),
      T(98, "Ridge Regression", "ridge-regression"),
      T(99, "Lasso Regression", "lasso-regression"),
      T(100, "Elastic Net", "elastic-net"),
      T(101, "Logistic Regression", "logistic-regression"),
      T(102, "Multinomial Logistic Regression", "multinomial-logistic-regression"),
      T(103, "Generalized Linear Models", "generalized-linear-models"),
      T(104, "Regularization", "regularization"),
      T(105, "Interpretability of Linear Models", "interpretability-of-linear-models"),
    ],
  },
  {
    name: "Tree-Based Models",
    slug: "tree-based-models",
    track: CML,
    topics: [
      T(106, "Decision Trees", "decision-trees"),
      T(107, "Tree Pruning", "tree-pruning"),
      T(108, "CART", "cart"),
      T(109, "Random Forest", "random-forest"),
      T(110, "Extra Trees", "extra-trees"),
      T(111, "AdaBoost", "adaboost"),
      T(112, "Gradient Boosting", "gradient-boosting"),
      T(113, "XGBoost", "xgboost"),
      T(114, "LightGBM", "lightgbm"),
      T(115, "CatBoost", "catboost"),
      T(116, "Feature Importance in Trees", "feature-importance-in-trees"),
      T(117, "SHAP for Trees", "shap-for-trees"),
      T(118, "Monotonic Constraints", "monotonic-constraints"),
      T(119, "Hyperparameter Tuning", "hyperparameter-tuning"),
      T(120, "Ensemble Stacking", "ensemble-stacking"),
    ],
  },
  {
    name: "Distance-Based Models",
    slug: "distance-based-models",
    track: CML,
    topics: [
      T(121, "K Nearest Neighbors", "k-nearest-neighbors"),
      T(122, "Approximate Nearest Neighbors", "approximate-nearest-neighbors"),
      T(123, "Distance Metrics", "distance-metrics"),
      T(124, "Kernel Density Estimation", "kernel-density-estimation"),
      T(125, "Local Outlier Factor", "local-outlier-factor"),
      T(126, "Nearest Neighbor Search", "nearest-neighbor-search"),
      T(127, "KD Trees", "kd-trees"),
      T(128, "Ball Trees", "ball-trees"),
      T(129, "Similarity Search", "similarity-search"),
      T(130, "Metric Learning", "metric-learning"),
    ],
  },
  {
    name: "Kernel Methods",
    slug: "kernel-methods",
    track: CML,
    topics: [
      T(131, "Support Vector Machines", "support-vector-machines"),
      T(132, "Linear SVM", "linear-svm"),
      T(133, "Kernel Trick", "kernel-trick"),
      T(134, "RBF Kernel", "rbf-kernel"),
      T(135, "Polynomial Kernel", "polynomial-kernel"),
      T(136, "Support Vector Regression", "support-vector-regression"),
      T(137, "Margin Maximization", "margin-maximization"),
      T(138, "Hinge Loss", "hinge-loss"),
      T(139, "Kernel PCA", "kernel-pca"),
      T(140, "One-Class SVM", "one-class-svm"),
    ],
  },
  {
    name: "Probabilistic Models",
    slug: "probabilistic-models",
    track: CML,
    topics: [
      T(141, "Naive Bayes", "naive-bayes"),
      T(142, "Gaussian Naive Bayes", "gaussian-naive-bayes"),
      T(143, "Bayesian Networks", "bayesian-networks"),
      T(144, "Hidden Markov Models", "hidden-markov-models"),
      T(145, "Expectation Maximization", "expectation-maximization"),
      T(146, "Gaussian Mixture Models", "gaussian-mixture-models"),
      T(147, "Markov Random Fields", "markov-random-fields"),
      T(148, "Probabilistic Graphical Models", "probabilistic-graphical-models"),
      T(149, "Bayesian Optimization", "bayesian-optimization"),
      T(150, "Uncertainty Estimation", "uncertainty-estimation"),
    ],
  },
  {
    name: "Modern ML",
    slug: "modern-ml",
    track: CML,
    topics: [
      T(151, "Causal Inference", "causal-inference"),
      T(152, "Counterfactual Analysis", "counterfactual-analysis"),
      T(153, "Uplift Modeling", "uplift-modeling"),
      T(154, "Time Series Forecasting", "time-series-forecasting"),
      T(155, "Prophet", "prophet"),
      T(156, "Chronos", "chronos"),
      T(157, "TimeGPT", "timegpt"),
      T(158, "TabPFN", "tabpfn"),
      T(159, "AutoML", "automl"),
      T(160, "Data-Centric AI", "data-centric-ai"),
    ],
  },
  // ————————————————————————————— Deep Learning Foundations —————————————————————————————
  // First two subdomains are fully built; the rest are locked behind a subscription.
  {
    name: "Neural Network Basics",
    slug: "neural-network-basics",
    track: DLF,
    topics: [
      T(161, "Perceptron", "perceptron"),
      T(162, "Multi-Layer Perceptron (MLP)", "multi-layer-perceptron"),
      T(163, "Feed Forward Networks", "feed-forward-networks"),
      T(164, "Universal Approximation Theorem", "universal-approximation"),
      T(165, "Forward Propagation", "forward-propagation"),
      T(166, "Backpropagation", "backpropagation"),
      T(167, "Computational Graphs", "computational-graphs"),
      T(168, "Chain Rule", "chain-rule"),
      T(169, "Gradient Flow", "gradient-flow"),
      T(170, "Loss Functions", "loss-functions"),
    ],
  },
  {
    name: "Activation Functions",
    slug: "activation-functions",
    track: DLF,
    topics: [
      T(171, "Sigmoid", "sigmoid"),
      T(172, "Tanh", "tanh"),
      T(173, "ReLU", "relu"),
      T(174, "Leaky ReLU", "leaky-relu"),
      T(175, "PReLU", "prelu"),
      T(176, "ELU", "elu"),
      T(177, "GELU", "gelu"),
      T(178, "Swish", "swish"),
      T(179, "Softplus", "softplus"),
      T(180, "Softmax", "softmax"),
    ],
  },
  {
    name: "Optimization (DL)",
    slug: "dl-optimization",
    track: DLF,
    locked: true,
    topics: [
      LT(181, "Gradient Descent", "dl-gradient-descent"),
      LT(182, "Stochastic Gradient Descent", "stochastic-gradient-descent"),
      LT(183, "Mini-Batch Gradient Descent", "mini-batch-gradient-descent"),
      LT(184, "Momentum", "momentum"),
      LT(185, "Nesterov Momentum", "nesterov-momentum"),
      LT(186, "AdaGrad", "adagrad"),
      LT(187, "RMSProp", "rmsprop"),
      LT(188, "Adam", "adam"),
      LT(189, "AdamW", "adamw"),
      LT(190, "Learning Rate Scheduling", "learning-rate-scheduling"),
    ],
  },
  {
    name: "Training Dynamics",
    slug: "training-dynamics",
    track: DLF,
    locked: true,
    topics: [
      LT(191, "Weight Initialization", "weight-initialization"),
      LT(192, "Xavier Initialization", "xavier-initialization"),
      LT(193, "He Initialization", "he-initialization"),
      LT(194, "Vanishing Gradients", "vanishing-gradients"),
      LT(195, "Exploding Gradients", "exploding-gradients"),
      LT(196, "Gradient Clipping", "gradient-clipping"),
      LT(197, "Batch Size Selection", "batch-size-selection"),
      LT(198, "Epochs vs Iterations", "epochs-vs-iterations"),
      LT(199, "Early Stopping", "early-stopping"),
      LT(200, "Checkpointing", "checkpointing"),
    ],
  },
  {
    name: "Regularization",
    slug: "regularization",
    track: DLF,
    locked: true,
    topics: [
      LT(201, "L1 Regularization", "l1-regularization"),
      LT(202, "L2 Regularization", "l2-regularization"),
      LT(203, "Weight Decay", "weight-decay"),
      LT(204, "Dropout", "dropout"),
      LT(205, "DropConnect", "dropconnect"),
      LT(206, "Label Smoothing", "label-smoothing"),
      LT(207, "Data Augmentation", "data-augmentation"),
      LT(208, "Mixup", "mixup"),
      LT(209, "CutMix", "cutmix"),
      LT(210, "Stochastic Depth", "stochastic-depth"),
    ],
  },
  {
    name: "Normalization",
    slug: "normalization",
    track: DLF,
    locked: true,
    topics: [
      LT(211, "Batch Normalization", "batch-normalization"),
      LT(212, "Layer Normalization", "layer-normalization"),
      LT(213, "Group Normalization", "group-normalization"),
      LT(214, "Instance Normalization", "instance-normalization"),
      LT(215, "Weight Normalization", "weight-normalization"),
      LT(216, "Feature Standardization", "feature-standardization"),
      LT(217, "Internal Covariate Shift", "internal-covariate-shift"),
      LT(218, "Normalization Placement", "normalization-placement"),
      LT(219, "Pre-Norm Networks", "pre-norm-networks"),
      LT(220, "Post-Norm Networks", "post-norm-networks"),
    ],
  },
  {
    name: "Loss Functions (DL)",
    slug: "dl-loss-functions",
    track: DLF,
    locked: true,
    topics: [
      LT(221, "Mean Squared Error", "mean-squared-error"),
      LT(222, "Mean Absolute Error", "mean-absolute-error"),
      LT(223, "Huber Loss", "huber-loss"),
      LT(224, "Cross-Entropy Loss", "cross-entropy-loss"),
      LT(225, "Binary Cross-Entropy", "binary-cross-entropy"),
      LT(226, "Categorical Cross-Entropy", "categorical-cross-entropy"),
      LT(227, "Focal Loss", "focal-loss"),
      LT(228, "Hinge Loss", "hinge-loss-dl"),
      LT(229, "KL Divergence Loss", "kl-divergence-loss"),
      LT(230, "Contrastive Loss", "contrastive-loss"),
    ],
  },
  {
    name: "Representation Learning",
    slug: "representation-learning",
    track: DLF,
    locked: true,
    topics: [
      LT(231, "Embeddings", "embeddings"),
      LT(232, "Autoencoders", "autoencoders"),
      LT(233, "Variational Autoencoders", "variational-autoencoders"),
      LT(234, "Denoising Autoencoders", "denoising-autoencoders"),
      LT(235, "Self-Supervised Learning", "self-supervised-learning"),
      LT(236, "Contrastive Learning", "contrastive-learning"),
      LT(237, "Transfer Learning", "transfer-learning"),
      LT(238, "Fine-Tuning", "fine-tuning"),
      LT(239, "Feature Extraction", "feature-extraction"),
      LT(240, "Manifold Learning", "manifold-learning"),
    ],
  },
  {
    name: "Training Infrastructure",
    slug: "training-infrastructure",
    track: DLF,
    locked: true,
    topics: [
      LT(241, "GPU Training", "gpu-training"),
      LT(242, "Mixed Precision Training", "mixed-precision-training"),
      LT(243, "Gradient Accumulation", "gradient-accumulation"),
      LT(244, "Distributed Training", "distributed-training"),
      LT(245, "Data Parallelism", "data-parallelism"),
      LT(246, "Model Parallelism", "model-parallelism"),
      LT(247, "Checkpoint Averaging", "checkpoint-averaging"),
      LT(248, "Learning Rate Warmup", "learning-rate-warmup"),
      LT(249, "Curriculum Learning", "curriculum-learning"),
      LT(250, "Hyperparameter Tuning", "hyperparameter-tuning"),
    ],
  },
  {
    name: "Modern Deep Learning",
    slug: "modern-deep-learning",
    track: DLF,
    locked: true,
    topics: [
      LT(251, "Residual Connections", "residual-connections"),
      LT(252, "Skip Connections", "skip-connections"),
      LT(253, "Attention Mechanisms", "attention-mechanisms"),
      LT(254, "Layer Scaling", "layer-scaling"),
      LT(255, "Stochastic Weight Averaging", "stochastic-weight-averaging"),
      LT(256, "Ensemble Methods", "dl-ensemble-methods"),
      LT(257, "Knowledge Distillation", "knowledge-distillation"),
      LT(258, "Neural Architecture Search", "neural-architecture-search"),
      LT(259, "Lottery Ticket Hypothesis", "lottery-ticket-hypothesis"),
      LT(260, "Model Evaluation (DL)", "dl-model-evaluation"),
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
