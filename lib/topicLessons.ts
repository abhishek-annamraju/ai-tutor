/**
 * Authored lesson content for activated expansion topics (non-flagship), written from each topic's
 * curriculum Details. Rendered by ExpansionTopicView with a real interactive visualization chosen by
 * `viz` and foregrounded by `focus`. Flagship concepts keep their richer content in lib/concepts.ts.
 */
import type { TopicVizKind } from "@/components/visualizations/TopicViz";
import type { ApplyScenario, MissionChallenge, PredictionQuestion } from "@/lib/concepts";

export type TopicLesson = {
  slug: string;
  title: string;
  emoji: string;
  subdomainName: string;
  oneLiner: string;
  intuition: string;
  formula?: string;
  example: string;
  whereUsed: string;
  viz: TopicVizKind;
  /** Which measure/mode the shared visualization should foreground. */
  focus: string;
  /** A Socratic prompt to seed the Veda tutor. */
  interactPrompt: string;

  // ——— Full-parity fields (present once a subdomain is upgraded to the flagship flow) ———
  /** Curiosity hook shown as the opening beat. */
  context?: { hook: string; question: string };
  /** Predict-and-reveal question. */
  predict?: PredictionQuestion;
  /** One-line intro above the interactive visualization. */
  visualizeIntro?: string;
  /** Three think-before-reveal Use-it scenarios. */
  applyScenarios?: ApplyScenario[];
  /** The graded on-the-job challenge. */
  missionChallenge?: MissionChallenge;
};

/** A lesson has the full flagship flow once these fields are authored. */
export function isFullLesson(l: TopicLesson): boolean {
  return !!(l.context && l.predict && l.applyScenarios?.length && l.missionChallenge);
}

const L = (l: TopicLesson) => l;

const LESSONS: TopicLesson[] = [
  // ————————————————————————————— Similarity & Distance —————————————————————————————
  L({
    slug: "distance-metrics", title: "Distance Metrics", emoji: "📏", subdomainName: "Similarity & Distance",
    oneLiner: "A distance metric turns 'how alike are these two things?' into a single number — smaller means more similar.",
    intuition: "Each way of measuring 'how far apart' is a different lens on similarity. Straight-line (Euclidean) and grid-walking (Manhattan) are the two you reach for most, and they can disagree about which pair is closest.",
    formula: "d(a,b) ≥ 0,  d(a,a) = 0,  d(a,b) = d(b,a)",
    example: "On a map, Euclidean is the crow's flight; Manhattan is what your car drives along the streets — usually longer.",
    whereUsed: "k-NN, k-means, vector search and anomaly detection all rank or group points by a distance metric — the choice quietly defines what 'similar' means.",
    viz: "distance", focus: "all", interactPrompt: "When would Euclidean and Manhattan distance disagree about which point is closer?",
  }),
  L({
    slug: "euclidean-distance", title: "Euclidean Distance", emoji: "📐", subdomainName: "Similarity & Distance",
    oneLiner: "Euclidean distance is the straight-line distance between two points — Pythagoras in n dimensions.",
    intuition: "Drop a ruler between the points. Because it squares each coordinate gap, a single large difference dominates the total.",
    formula: "d(a,b) = √( Σ (aᵢ − bᵢ)² )",
    example: "Two songs as (tempo, loudness): the straight-line gap is how different they feel overall, weighting a big tempo gap heavily.",
    whereUsed: "The default in k-means and k-NN, and the L2 term behind least-squares. It assumes comparable scales, so features usually need standardizing first.",
    viz: "distance", focus: "euclidean", interactPrompt: "Why does Euclidean distance care so much about one very large difference in a single dimension?",
  }),
  L({
    slug: "manhattan-distance", title: "Manhattan Distance", emoji: "🚕", subdomainName: "Similarity & Distance",
    oneLiner: "Manhattan (taxicab) distance sums the absolute gaps along each axis — the distance you'd travel on a grid.",
    intuition: "You can't cut through buildings; you walk along blocks. No single dimension dominates the way it does for Euclidean.",
    formula: "d(a,b) = Σ |aᵢ − bᵢ|",
    example: "Google-Maps driving distance in a gridded city: two avenues over and three streets up is 5 blocks, whatever the diagonal says.",
    whereUsed: "Preferred in very high dimensions and underlies L1 regularization (Lasso), which drives weights to exactly zero.",
    viz: "distance", focus: "manhattan", interactPrompt: "When is summing absolute gaps (Manhattan) more honest than the straight-line distance?",
  }),
  L({
    slug: "cosine-similarity", title: "Cosine Similarity", emoji: "🧭", subdomainName: "Similarity & Distance",
    oneLiner: "Cosine similarity measures the angle between two vectors, ignoring length — 1 = same direction, 0 = unrelated, −1 = opposite.",
    intuition: "It asks 'are we pointing the same way?' not 'did we walk the same distance?' Two documents on one topic point the same way even if one is far longer.",
    formula: "cos(θ) = (a · b) / (‖a‖ · ‖b‖)",
    example: "Compare papers by word-frequency vectors: a long paper and a short abstract on the same subject have high cosine similarity despite a large Euclidean gap.",
    whereUsed: "The default for embeddings in semantic search, RAG retrieval and recommendation — magnitude (length) shouldn't count, only direction (meaning).",
    viz: "distance", focus: "cosine", interactPrompt: "Why can two points be far apart in Euclidean distance yet have cosine similarity near 1?",
  }),
  L({
    slug: "mahalanobis-distance", title: "Mahalanobis Distance", emoji: "🎯", subdomainName: "Similarity & Distance",
    oneLiner: "Mahalanobis distance measures how unusual a point is relative to a whole dataset, accounting for spread and correlations.",
    intuition: "It reshapes space by the data's covariance, so 'far' means far along the directions the data actually varies. A point can be close in raw units yet very unusual for this cloud.",
    formula: "d(x) = √( (x − μ)ᵀ Σ⁻¹ (x − μ) )",
    example: "2.0 m tall and 55 kg are each plausible, but that combination is far from the height–weight cloud — Mahalanobis flags it where Euclidean wouldn't.",
    whereUsed: "Anomaly and fraud detection, and Gaussian models — it's the exponent inside a multivariate normal, i.e. how 'surprising' a point is.",
    viz: "distance", focus: "mahalanobis", interactPrompt: "How can a point be a Mahalanobis outlier even though each coordinate looks normal on its own?",
  }),

  // ————————————————————————————— Linear Algebra —————————————————————————————
  L({
    slug: "matrix-factorization", title: "Matrix Factorization", emoji: "🧩", subdomainName: "Linear Algebra",
    oneLiner: "Matrix factorization decomposes one matrix into a product of simpler ones that reveal its structure.",
    intuition: "Like factoring a number into primes, splitting A = B·C exposes hidden building blocks — rotations, stretches, or latent factors — that are easier to reason about and compress.",
    formula: "A = B · C   (e.g. A = U Σ Vᵀ)",
    example: "Netflix's rating matrix (users × movies) factors into user-taste × movie-trait matrices — the basis of collaborative-filtering recommendations.",
    whereUsed: "Recommender systems, dimensionality reduction (PCA/SVD), topic modeling, and solving linear systems efficiently.",
    viz: "linalg", focus: "factorization", interactPrompt: "How does splitting a matrix into simpler factors make it easier to compress or interpret?",
    context: { hook: "One giant table of who-rated-what hides just a few simple tastes. Can you pull them back out?", question: "How do you split a complicated matrix into pieces simple enough to store cheaply and understand?" },
    visualizeIntro: "Tune the matrix and watch its action split into rotate → stretch → rotate; those singular directions are what factorization exposes.",
    predict: {
      question: "You factor A = B·C into two skinny matrices. Compared to storing A directly, the factors usually take…",
      options: ["Much less storage", "Exactly the same", "Much more", "It depends on A's colour"],
      correctIndex: 0,
      reveal: "If A is m×n but its real structure is low rank r, then B (m×r) and C (r×n) store far fewer numbers — that compression is the whole point.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", setup: "A huge spreadsheet of users × movies is mostly blank and repetitive. What's really going on underneath?", payoff: "A few hidden 'taste' factors explain most ratings — factorization recovers them, which is how recommendations fill in the blanks." },
      { level: "ml", label: "In ML", setup: "You want to shrink a 10000×10000 weight matrix without losing much. What do you try?", payoff: "Low-rank factorization: approximate it as two skinny matrices, slashing parameters — the idea behind LoRA fine-tuning." },
      { level: "real-world", label: "Real-world", setup: "Latent Semantic Analysis factors a word×document matrix. What falls out?", payoff: "Latent 'topics' — directions grouping related words and documents, which powered early semantic search." },
    ],
    missionChallenge: {
      scenario: "A recommender stores a full 1M×50k rating matrix and it's too big to serve.",
      task: "What's the most effective fix?",
      options: [
        { label: "Factor it into low-rank user and item matrices and store those", correct: true, explanation: "Most of the signal is low-rank, so two skinny factors reproduce the ratings at a fraction of the size — standard collaborative filtering." },
        { label: "Round every rating to the nearest integer", correct: false, explanation: "Ratings are already small integers; rounding saves almost nothing and ignores the matrix's structure." },
        { label: "Delete users who rated few items", correct: false, explanation: "That throws away real users and data instead of exploiting the underlying low-rank structure." },
      ],
    },
  }),
  L({
    slug: "eigenvectors", title: "Eigenvectors", emoji: "➡️", subdomainName: "Linear Algebra",
    oneLiner: "An eigenvector is a direction that a matrix only stretches or shrinks — never rotates.",
    intuition: "Most vectors get knocked off their line when you apply a matrix. Eigenvectors are the special directions that stay on their own line; they reveal the transformation's natural axes.",
    formula: "A v = λ v",
    example: "Spin a globe: the axis through the poles doesn't move — that axis is the rotation's eigenvector.",
    whereUsed: "PCA's principal directions are eigenvectors of the covariance matrix; PageRank is the leading eigenvector of the web's link matrix.",
    viz: "linalg", focus: "eigen", interactPrompt: "Drag v onto an eigen-direction (dashed line). What happens to Av compared to v there?",
    context: { hook: "Apply a matrix to a hundred arrows and most swing wildly. A rare few refuse to turn. Why?", question: "Are there directions a transformation leaves pointing the same way — only longer or shorter?" },
    visualizeIntro: "Drag v around. The dashed lines are A's eigen-directions — land on one and Av stays parallel to v.",
    predict: {
      question: "You multiply a vector by A and it lands on the same line it started on, just rescaled. That vector is…",
      options: ["An eigenvector of A", "Always the zero vector", "Always the x-axis", "Impossible"],
      correctIndex: 0,
      reveal: "Exactly — a vector that stays on its own line under A is an eigenvector, and the amount it rescales by is its eigenvalue.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", setup: "Spin a globe. Which points don't move at all?", payoff: "The two poles — the rotation's axis is its eigenvector; everything else circles around it." },
      { level: "ml", label: "In ML", setup: "PCA needs the directions your data varies most along. Where does it get them?", payoff: "They're the eigenvectors of the covariance matrix — the data's own natural axes." },
      { level: "real-world", label: "Real-world", setup: "Google ranks pages from the web's giant link matrix. What quantity is PageRank?", payoff: "The leading eigenvector of that matrix — the steady-state importance of every page." },
    ],
    missionChallenge: {
      scenario: "You run PCA but the 'principal directions' come out looking random and useless.",
      task: "What's the first thing to check?",
      options: [
        { label: "Whether the data was centered (and scaled) before computing the covariance eigenvectors", correct: true, explanation: "Eigenvectors of the covariance are only meaningful on centered, usually scaled data; skipping that yields meaningless directions." },
        { label: "Whether you used enough decimal places", correct: false, explanation: "Precision isn't the issue — the directions themselves are wrong, which points to preprocessing." },
        { label: "Whether the matrix is square", correct: false, explanation: "Covariance matrices are always square, so that can't be the problem." },
      ],
    },
  }),
  L({
    slug: "eigenvalues", title: "Eigenvalues", emoji: "🔎", subdomainName: "Linear Algebra",
    oneLiner: "An eigenvalue is how much its eigenvector gets stretched (λ>1) or shrunk (0<λ<1) — or flipped (λ<0).",
    intuition: "If the eigenvector says 'which direction is special,' the eigenvalue says 'by how much.' Big eigenvalues mark the directions where a transformation (or dataset) has the most action.",
    formula: "A v = λ v   →  λ is the scale factor",
    example: "In PCA, the largest eigenvalue is the direction of greatest variance — the axis your data spreads out along most.",
    whereUsed: "Stability analysis, variance ranking in PCA, spectral clustering, and diagnosing whether an iteration will converge or blow up.",
    viz: "linalg", focus: "eigenvalues", interactPrompt: "What does it mean for the data or transformation when one eigenvalue is much larger than the other?",
    context: { hook: "Two special directions survive a transformation. One barely changes; the other explodes. The difference is a single number.", question: "Once you know a direction is special, how do you measure how much it matters?" },
    visualizeIntro: "Change the matrix and watch the eigenvalues readout — each one is how strongly its eigen-direction gets stretched.",
    predict: {
      question: "Along an eigenvector, applying A multiplies its length by λ. If λ = 3, the vector…",
      options: ["Triples in length, same direction", "Rotates 60°", "Shrinks to a third", "Vanishes"],
      correctIndex: 0,
      reveal: "λ is the pure scale factor along that eigenvector: λ=3 stretches ×3, 0<λ<1 shrinks, and negative λ flips it around.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", setup: "Two speakers both resonate, but one hums faintly and the other rattles the room. What differs?", payoff: "The size of the response — like a small vs large eigenvalue along each vibration mode." },
      { level: "ml", label: "In ML", setup: "PCA reports eigenvalues 40, 8, 0.2. How many components should you probably keep?", payoff: "About two — the tiny 0.2 direction carries almost no variance, so it's safe to drop." },
      { level: "real-world", label: "Real-world", setup: "An iterative process has an eigenvalue with magnitude greater than 1. What happens over time?", payoff: "It blows up along that direction — large eigenvalues are the signature of instability or divergence." },
    ],
    missionChallenge: {
      scenario: "A PCA scree plot shows eigenvalues 50, 45, 40, 38, 35 — all similar.",
      task: "What does that tell you?",
      options: [
        { label: "Variance is spread across many directions, so reducing dimensions will lose a lot", correct: true, explanation: "When eigenvalues are all comparable, no few directions dominate — cutting components discards real signal." },
        { label: "You should keep only the first component", correct: false, explanation: "With near-equal eigenvalues the first isn't special; keeping one would throw away most of the variance." },
        { label: "The data is definitely corrupted", correct: false, explanation: "Flat eigenvalue spectra are normal for genuinely high-dimensional data — informative, not corrupt." },
      ],
    },
  }),
  L({
    slug: "svd", title: "Singular Value Decomposition (SVD)", emoji: "🌀", subdomainName: "Linear Algebra",
    oneLiner: "SVD factors any matrix into rotate → stretch → rotate, exposing its most important directions.",
    intuition: "A = U Σ Vᵀ: Vᵀ rotates the input, Σ stretches along axes by the singular values, U rotates to the output. Keep only the biggest singular values and you keep most of the information.",
    formula: "A = U Σ Vᵀ",
    example: "Image compression: keep the top singular values and the picture is nearly identical at a fraction of the storage.",
    whereUsed: "Dimensionality reduction, latent semantic analysis, recommender systems, noise reduction, and PCA (which is SVD on centered data).",
    viz: "linalg", focus: "svd", interactPrompt: "Why does keeping only the largest singular values preserve most of a matrix's information?",
    context: { hook: "Any matrix at all — rectangular, messy, huge — is secretly just rotate, stretch, rotate.", question: "Is there one decomposition that works for every matrix and reveals its most important directions?" },
    visualizeIntro: "The matrix's action decomposes into rotate → stretch → rotate; the biggest stretch is its top singular direction.",
    predict: {
      question: "In A = UΣVᵀ the singular values in Σ are sorted largest-first. Dropping the smallest ones…",
      options: ["Keeps a close approximation of A", "Destroys A completely", "Rotates A by 90°", "Makes A larger"],
      correctIndex: 0,
      reveal: "The largest singular values carry most of A's 'energy,' so truncating the smallest gives the best low-rank approximation — the math behind compression.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", setup: "A photo is 4000×3000 pixels but mostly smooth sky and wall. Can it shrink a lot?", payoff: "Yes — keep the top singular values of the image matrix and it looks nearly identical at far smaller size." },
      { level: "ml", label: "In ML", setup: "You have a sparse word×document matrix and want dense topic vectors. What do you run?", payoff: "Truncated SVD (LSA) — the top singular directions become the latent semantic space." },
      { level: "real-world", label: "Real-world", setup: "A sensor matrix has a few strong patterns buried in static. How do you denoise it?", payoff: "Reconstruct from only the top singular values; the small ones were mostly noise." },
    ],
    missionChallenge: {
      scenario: "You truncate an image's SVD to rank 5 and it looks blocky and wrong.",
      task: "What's the fix?",
      options: [
        { label: "Keep more singular values (higher rank) until quality is acceptable", correct: true, explanation: "Rank 5 retained too little energy; raising the rank trades size for fidelity until it looks right." },
        { label: "Multiply the image by 2", correct: false, explanation: "Scaling brightness can't restore the detail that truncation removed." },
        { label: "Transpose the image", correct: false, explanation: "Transposing swaps axes; it doesn't recover discarded singular components." },
      ],
    },
  }),
  L({
    slug: "pca", title: "Principal Component Analysis (PCA)", emoji: "📉", subdomainName: "Linear Algebra",
    oneLiner: "PCA finds the few directions your data varies most along and projects onto them, dropping the rest.",
    intuition: "It's SVD plus a filter: keep the largest singular values, project the data into that lower-dimensional space, and lose as little spread as possible.",
    formula: "keep top-k eigenvectors of the covariance Σ",
    example: "Individual movie ratings (high-dimensional) collapse into a few 'genre taste' axes that explain most of who likes what.",
    whereUsed: "Visualization, denoising, feature compression before modeling, and speeding up training on wide data.",
    viz: "linalg", focus: "pca", interactPrompt: "What information about the data does PCA deliberately throw away, and why is that usually fine?",
    context: { hook: "A thousand movie-rating columns, and it turns out people mostly differ along just two or three tastes.", question: "How do you shrink many correlated features into a few meaningful ones without losing much?" },
    visualizeIntro: "The longest eigen-direction is the first principal component — the axis the data varies most along.",
    predict: {
      question: "PCA projects data onto its top few principal components. Those components are chosen to…",
      options: ["Capture the most variance", "Be alphabetical", "Match the first columns", "Minimize the mean"],
      correctIndex: 0,
      reveal: "PCA keeps the directions of greatest variance (the top eigenvectors of the covariance) — the axes along which the data actually spreads.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", setup: "You describe people by 50 correlated body measurements. Could two numbers capture most of it?", payoff: "Often yes — roughly 'overall size' and 'build,' which are the first two principal components." },
      { level: "ml", label: "In ML", setup: "Training is slow on 2,000 correlated features. What's a fast baseline reduction?", payoff: "PCA down to ~50 components — keeps most variance while shrinking the model and speeding training." },
      { level: "real-world", label: "Real-world", setup: "You want to plot high-dimensional embeddings in 2D. What's the classic first tool?", payoff: "PCA to 2 components for a quick linear projection (before reaching for t-SNE or UMAP)." },
    ],
    missionChallenge: {
      scenario: "After reducing to 2 PCA components, your classifier's accuracy collapses.",
      task: "Most likely explanation?",
      options: [
        { label: "The discriminative signal lived in low-variance directions PCA dropped", correct: true, explanation: "PCA is unsupervised and keeps high-variance directions, which aren't always the ones that separate classes — so it can discard the useful axis." },
        { label: "PCA always hurts accuracy", correct: false, explanation: "PCA is often neutral or helpful; the real issue is that variance ≠ class-relevance here." },
        { label: "You needed to shuffle the data first", correct: false, explanation: "Shuffling rows doesn't change which directions carry variance." },
      ],
    },
  }),
  L({
    slug: "orthogonality", title: "Orthogonality", emoji: "⊥", subdomainName: "Linear Algebra",
    oneLiner: "Two vectors are orthogonal when their dot product is zero — they share no common direction.",
    intuition: "Orthogonal directions are independent: moving along one tells you nothing about the other. That independence makes bases clean and computations stable.",
    formula: "a · b = 0  ⇔  a ⟂ b",
    example: "The x- and y-axes are orthogonal; knowing how far right you are says nothing about how far up. Orthogonal features carry non-redundant information.",
    whereUsed: "Orthonormal bases (QR, Fourier), decorrelated features, and numerically stable solvers all lean on orthogonality.",
    viz: "linalg", focus: "orthogonality", interactPrompt: "Why are orthogonal features desirable, and how does the dot product detect it?",
    context: { hook: "Two features that secretly say the same thing quietly waste your model's capacity. How would you tell?", question: "When do two directions carry completely independent information?" },
    visualizeIntro: "Watch the transformed-basis dot-product readout — zero means the columns stay perpendicular (orthogonal).",
    predict: {
      question: "Two vectors are orthogonal exactly when their dot product equals…",
      options: ["0", "1", "their lengths multiplied", "−1"],
      correctIndex: 0,
      reveal: "a·b = 0 means the angle between them is 90° — no shared direction at all, so they're orthogonal and independent.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", setup: "You track 'height in cm' and 'height in inches' as two features. Any problem?", payoff: "They're perfectly redundant — the opposite of orthogonal — so one adds no new information." },
      { level: "ml", label: "In ML", setup: "Why do orthonormal weight initializations help very deep networks?", payoff: "Orthogonal directions preserve signal magnitude across layers, easing vanishing/exploding activations." },
      { level: "real-world", label: "Real-world", setup: "PCA components come out mutually orthogonal by construction. Why is that handy?", payoff: "Each captures non-overlapping variance, so they can be interpreted and dropped independently." },
    ],
    missionChallenge: {
      scenario: "Two input features are almost perfectly correlated and your linear model's coefficients swing wildly.",
      task: "What's going on?",
      options: [
        { label: "Near-collinear (non-orthogonal) features make the solution ill-conditioned", correct: true, explanation: "When features aren't independent the model can't tell them apart, so coefficients become unstable — drop or combine one, or regularize." },
        { label: "The learning rate is too low", correct: false, explanation: "Instability from collinearity isn't a step-size problem." },
        { label: "You simply need more epochs", correct: false, explanation: "More training won't fix a redundant, ill-conditioned feature set." },
      ],
    },
  }),
  L({
    slug: "norms", title: "Norms (L1, L2)", emoji: "📶", subdomainName: "Linear Algebra",
    oneLiner: "A norm measures the size (length) of a vector; L1 sums absolute parts, L2 is the straight-line length.",
    intuition: "L2 is ordinary distance from the origin (a circle of constant size). L1 is the taxicab length (a diamond). Their different shapes drive different behaviour when used as penalties.",
    formula: "‖v‖₁ = Σ|vᵢ|,   ‖v‖₂ = √(Σ vᵢ²)",
    example: "As regularizers: L2 (ridge) shrinks weights smoothly; L1 (lasso) pushes many weights to exactly zero, doing feature selection.",
    whereUsed: "Regularization, gradient clipping, normalization layers, and defining the distances above.",
    viz: "linalg", focus: "norms", interactPrompt: "Why does the L1 'diamond' push weights to exactly zero while the L2 'circle' doesn't?",
    context: { hook: "Two ways to measure 'how big is this vector' — and the choice decides whether your model zeroes features out.", question: "What does it even mean to measure the 'size' of a list of numbers, and why is there more than one answer?" },
    visualizeIntro: "The green circle is the L2 length; the amber diamond is the L1 length — notice the diamond's corners sit on the axes.",
    predict: {
      question: "Used as a regularization penalty, which norm tends to drive many weights to exactly zero?",
      options: ["L1", "L2", "Both equally", "Neither"],
      correctIndex: 0,
      reveal: "L1's diamond has corners on the axes, so the optimum often lands exactly on zero for some weights — that's lasso's feature selection. L2's round shape shrinks smoothly instead.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", setup: "You walk 3 blocks east and 4 north. 'How far' — 7 or 5?", payoff: "L1 says 7 (blocks walked); L2 says 5 (straight-line). Both are valid 'sizes' answering different questions." },
      { level: "ml", label: "In ML", setup: "Your model has 10,000 features but you suspect only a few matter. Which penalty?", payoff: "L1 (lasso) — it zeros out the irrelevant ones, giving a sparse, interpretable model." },
      { level: "real-world", label: "Real-world", setup: "Gradients occasionally explode during training. What norm-based trick helps?", payoff: "Gradient clipping by L2 norm — rescale the gradient whenever its length exceeds a threshold." },
    ],
    missionChallenge: {
      scenario: "You want a sparse model that keeps only the handful of genuinely predictive features.",
      task: "Which regularizer fits best?",
      options: [
        { label: "L1 (lasso) penalty", correct: true, explanation: "L1's geometry pushes many coefficients to exactly zero, performing feature selection — exactly what 'sparse' calls for." },
        { label: "L2 (ridge) penalty", correct: false, explanation: "L2 shrinks weights smoothly toward but not to zero, so it rarely produces true sparsity." },
        { label: "No regularization", correct: false, explanation: "Without a penalty the model keeps every feature — the opposite of sparse." },
      ],
    },
  }),

  // ————————————————————————————— Probability —————————————————————————————
  L({
    slug: "conditional-probability", title: "Conditional Probability", emoji: "🔗", subdomainName: "Probability",
    oneLiner: "Conditional probability is the chance of something given that you already know something else.",
    intuition: "Learning a fact shrinks the world of possibilities to those consistent with it, and you re-measure the chance inside that smaller world.",
    formula: "P(A | B) = P(A ∩ B) / P(B)",
    example: "The chance of rain is one number; the chance of rain given dark clouds is higher — the condition changes the estimate.",
    whereUsed: "Every predictive model estimates P(label | features); it's the backbone of classification and language modeling.",
    viz: "probability", focus: "conditional", interactPrompt: "Why can P(A|B) be very different from P(B|A)?",
  }),
  L({
    slug: "bayes-theorem", title: "Bayes Theorem", emoji: "🔄", subdomainName: "Probability",
    oneLiner: "Bayes' theorem updates a prior belief into a posterior belief after seeing evidence.",
    intuition: "Start with what you believed, weigh how well the evidence fits, and renormalize. Rare hypotheses need strong evidence to become likely.",
    formula: "P(H | E) = P(E | H) · P(H) / P(E)",
    example: "A 99%-accurate test for a rare disease still yields a low chance of actually being sick — the low base rate dominates (try it in the viz).",
    whereUsed: "Spam filters, medical diagnosis, A/B testing, and any system that updates beliefs as data arrives.",
    viz: "probability", focus: "bayes", interactPrompt: "With a rare base rate, why does even a very accurate test leave the posterior low?",
  }),
  L({
    slug: "likelihood", title: "Likelihood", emoji: "🎚️", subdomainName: "Probability",
    oneLiner: "Likelihood measures how well a particular model would have produced the data you actually observed.",
    intuition: "Probability runs a fixed model forward to predict data; likelihood runs backward — data is fixed, and you ask which model settings make it most plausible.",
    formula: "L(θ) = P(data | θ)",
    example: "Flipped 7 heads in 10 tosses: a coin with p=0.7 has higher likelihood of that outcome than a fair p=0.5 coin.",
    whereUsed: "The scoring function behind fitting almost every statistical model, and the log-likelihood is what most training objectives maximize.",
    viz: "probability", focus: "likelihood", interactPrompt: "What's the difference between the probability of the data and the likelihood of a model?",
  }),
  L({
    slug: "maximum-likelihood-estimation", title: "Maximum Likelihood Estimation", emoji: "📈", subdomainName: "Probability",
    oneLiner: "MLE picks the model settings that make the observed data as likely as possible.",
    intuition: "Turn every knob until the data you saw becomes the least surprising it can be. Training loops nudge parameters uphill in likelihood until they stop improving.",
    formula: "θ̂ = argmaxθ  P(data | θ)",
    example: "Estimating a coin's bias as (heads / total) is the MLE; it's the setting under which your exact observed flips are most probable.",
    whereUsed: "Fitting distributions, logistic/linear regression, and neural nets — minimizing cross-entropy is maximizing likelihood.",
    viz: "probability", focus: "mle", interactPrompt: "Why is minimizing cross-entropy loss the same as maximum likelihood estimation?",
  }),
  L({
    slug: "maximum-a-posteriori", title: "Maximum A Posteriori Estimation", emoji: "🧭", subdomainName: "Probability",
    oneLiner: "MAP is MLE plus a prior: pick the model that best fits the data while respecting what you already believe.",
    intuition: "Pure MLE can overfit small data. MAP tugs the estimate toward sensible prior beliefs, acting like built-in regularization.",
    formula: "θ̂ = argmaxθ  P(data | θ) · P(θ)",
    example: "One flip lands heads: MLE says p=1.0 (always heads); MAP with a 'coins are usually fair' prior returns something closer to 0.5.",
    whereUsed: "Regularized regression (L2 = Gaussian prior, L1 = Laplace prior), and any small-data estimate you want to keep sane.",
    viz: "probability", focus: "map", interactPrompt: "How does adding a prior (MAP) protect against overfitting when data is scarce?",
  }),
  L({
    slug: "bayesian-inference", title: "Bayesian Inference", emoji: "♻️", subdomainName: "Probability",
    oneLiner: "Bayesian inference is the repeating cycle: prior belief → observe data → posterior belief → repeat.",
    intuition: "Each posterior becomes the prior for the next round, so beliefs keep sharpening as evidence accumulates — learning as a loop, not a one-shot fit.",
    formula: "posterior ∝ likelihood × prior  (repeat)",
    example: "An email filter's confidence that a sender is spam updates message by message as new evidence arrives.",
    whereUsed: "Online learning, A/B testing, Bayesian optimization of hyperparameters, and probabilistic programming.",
    viz: "probability", focus: "inference", interactPrompt: "Why does today's posterior become tomorrow's prior in Bayesian inference?",
  }),
  L({
    slug: "posterior-distribution", title: "Posterior Distribution", emoji: "📊", subdomainName: "Probability",
    oneLiner: "The posterior is your full updated belief — a distribution over possibilities after seeing the evidence.",
    intuition: "Not just a single best guess but a whole shape: where its mass concentrates is what you now believe, and its width is how unsure you remain.",
    formula: "P(θ | data) ∝ P(data | θ) · P(θ)",
    example: "After a few clinical trials, the posterior over a drug's effect might peak at 'mildly effective' but still spread into 'no effect.'",
    whereUsed: "Uncertainty-aware predictions, credible intervals, and deciding when you have enough data to act.",
    viz: "probability", focus: "posterior", interactPrompt: "What does the width of the posterior tell you that a single point estimate hides?",
  }),
  L({
    slug: "prior-distribution", title: "Prior Distribution", emoji: "🌱", subdomainName: "Probability",
    oneLiner: "The prior is what you believed before seeing any of the current evidence.",
    intuition: "It encodes background knowledge or assumptions. A strong prior resists new data; a weak (flat) prior lets the data speak for itself.",
    formula: "P(θ)  — belief before data",
    example: "Before testing a brand-new coin, 'it's probably roughly fair' is a reasonable prior centered near 0.5.",
    whereUsed: "Regularization, cold-start recommendations, and injecting domain expertise where data is thin.",
    viz: "probability", focus: "prior", interactPrompt: "How does the strength of the prior change how much a single piece of evidence moves your belief?",
  }),
  L({
    slug: "probabilistic-graphical-models", title: "Probabilistic Graphical Models", emoji: "🕸️", subdomainName: "Probability",
    oneLiner: "PGMs draw variables as nodes and their probabilistic dependencies as edges, so complex joint distributions stay tractable.",
    intuition: "Instead of one giant probability table, connect only the variables that directly influence each other; the graph structure encodes what's independent of what.",
    formula: "P(x₁..xₙ) = Πᵢ P(xᵢ | parents(xᵢ))",
    example: "A medical Bayesian network links symptoms, diseases and risk factors, then infers the most probable diagnosis from observed symptoms.",
    whereUsed: "Bayesian networks, hidden Markov models, and diagnosis/causal-reasoning systems.",
    viz: "probability", focus: "pgm", interactPrompt: "How does a graph of dependencies make a huge joint distribution manageable?",
  }),

  // ————————————————————————————— Information Theory —————————————————————————————
  L({
    slug: "entropy", title: "Entropy", emoji: "🎲", subdomainName: "Information Theory",
    oneLiner: "Entropy measures the average uncertainty (in bits) of a distribution — how unpredictable it is.",
    intuition: "A fair coin (50/50) is maximally uncertain; a biased one is more predictable, so lower entropy. High entropy = chaos, low entropy = near-certain.",
    formula: "H(p) = − Σ pᵢ log₂ pᵢ",
    example: "A fair coin has 1 bit of entropy; a coin that lands heads 99% of the time has almost 0 — you can nearly always guess it.",
    whereUsed: "The theoretical limit of lossless compression, decision-tree splitting, and the foundation for cross-entropy loss.",
    viz: "infotheory", focus: "entropy", interactPrompt: "Which shape of distribution p maximizes entropy, and which minimizes it?",
  }),
  L({
    slug: "cross-entropy", title: "Cross Entropy", emoji: "🎯", subdomainName: "Information Theory",
    oneLiner: "Cross entropy is the average bits needed to describe reality p while using your model q's code.",
    intuition: "If your predicted distribution q matches reality p, cross entropy is minimal (just p's entropy). The more wrong and confident q is, the higher the penalty.",
    formula: "H(p,q) = − Σ pᵢ log₂ qᵢ",
    example: "A classifier that says '99% cat' on a dog pays a huge cross-entropy penalty; being wrong and confident is punished hardest.",
    whereUsed: "The standard classification loss in essentially every deep-learning framework.",
    viz: "infotheory", focus: "cross-entropy", interactPrompt: "Why does a confident wrong prediction cost far more cross-entropy than a hesitant one?",
  }),
  L({
    slug: "kl-divergence", title: "KL Divergence", emoji: "↔️", subdomainName: "Information Theory",
    oneLiner: "KL divergence is the extra bits you waste by using model q instead of the true distribution p.",
    intuition: "Cross entropy = entropy + KL. So KL isolates the avoidable error your model adds on top of reality's inherent uncertainty. It's zero only when q = p, and it's asymmetric.",
    formula: "KL(p‖q) = Σ pᵢ log₂ (pᵢ / qᵢ)",
    example: "If a hard exam costs everyone 10 marks but your own mistakes cost 8 extra, those 8 are the 'KL' — the penalty beyond the unavoidable difficulty.",
    whereUsed: "VAEs, distillation, RLHF (keeping a policy close to a reference), and variational inference.",
    viz: "infotheory", focus: "kl-divergence", interactPrompt: "Why is KL(p‖q) generally not equal to KL(q‖p)?",
  }),
  L({
    slug: "jensen-shannon-divergence", title: "Jensen-Shannon Divergence", emoji: "⚖️", subdomainName: "Information Theory",
    oneLiner: "JS divergence is a symmetric, bounded way to measure how different two distributions are.",
    intuition: "It compares each distribution to their average, so JS(p,q) = JS(q,p) and it never blows up to infinity — a friendlier cousin of KL.",
    formula: "JS(p,q) = ½KL(p‖m) + ½KL(q‖m),  m = (p+q)/2",
    example: "The original GAN objective effectively minimizes the JS divergence between real and generated data distributions.",
    whereUsed: "GAN training analysis, comparing corpora/embeddings, and clustering distributions.",
    viz: "infotheory", focus: "jensen-shannon-divergence", interactPrompt: "Why is a symmetric, bounded divergence like JS sometimes preferable to KL?",
  }),
  L({
    slug: "mutual-information", title: "Mutual Information", emoji: "🤝", subdomainName: "Information Theory",
    oneLiner: "Mutual information measures how much knowing one variable reduces uncertainty about another.",
    intuition: "It's the drop in entropy of Y once you learn X. Zero means independent; large means tightly coupled — and unlike correlation it catches non-linear links.",
    formula: "I(X;Y) = H(Y) − H(Y | X)",
    example: "Rain and umbrellas share high mutual information; rain and your shirt colour share almost none.",
    whereUsed: "Feature selection, representation learning (InfoNCE / contrastive learning), and measuring dependency.",
    viz: "infotheory", focus: "entropy", interactPrompt: "How is mutual information different from ordinary correlation?",
  }),
  L({
    slug: "information-gain", title: "Information Gain", emoji: "✂️", subdomainName: "Information Theory",
    oneLiner: "Information gain is how much a given piece of information reduces entropy — the payoff of asking a question.",
    intuition: "Pick the split that removes the most uncertainty about the label. It's mutual information applied to 'before vs after' a decision.",
    formula: "IG = H(before) − H(after split)",
    example: "A decision tree picks the feature to split on by whichever yields the highest information gain — the most decisive question first.",
    whereUsed: "Decision trees and random forests (ID3/C4.5), and feature ranking.",
    viz: "infotheory", focus: "entropy", interactPrompt: "Why does a decision tree choose the split with the highest information gain first?",
  }),
  L({
    slug: "compression-theory", title: "Compression Theory", emoji: "🗜️", subdomainName: "Information Theory",
    oneLiner: "Compression removes redundancy: the more predictable the data, the fewer bits needed to store it.",
    intuition: "Entropy sets the floor — you can't losslessly compress below it. Patterns and repetition are exactly what a compressor exploits.",
    formula: "bits ≥ H(p)   (Shannon's source-coding limit)",
    example: "A page of 'aaaaaa…' compresses to almost nothing; random noise (max entropy) barely compresses at all.",
    whereUsed: "ZIP/PNG, model quantization, and the deep tie between 'compressing well' and 'predicting well' (a good language model is a good compressor).",
    viz: "infotheory", focus: "entropy", interactPrompt: "Why can't you losslessly compress data below its entropy?",
  }),
  L({
    slug: "channel-capacity", title: "Channel Capacity", emoji: "📡", subdomainName: "Information Theory",
    oneLiner: "Channel capacity is the maximum rate at which information can be sent reliably over a noisy channel.",
    intuition: "Noise corrupts bits; capacity is the ceiling on how fast you can transmit while still recovering the message with error-correction.",
    formula: "C = max I(X;Y)   (bits per use)",
    example: "Your Wi-Fi speed drops as you move away from the router — more noise lowers the channel's usable capacity.",
    whereUsed: "Codec and modem design, error-correcting codes, and reasoning about information bottlenecks in networks (and neural nets).",
    viz: "infotheory", focus: "entropy", interactPrompt: "How does noise in a channel limit how much information it can reliably carry?",
  }),
  L({
    slug: "bits-and-encoding", title: "Bits and Encoding", emoji: "🔢", subdomainName: "Information Theory",
    oneLiner: "Encoding maps symbols to bit-strings; efficient codes give frequent symbols shorter codes.",
    intuition: "A bit is one yes/no choice. If some symbols occur far more often, spend fewer bits on them (like Morse code giving 'e' a single dot) to shrink the average message.",
    formula: "optimal length(sᵢ) ≈ −log₂ p(sᵢ)",
    example: "Huffman coding gives common letters short codes and rare ones long codes, matching Shannon's ideal length.",
    whereUsed: "Text/file compression, tokenization budgets, and how models represent and cost their vocabularies.",
    viz: "infotheory", focus: "entropy", interactPrompt: "Why should a frequent symbol get a shorter code than a rare one?",
  }),
  L({
    slug: "shannon-information", title: "Shannon Information", emoji: "💡", subdomainName: "Information Theory",
    oneLiner: "The information content of an event is how surprising it is — rarer events carry more bits.",
    intuition: "Being told the sun rose tells you nothing (0 bits); being told it snowed in the desert tells you a lot. Entropy is just the average of this surprise.",
    formula: "I(x) = −log₂ p(x)",
    example: "A 1-in-1000 event carries ~10 bits of information; a coin flip carries 1 bit.",
    whereUsed: "The atom of information theory — entropy, cross-entropy and KL are all averages of Shannon surprise.",
    viz: "infotheory", focus: "entropy", interactPrompt: "Why does a less probable event carry more information?",
  }),

  // ————————————————————————————— Calculus —————————————————————————————
  L({
    slug: "gradient", title: "Gradient", emoji: "🧭", subdomainName: "Calculus",
    oneLiner: "The gradient is the vector of partial derivatives — it points in the direction of steepest increase.",
    intuition: "At any point on a hilly surface, the gradient is the compass bearing of 'most uphill,' and its length is how steep. Training walks the opposite way, downhill.",
    formula: "∇f = ( ∂f/∂x₁, …, ∂f/∂xₙ )",
    example: "On a loss surface, −∇f is the direction that reduces error fastest — exactly the step gradient descent takes.",
    whereUsed: "The core signal in every gradient-based optimizer; backprop exists to compute it efficiently.",
    viz: "calculus", focus: "gradient", interactPrompt: "Why does the gradient point uphill, and why do optimizers move in the opposite direction?",
  }),
  L({
    slug: "chain-rule", title: "Chain Rule", emoji: "⛓️", subdomainName: "Calculus",
    oneLiner: "The chain rule finds the derivative of nested functions by multiplying the derivatives of each layer.",
    intuition: "Effects cascade: sugar → sweetness → taste. To know how the final output moves with the first input, multiply the sensitivities link by link.",
    formula: "d/dx f(g(x)) = f′(g(x)) · g′(x)",
    example: "Backpropagation is the chain rule run backward through a network, multiplying local gradients layer by layer.",
    whereUsed: "The mathematical engine of backprop and every autograd system.",
    viz: "calculus", focus: "gradient", interactPrompt: "How does the chain rule let backprop reuse each layer's local derivative?",
  }),
  L({
    slug: "jacobian-matrix", title: "Jacobian Matrix", emoji: "🔲", subdomainName: "Calculus",
    oneLiner: "The Jacobian collects all first partial derivatives of a vector-valued function into a matrix.",
    intuition: "When many outputs depend on many inputs, the Jacobian is the full table of 'how does output i change with input j' — the local linear approximation of the whole map.",
    formula: "Jᵢⱼ = ∂fᵢ / ∂xⱼ",
    example: "Backprop through a layer multiplies by that layer's Jacobian to pass gradients from outputs back to inputs.",
    whereUsed: "Vector-valued backprop, robotics/kinematics, and change-of-variables in normalizing flows.",
    viz: "calculus", focus: "gradient", interactPrompt: "What does one row of the Jacobian tell you, versus one column?",
  }),
  L({
    slug: "hessian-matrix", title: "Hessian Matrix", emoji: "🥣", subdomainName: "Calculus",
    oneLiner: "The Hessian is the matrix of second derivatives — it measures curvature, how the gradient itself changes.",
    intuition: "First derivative = slope; second derivative = how fast the slope bends. Curvature tells you whether you're in a bowl (minimum), a dome (maximum) or a saddle.",
    formula: "Hᵢⱼ = ∂²f / ∂xᵢ∂xⱼ",
    example: "Newton's method uses the Hessian to take smarter, curvature-aware steps than plain gradient descent.",
    whereUsed: "Second-order optimization, saddle-point detection, and analyzing loss-landscape sharpness (which affects generalization).",
    viz: "calculus", focus: "hessian", interactPrompt: "How does curvature (the second derivative) distinguish a minimum from a saddle point?",
  }),
  L({
    slug: "vector-calculus", title: "Vector Calculus", emoji: "🌐", subdomainName: "Calculus",
    oneLiner: "Vector calculus extends derivatives and integrals to functions of many variables and vector fields.",
    intuition: "It's the toolkit — gradient, divergence, curl — for reasoning about how multivariable quantities change across space, the language optimization is written in.",
    formula: "∇f, ∇·F, ∇×F",
    example: "Gradient descent, backprop, and diffusion models are all vector calculus operating on high-dimensional fields.",
    whereUsed: "The mathematical backbone of optimization, physics-informed ML, and continuous generative models.",
    viz: "calculus", focus: "gradient", interactPrompt: "Why do we need vector calculus once a function has many inputs instead of one?",
  }),
  L({
    slug: "taylor-series", title: "Taylor Series", emoji: "〰️", subdomainName: "Calculus",
    oneLiner: "A Taylor series approximates a curved function as a sum of polynomial terms near a point.",
    intuition: "Zoom in far enough and any smooth curve looks like a line, then a parabola, then… Adding higher-order terms hugs the true curve over a wider range.",
    formula: "eˣ = 1 + x + x²/2! + x³/3! + …",
    example: "Linear approximation (first-order Taylor) is how tiny gradient steps assume the loss is locally straight.",
    whereUsed: "Optimization steps, numerical methods, and error analysis; second-order Taylor underlies Newton's method.",
    viz: "calculus", focus: "taylor-series", interactPrompt: "Raise the Taylor order — where does the approximation match, and where does it drift?",
  }),
  L({
    slug: "multivariable-optimization", title: "Multivariable Optimization", emoji: "🎛️", subdomainName: "Calculus",
    oneLiner: "Multivariable optimization tunes many inputs at once to minimize (or maximize) an objective.",
    intuition: "Instead of one dial, you turn thousands together, following the gradient over a high-dimensional surface toward the lowest point.",
    formula: "minₓ f(x),  x ∈ ℝⁿ  →  ∇f(x) = 0 at optima",
    example: "Training a network is multivariable optimization over millions of weights against the loss.",
    whereUsed: "All model training, hyperparameter tuning, and resource allocation problems.",
    viz: "calculus", focus: "gradient", interactPrompt: "At a minimum of a multivariable function, what must be true of the gradient?",
  }),
  L({
    slug: "directional-derivatives", title: "Directional Derivatives", emoji: "🏹", subdomainName: "Calculus",
    oneLiner: "A directional derivative is the slope of a function as you move in one chosen direction.",
    intuition: "The gradient gives steepest uphill; the directional derivative asks 'what's the slope if I instead head this way?' — it's the gradient projected onto your direction.",
    formula: "D_u f = ∇f · û",
    example: "Walking along a hillside (not straight up) has a gentler slope — that gentler number is the directional derivative.",
    whereUsed: "Understanding why the gradient is optimal, line-search methods, and sensitivity analysis.",
    viz: "calculus", focus: "gradient", interactPrompt: "Which direction gives the largest directional derivative, and why?",
  }),
  L({
    slug: "gradient-flow", title: "Gradient Flow", emoji: "💧", subdomainName: "Calculus",
    oneLiner: "Gradient flow is gradient descent in the limit of infinitely small steps — a smooth path downhill.",
    intuition: "Instead of discrete jumps, imagine a ball continuously rolling opposite the gradient. It's the continuous ideal that discrete optimizers approximate.",
    formula: "dx/dt = −∇f(x)",
    example: "Analyzing training as gradient flow explains implicit regularization and why very small learning rates behave predictably.",
    whereUsed: "Optimization theory, diffusion models, and continuous-time analyses of training dynamics.",
    viz: "optimization", focus: "gradient-descent", interactPrompt: "How does shrinking the learning rate make discrete gradient descent look like continuous gradient flow?",
  }),

  // ————————————————————————————— Optimization —————————————————————————————
  L({
    slug: "stochastic-gradient-descent", title: "Stochastic Gradient Descent", emoji: "🎰", subdomainName: "Optimization",
    oneLiner: "SGD estimates the gradient from one random example per step instead of the whole dataset.",
    intuition: "A noisy but cheap gradient: each step is approximate, yet you take far more steps, and the noise can even help escape shallow traps.",
    formula: "θ ← θ − η ∇L(θ; single sample)",
    example: "On a million-row dataset, full-batch gradient descent is one slow step; SGD takes a million quick, jittery ones.",
    whereUsed: "The workhorse of deep learning; every modern optimizer is a refinement of SGD.",
    viz: "optimization", focus: "stochastic-gradient-descent", interactPrompt: "How can the noise in SGD's gradient estimate actually be helpful?",
  }),
  L({
    slug: "mini-batch-gradient-descent", title: "Mini-batch Gradient Descent", emoji: "📦", subdomainName: "Optimization",
    oneLiner: "Mini-batch GD computes the gradient on a small group of examples — the practical middle ground.",
    intuition: "Full batch is accurate but slow; single-sample SGD is fast but jumpy. A batch of, say, 32–512 gives stable gradients and uses hardware efficiently.",
    formula: "θ ← θ − η ∇L(θ; batch of B)",
    example: "GPUs love batches: a batch of 256 runs almost as fast as one sample but gives a far smoother gradient.",
    whereUsed: "The default training regime for essentially all neural networks.",
    viz: "optimization", focus: "mini-batch-gradient-descent", interactPrompt: "What are you trading off when you make the mini-batch bigger or smaller?",
  }),
  L({
    slug: "momentum", title: "Momentum", emoji: "🏂", subdomainName: "Optimization",
    oneLiner: "Momentum accumulates past gradients so the optimizer keeps rolling, smoothing out noise and speeding up.",
    intuition: "Like a ball gaining speed downhill, it averages recent directions — damping the zig-zag SGD makes in narrow valleys. Too much and it overshoots.",
    formula: "v ← βv − η∇L;   θ ← θ + v",
    example: "In a long thin valley, plain SGD bounces off the walls; momentum builds speed along the valley floor.",
    whereUsed: "SGD-with-momentum, and a component inside Adam. Try raising momentum in the viz to see overshoot.",
    viz: "optimization", focus: "momentum", interactPrompt: "Why does momentum help in a narrow valley but cause overshoot if set too high?",
  }),
  L({
    slug: "nesterov-momentum", title: "Nesterov Momentum", emoji: "🔭", subdomainName: "Optimization",
    oneLiner: "Nesterov momentum looks ahead to where momentum is about to carry it, then corrects — a smarter lookahead.",
    intuition: "Plain momentum computes the gradient where you are; Nesterov computes it where you're about to be, so it brakes earlier before overshooting.",
    formula: "θ_look = θ + βv;  v ← βv − η∇L(θ_look);  θ ← θ + v",
    example: "Approaching a minimum, Nesterov 'sees' the upcoming wall and slows sooner than classical momentum.",
    whereUsed: "Nesterov-accelerated SGD, and a variant baked into some Adam implementations (NAdam).",
    viz: "optimization", focus: "momentum", interactPrompt: "Why does evaluating the gradient at the look-ahead point reduce overshoot?",
  }),
  L({
    slug: "rmsprop", title: "RMSProp", emoji: "🎚️", subdomainName: "Optimization",
    oneLiner: "RMSProp gives each parameter its own learning rate, scaled down for parameters with large, noisy gradients.",
    intuition: "Divide each step by a running average of that parameter's recent gradient magnitude, so steep directions take smaller steps and flat ones take bigger — automatically balanced.",
    formula: "s ← ρs + (1−ρ)g²;   θ ← θ − η g/√(s+ε)",
    example: "It tamed training of recurrent nets and early deep RL (Deep Q-Networks) where raw gradients varied wildly per weight.",
    whereUsed: "RNNs, reinforcement learning, and as the adaptive half of Adam.",
    viz: "optimization", focus: "rmsprop", interactPrompt: "Why should a parameter with consistently large gradients get a smaller learning rate?",
  }),
  L({
    slug: "adam", title: "Adam", emoji: "⭐", subdomainName: "Optimization",
    oneLiner: "Adam combines momentum (direction) with RMSProp (per-parameter step size) — the default modern optimizer.",
    intuition: "Track a running mean of gradients (momentum) and a running mean of their squares (adaptive scale), bias-correct both, and step. Robust out of the box.",
    formula: "θ ← θ − η · m̂ / (√v̂ + ε)",
    example: "The default for GPTs, T5s, Llamas, and Vision Transformers — it 'just works' for most architectures.",
    whereUsed: "The go-to optimizer across deep learning; strong default, though sometimes generalizes slightly worse than tuned SGD.",
    viz: "optimization", focus: "adam", interactPrompt: "What does Adam borrow from momentum, and what does it borrow from RMSProp?",
  }),
  L({
    slug: "adamw", title: "AdamW", emoji: "🧷", subdomainName: "Optimization",
    oneLiner: "AdamW fixes how Adam applies weight decay, decoupling it from the gradient for better generalization.",
    intuition: "In plain Adam, L2 penalty got tangled with the adaptive scaling and weakened. AdamW applies weight decay directly to the weights, restoring its regularizing effect.",
    formula: "θ ← θ − η( m̂/(√v̂+ε) + λθ )",
    example: "AdamW is the standard for training transformers, giving more stable training and better test accuracy than Adam.",
    whereUsed: "The default optimizer for modern LLM and vision-transformer training.",
    viz: "optimization", focus: "adam", interactPrompt: "Why does decoupling weight decay from the adaptive step improve generalization?",
  }),
  L({
    slug: "learning-rate-scheduling", title: "Learning Rate Scheduling", emoji: "📉", subdomainName: "Optimization",
    oneLiner: "A schedule changes the learning rate during training — usually high early, then decaying to fine-tune.",
    intuition: "Big steps early cover ground fast; smaller steps later settle precisely into the minimum instead of bouncing around it.",
    formula: "ηₜ = η₀ · decay(t)   (step, exponential, cosine)",
    example: "Cosine decay (often after a warmup) is the most popular modern schedule for training large models.",
    whereUsed: "Nearly all large-scale training; the schedule is a top hyperparameter to tune.",
    viz: "optimization", focus: "learning-rate-scheduling", interactPrompt: "Why start with a large learning rate and shrink it, rather than using a small one throughout?",
  }),
  L({
    slug: "warmup-strategies", title: "Warmup Strategies", emoji: "🌡️", subdomainName: "Optimization",
    oneLiner: "Warmup ramps the learning rate up from near zero over the first steps to avoid early instability.",
    intuition: "Fresh, random weights produce huge, erratic gradients; easing in prevents those first steps from blowing training up — like giving a new hire simple tasks first.",
    formula: "ηₜ = η₀ · t / t_warmup   (for t < t_warmup)",
    example: "Transformer training almost always uses a few hundred–thousand warmup steps before cosine decay.",
    whereUsed: "Standard in transformer and large-batch training, where early gradients are especially volatile.",
    viz: "optimization", focus: "warmup-strategies", interactPrompt: "Why are the very first optimization steps the most dangerous for stability?",
  }),
  L({
    slug: "convex-optimization", title: "Convex Optimization", emoji: "🥣", subdomainName: "Optimization",
    oneLiner: "A convex problem has a single bowl-shaped minimum — any local minimum is the global one.",
    intuition: "No misleading dips: wherever downhill points, it leads to the one true bottom, so gradient descent is guaranteed to find the best answer.",
    formula: "f(λx + (1−λ)y) ≤ λf(x) + (1−λ)f(y)",
    example: "Linear/logistic regression and SVMs are convex — a big reason they're reliable and well understood.",
    whereUsed: "Classical ML, and a lens for understanding when optimization is 'easy.'",
    viz: "optimization", focus: "convex-optimization", interactPrompt: "Why does convexity guarantee gradient descent reaches the global minimum?",
  }),
  L({
    slug: "non-convex-optimization", title: "Non-Convex Optimization", emoji: "🏔️", subdomainName: "Optimization",
    oneLiner: "A non-convex landscape has many hills, valleys and saddles — no guarantee of finding the global minimum.",
    intuition: "Deep nets live here. Surprisingly, most local minima are nearly as good as the global one, so 'good enough' minima are usually fine.",
    formula: "multiple local minima; ∇f = 0 doesn't imply global",
    example: "Training a deep network, GANs, and LLMs are all non-convex; different random seeds land in different-but-comparable minima.",
    whereUsed: "All of deep learning; motivates SGD noise, momentum and good initialization.",
    viz: "optimization", focus: "non-convex-optimization", interactPrompt: "Try the non-convex curve: how can the starting point change which minimum you reach?",
  }),
  L({
    slug: "local-minima", title: "Local Minima", emoji: "🕳️", subdomainName: "Optimization",
    oneLiner: "A local minimum is a point lower than everything nearby, but not necessarily the lowest overall.",
    intuition: "Gradient descent stops wherever the ground is flat and curving up — which might be a small dip, not the deepest valley. Noise and momentum help escape shallow ones.",
    formula: "∇f = 0 and Hessian ≻ 0 (locally)",
    example: "A ball can settle in a roadside ditch instead of rolling to the valley floor — a local vs global minimum.",
    whereUsed: "Understanding training outcomes; in high dimensions bad local minima are rarer than saddle points.",
    viz: "optimization", focus: "local-minima", interactPrompt: "On the non-convex curve, start the ball so it lands in the shallower minimum — what would help it escape?",
  }),
  L({
    slug: "global-minima", title: "Global Minima", emoji: "🏁", subdomainName: "Optimization",
    oneLiner: "The global minimum is the lowest possible value of the objective — the best solution overall.",
    intuition: "It's the true target. Convex problems always reach it; non-convex ones usually settle for a good local minimum that's close enough in practice.",
    formula: "x* = argminₓ f(x)  over the whole domain",
    example: "For linear regression the global minimum is the exact least-squares fit; for a deep net you rarely prove you've hit the global one.",
    whereUsed: "The ideal every optimizer chases; the gap to it is what generalization studies probe.",
    viz: "optimization", focus: "global-minima", interactPrompt: "Why is reaching the exact global minimum guaranteed for convex problems but not for deep networks?",
  }),
  L({
    slug: "saddle-points", title: "Saddle Points", emoji: "🐴", subdomainName: "Optimization",
    oneLiner: "A saddle point is a minimum along one direction and a maximum along another — flat gradient, but not a true minimum.",
    intuition: "Like a mountain pass: uphill front-to-back, downhill side-to-side. The gradient vanishes, so naive optimizers can stall there without progress.",
    formula: "∇f = 0, Hessian has both signs",
    example: "In high-dimensional loss surfaces, saddle points (not bad local minima) are the main thing that slows training.",
    whereUsed: "Motivates momentum and second-order methods that push through the flat directions.",
    viz: "optimization", focus: "saddle-points", interactPrompt: "Why can a saddle point trap plain gradient descent even though it isn't a minimum?",
  }),
];

export const TOPIC_LESSONS: Record<string, TopicLesson> = Object.fromEntries(LESSONS.map((l) => [l.slug, l]));

export function getTopicLesson(slug: string): TopicLesson | undefined {
  return TOPIC_LESSONS[slug];
}
