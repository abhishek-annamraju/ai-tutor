export type ConceptSlug =
  | "vectors"
  | "matrices"
  | "dot-product"
  | "derivatives"
  | "probability-distributions"
  | "loss-functions"
  | "gradient-descent"
  | "linear-regression"
  | "classification"
  | "overfitting"
  | "neural-networks"
  | "backpropagation";

export type ClusterId = "foundations-math" | "optimization-classical-ml" | "neural-networks";

export type LearnLayer = { label: string; body: string };

/** A think-before-reveal scenario: the setup poses a question, the payoff answers it. */
export type ApplyScenario = {
  level: "toy" | "ml" | "real-world";
  label: string;
  setup: string;
  payoff: string;
};

/** The "On the job" culmination — a graded diagnosis, same shape as lib/challenges.ts's ChallengeOption. */
export type MissionOption = { label: string; correct: boolean; explanation: string };
export type MissionChallenge = { scenario: string; task: string; options: MissionOption[] };

/** A commit-then-reveal prediction, answered before the learner sees the visualization run. */
export type PredictionQuestion = {
  question: string;
  options: string[];
  correctIndex: number;
  reveal: string;
};

export type ConceptMeta = {
  slug: ConceptSlug;
  title: string;
  shortLabel: string;
  /** A single emoji giving the concept its own identity across the UI (Hook step, concept cards). */
  emoji: string;
  cluster: ClusterId;
  csvId: number;
  prereqs: ConceptSlug[];
  isFlagship: boolean;
  /** Rough time to get through the whole experience — shown as a badge so learners can size up the topic before diving in. */
  readMinutes: number;
  /** Playful difficulty signal shown next to readMinutes — mild/medium/spicy, mapped to a chili-pepper badge. */
  difficulty: "mild" | "medium" | "spicy";
  context: { hook: string; question: string };
  learnLayers: LearnLayer[];
  visualizeIntro: string;
  interactPrompt: string;
  predict: PredictionQuestion;
  applyScenarios: ApplyScenario[];
  missionChallenge: MissionChallenge;
};

export type AccentKey = "accent" | "accent-2" | "warning";

export const CLUSTERS: { id: ClusterId; label: string; icon: string; accent: AccentKey }[] = [
  { id: "foundations-math", label: "Math Foundations", icon: "∑", accent: "accent" },
  { id: "optimization-classical-ml", label: "Optimization & Classical ML", icon: "∇", accent: "accent-2" },
  { id: "neural-networks", label: "Neural Networks", icon: "⚙", accent: "warning" },
];

/** Concepts, in learning order, grouped into the checkpoint clusters above. */
export const CONCEPT_ORDER: ConceptSlug[] = [
  "vectors",
  "matrices",
  "dot-product",
  "derivatives",
  "probability-distributions",
  "loss-functions",
  "gradient-descent",
  "linear-regression",
  "classification",
  "overfitting",
  "neural-networks",
  "backpropagation",
];

export function getConcept(slug: string): ConceptMeta | undefined {
  return CONCEPTS.find((c) => c.slug === slug);
}

export function getClusterConcepts(cluster: ClusterId): ConceptMeta[] {
  return CONCEPT_ORDER.map((s) => getConcept(s)!).filter((c) => c.cluster === cluster);
}

export const CONCEPTS: ConceptMeta[] = [
  {
    slug: "vectors",
    title: "Vectors & Vector Spaces",
    shortLabel: "Vectors",
    emoji: "🧭",
    cluster: "foundations-math",
    csvId: 1,
    readMinutes: 4,
    difficulty: "mild",
    prereqs: [],
    isFlagship: true,
    context: {
      hook: "How could a machine describe an apple? 🍎",
      question: "Not with words — machines only understand numbers. What if you had to describe it using just two?",
    },
    learnLayers: [
      {
        label: "One sentence",
        body: "A vector is an ordered list of numbers that represents both a direction and a magnitude in space.",
      },
      {
        label: "Intuition",
        body:
          "Think of a vector as an arrow from the origin to a point. Its coordinates tell you how far to walk along each axis. Two similar 'things' — two similar movie preferences, two similar word meanings — end up as arrows that point in similar directions.",
      },
      {
        label: "Visual",
        body: "Drag the arrow below. Watch how its coordinates and length change as you move it.",
      },
      {
        label: "Technical",
        body:
          "A vector space is a set of vectors closed under addition and scalar multiplication. Basis vectors (e.g. (1,0) and (0,1) in 2D) span the space — every vector is a combination of them. Dimension = the number of independent directions needed to describe any point.",
      },
      {
        label: "Where this shows up",
        body:
          "Word embeddings, image feature maps, user/item vectors in recommender systems, hidden states inside a transformer — all of it is 'a vector living in a high-dimensional space,' just with more than 2 or 3 coordinates than you can draw.",
      },
    ],
    visualizeIntro: "Drag the tip of the arrow. This is a vector in 2D — everything below generalizes to hundreds or thousands of dimensions.",
    interactPrompt: "If you double both coordinates, what happens to the arrow's direction? What happens to its length?",
    predict: {
      question: "You just placed a point using two numbers, like (3, 2). If you double both of them, what do you think happens?",
      options: [
        "It moves to a totally different, unrelated spot",
        "It stretches further out, same direction",
        "It shrinks toward the center",
        "Nothing changes",
      ],
      correctIndex: 1,
      reveal:
        "Scaling both numbers by the same amount stretches the point outward from the origin without changing its direction. That arrow — with both a direction and a length — is exactly what's called a vector.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "Netflix could describe 'The Office' as (comedy=9, drama=1) and 'Breaking Bad' as (comedy=1, drama=9) — two points in the same space. Where do you think a new sitcom's point would land?",
        payoff: "Close to whichever show it's actually similar to — a new sitcom lands near 'The Office' and far from 'Breaking Bad', which is exactly how 'similar shows' gets computed.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A word embedding model represents 'king' and 'queen' as vectors. What do you think 'king' minus 'queen' would be close to?",
        payoff: "Nearly the same as 'man' minus 'woman' — vector arithmetic on embeddings captures actual meaning, not just position.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "Spotify represents your listening habits as a vector, and every song as a vector. How do you think it decides what to recommend?",
        payoff: "It finds songs whose vectors point in a similar direction to yours — recommendation is just nearest-neighbor search in vector space.",
      },
    ],
    missionChallenge: {
      scenario: "You're asked to debug why a recommendation system keeps suggesting irrelevant items to users.",
      task: "What's the first thing to check?",
      options: [
        {
          label: "What the embedding vectors are actually capturing, and whether 'similar' items really land close together",
          correct: true,
          explanation: "Recommendations are only as good as the vector space itself — if the embeddings don't capture the right notion of similarity, no amount of tuning the recommendation logic will fix it.",
        },
        {
          label: "Whether the servers are fast enough",
          correct: false,
          explanation: "Speed affects how quickly bad recommendations arrive, not whether they're relevant — this is a quality problem, not a performance one.",
        },
        {
          label: "Whether there are enough items in the catalog",
          correct: false,
          explanation: "A small catalog limits variety, but doesn't explain irrelevant matches — that points to the vectors themselves, not the inventory size.",
        },
      ],
    },
  },
  {
    slug: "matrices",
    title: "Matrices & Matrix Multiplication",
    shortLabel: "Matrices",
    emoji: "🔳",
    cluster: "foundations-math",
    csvId: 3,
    readMinutes: 5,
    difficulty: "medium",
    prereqs: ["vectors"],
    isFlagship: false,
    context: {
      hook: "Every layer of a neural network — and every attention head in a transformer — is, underneath, one operation repeated: multiply a matrix by a vector.",
      question: "How does a grid of numbers transform every input the same way, all at once?",
    },
    learnLayers: [
      { label: "One sentence", body: "A matrix multiplication takes every input vector and applies the same linear transformation — rotate, scale, project — to produce a new vector." },
      { label: "Intuition", body: "Each row of the matrix asks a question of the input vector ('how much of direction A is in here?') via a dot product, and the answers become the new vector's coordinates." },
      { label: "Visual", body: "Watch the grid animate as it multiplies row-by-row against the input." },
      { label: "Technical", body: "Y = XW + b is the core operation of a fully connected layer. In transformers, the same idea produces Query, Key and Value matrices: Q = XWq, K = XWk, V = XWv — three different learned transformations of the same input." },
      { label: "Where this shows up", body: "Matrix multiplication (GEMM) is the single most optimized operation on every GPU — it's why deep learning hardware exists in the shape it does. Every dense layer, every embedding lookup, and most of an LLM's inference cost is matrix multiplication." },
    ],
    visualizeIntro: "Step through a matrix-vector multiplication row by row and see each dot product become one output coordinate.",
    interactPrompt: "If a matrix's rows are the standard basis vectors (1,0) and (0,1), what happens to any vector you multiply by it?",
    predict: {
      question: "A matrix's rows are the standard basis vectors (1,0) and (0,1). What happens to any vector you multiply by it?",
      options: [
        "It gets rotated 90°",
        "It comes back unchanged",
        "It gets scaled to zero",
        "Its coordinates get swapped",
      ],
      correctIndex: 1,
      reveal:
        "Rows (1,0) and (0,1) form the identity matrix — it asks 'how much of x' and 'how much of y' and hands back exactly what went in.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "Rotating a photo 90° in your phone's gallery app, flipping it, or resizing it — what do you think all three operations have in common under the hood?",
        payoff: "Each one is just a matrix multiplied against every pixel's coordinates — a different matrix produces a different transformation, but it's the same operation every time.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A fully-connected layer takes a 784-dim flattened image and outputs a 128-dim hidden representation. What do you think actually performs that transformation?",
        payoff: "A single weight matrix W — one matrix multiplication reshapes 784 numbers into 128, and that's the entire operation.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "When you send a prompt to GPT, what do you think is actually happening computationally, underneath all the language?",
        payoff: "A long sequence of matrix multiplications — that's most of the actual compute an LLM burns at inference time, layer after layer.",
      },
    ],
    missionChallenge: {
      scenario: "A teammate's model runs 10x slower than expected on the GPU, even though the architecture looks completely standard.",
      task: "What's a likely first thing to check?",
      options: [
        {
          label: "Whether the matrix multiplications are using efficient shapes/batching for the GPU",
          correct: true,
          explanation: "GPUs are built specifically to accelerate matrix multiplication — oddly shaped or unbatched matrix ops are one of the most common reasons a 'standard' architecture runs far slower than expected.",
        },
        {
          label: "Whether the loss function is differentiable",
          correct: false,
          explanation: "A non-differentiable loss would break training outright rather than cause an unexplained 10x slowdown.",
        },
        {
          label: "Whether the dataset has enough examples",
          correct: false,
          explanation: "Dataset size affects how well a model learns, not the raw speed of each forward/backward pass on the hardware.",
        },
      ],
    },
  },
  {
    slug: "dot-product",
    title: "Dot Product",
    shortLabel: "Dot Product",
    emoji: "📐",
    cluster: "foundations-math",
    csvId: 2,
    readMinutes: 4,
    difficulty: "mild",
    prereqs: ["vectors"],
    isFlagship: false,
    context: {
      hook: "When a transformer decides which word to 'pay attention to,' it's running one calculation over and over: the dot product.",
      question: "How do you turn 'how similar are these two vectors' into a single number?",
    },
    learnLayers: [
      { label: "One sentence", body: "The dot product multiplies matching coordinates and sums them, producing a single number that's large when two vectors point the same way." },
      { label: "Intuition", body: "a·b = |a||b|cos(θ). When the angle between vectors is small, cos(θ) is close to 1 and the dot product is large — the vectors 'agree.' At 90°, it's zero — they're unrelated." },
      { label: "Visual", body: "Rotate vector b around vector a and watch the dot product value and the projection change." },
      { label: "Technical", body: "Cosine similarity normalizes the dot product by vector lengths, isolating direction from magnitude. In transformer attention, the dot product between a Query and each Key produces the raw attention score before softmax." },
      { label: "Where this shows up", body: "Vector databases rank search results with dot products at millions-per-second scale. Recommender systems, semantic search, and word2vec-style analogies ('king - man + woman = queen') all lean on the same operation." },
    ],
    visualizeIntro: "Rotate the second vector and watch the dot product — and the projection of one vector onto the other — update live.",
    interactPrompt: "At what angle between the two vectors do you expect the dot product to hit exactly zero?",
    predict: {
      question: "At what angle between two vectors does the dot product hit exactly zero?",
      options: ["0°", "45°", "90°", "180°"],
      correctIndex: 2,
      reveal:
        "cos(90°) = 0, so any two perpendicular vectors have a dot product of exactly zero — they share no direction in common.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "Two songs you play on repeat pull your 'taste' in the same direction; a genre you never touch pulls in an unrelated direction. How do you think a recommender turns 'direction' into an actual number?",
        payoff: "With the dot product — it's the exact calculation that tells 'similar direction' from 'unrelated' as a single comparable number.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A semantic search system needs to know how related two pieces of text are. What calculation do you think it runs on their embeddings?",
        payoff: "Cosine similarity — a normalized dot product between the two sentence embeddings.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "'Attention' is the mechanism behind ChatGPT, Claude, and every modern LLM. What single operation do you think an attention score actually starts as?",
        payoff: "A dot product between a Query vector and a Key vector — the same operation you just used above, at the core of the most important idea in modern AI.",
      },
    ],
    missionChallenge: {
      scenario: "A semantic search feature returns results that are word-for-word similar to the query, but misses results that mean the same thing in different words.",
      task: "What's the most likely issue?",
      options: [
        {
          label: "The embeddings aren't capturing meaning well, so the similarity score matches surface text instead of concepts",
          correct: true,
          explanation: "Dot product (or cosine similarity) is only as good as what the vectors represent — if the embeddings encode word overlap more than meaning, the score will reward matching words over matching intent.",
        },
        {
          label: "The dot product formula itself is wrong",
          correct: false,
          explanation: "Dot product is a fixed, correct operation — the issue lives in what's being compared (the embeddings), not the arithmetic.",
        },
        {
          label: "The search index is too small",
          correct: false,
          explanation: "Index size affects how much you can search, not whether the ranking favors surface-level matches over meaning.",
        },
      ],
    },
  },
  {
    slug: "derivatives",
    title: "Derivatives & Rates of Change",
    shortLabel: "Derivatives",
    emoji: "📈",
    cluster: "foundations-math",
    csvId: 37,
    readMinutes: 6,
    difficulty: "medium",
    prereqs: [],
    isFlagship: false,
    context: {
      hook: "Your model is wrong. By how much would the error change if you nudged one single weight? That question — and only that question — is what a derivative answers.",
      question: "How do you measure how fast something is changing, at one exact instant?",
    },
    learnLayers: [
      { label: "One sentence", body: "A derivative measures how much a function's output changes for a tiny change in its input — the slope of the curve at that exact point." },
      { label: "Intuition", body: "Zoom into any smooth curve far enough and it looks like a straight line. The derivative is the slope of that line — the 'tangent.'" },
      { label: "Visual", body: "Drag along the curve and watch the tangent line pivot to match the local slope." },
      { label: "Technical", body: "With multiple inputs, a partial derivative asks the same question about one variable while freezing the others. Stack all partial derivatives into a vector and you get the gradient — the direction of steepest increase, and the foundation of gradient descent." },
      { label: "Where this shows up", body: "Autograd engines (PyTorch's autograd, TensorFlow's GradientTape) compute derivatives automatically for every operation in a network — you never hand-derive them, but every single training step depends on this machinery running correctly." },
    ],
    visualizeIntro: "Drag the point along the curve. The tangent line's slope is the derivative at that point.",
    interactPrompt: "Where on this curve do you expect the derivative (slope) to be exactly zero?",
    predict: {
      question: "Where on a smooth curve is the derivative (slope) exactly zero?",
      options: [
        "At the very top or bottom of a curve",
        "Wherever the curve crosses zero",
        "At the start of the curve",
        "It's never exactly zero",
      ],
      correctIndex: 0,
      reveal:
        "At a peak or a valley, the curve momentarily flattens — the tangent line is horizontal, so the slope is zero right there.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "Your car's speedometer needle moves constantly. What do you think it's actually measuring?",
        payoff: "A derivative — how fast your position is changing right now, at this exact instant, not your average speed over the whole trip.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A network has millions of weights. What do you think backpropagation is actually computing for each one?",
        payoff: "A derivative — how the loss changes with respect to that exact weight, found by multiplying derivatives layer by layer via the chain rule.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "Every time a neural network trains for one step, what calculation do you think tells it which direction to nudge each of its millions of parameters?",
        payoff: "A derivative, computed automatically via autograd — for every single parameter, on every single step, for every model ever trained.",
      },
    ],
    missionChallenge: {
      scenario: "A teammate says: 'The loss is going down, but so slowly it'll take a week to finish training.'",
      task: "Given that gradient descent uses the derivative to decide step size, what's a likely fix?",
      options: [
        {
          label: "Increase the learning rate that scales the derivative-based step",
          correct: true,
          explanation: "The derivative tells you the direction to move; the learning rate decides how far. If the direction is right but steps are tiny, scaling them up carefully is the direct lever — the same one you controlled in the gradient descent visualization.",
        },
        {
          label: "Recompute the derivatives with a different formula",
          correct: false,
          explanation: "The derivative itself isn't 'wrong' — the issue is how far each step moves, not how the slope was calculated.",
        },
        {
          label: "Add more layers to the model",
          correct: false,
          explanation: "More layers don't address slow convergence directly, and can make an already-slow training run even slower.",
        },
      ],
    },
  },
  {
    slug: "probability-distributions",
    title: "Probability Distributions",
    shortLabel: "Probability",
    emoji: "🎲",
    cluster: "foundations-math",
    csvId: 16,
    readMinutes: 6,
    difficulty: "medium",
    prereqs: [],
    isFlagship: false,
    context: {
      hook: "A model that predicts 'cat' isn't just outputting a label — it's outputting a belief: 92% cat, 6% dog, 2% other. That belief has a shape, and the shape is a distribution.",
      question: "How do you describe what outcomes are likely, without knowing exactly what will happen?",
    },
    learnLayers: [
      { label: "One sentence", body: "A probability distribution tells you how likely each possible outcome is, across all outcomes summing to 1." },
      { label: "Intuition", body: "A tall narrow curve means outcomes are predictable and clustered. A short wide curve means high uncertainty — outcomes are spread out." },
      { label: "Visual", body: "Adjust the mean and spread of a normal distribution and watch its shape change." },
      { label: "Technical", body: "The softmax function converts a neural network's raw output scores into a valid probability distribution over classes. Cross-entropy loss then measures how far that predicted distribution is from the true one." },
      { label: "Where this shows up", body: "An LLM's 'temperature' setting reshapes the probability distribution it samples from. Diffusion models learn to denoise by modeling distributions over images, and uncertainty estimation in medical or self-driving models is really just asking how spread out this distribution is." },
    ],
    visualizeIntro: "Adjust the mean and standard deviation and watch the distribution reshape.",
    interactPrompt: "If you increase the standard deviation, does the model become more confident or less confident in a narrow range of outcomes?",
    predict: {
      question: "If you increase a distribution's standard deviation, what happens to its confidence in a narrow range of outcomes?",
      options: [
        "More confident — the distribution narrows",
        "Less confident — the distribution spreads out",
        "No change to confidence",
        "It becomes bimodal",
      ],
      correctIndex: 1,
      reveal:
        "A larger standard deviation spreads probability mass across a wider range of outcomes — that's what 'less confident' looks like as a shape.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "A weather app says '70% chance of rain.' What do you think it's actually reporting, under the hood?",
        payoff: "A distribution over possible outcomes — the same way a model reports how confident it is, instead of a flat yes/no.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A classifier needs to say 'cat' or 'dog' or one of a thousand other things. What shape do you think its final output actually takes?",
        payoff: "A full probability distribution over every possible class, produced by the softmax layer — not just a single label.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "When an LLM writes one more word of its response, what do you think it's actually doing to pick that word?",
        payoff: "Sampling from a probability distribution over its entire vocabulary — at every single step, for every single word.",
      },
    ],
    missionChallenge: {
      scenario: "A model outputs '51% cat, 49% dog' on nearly every image, no matter how obvious the picture is.",
      task: "What does this distribution shape tell you?",
      options: [
        {
          label: "The model is very uncertain — its output distribution stays flat instead of narrowing on the right answer",
          correct: true,
          explanation: "A near-50/50 split, even on obvious images, means the model's probability distribution isn't concentrating — a well-trained model should output something like '97% cat' on an unambiguous photo.",
        },
        {
          label: "The model is very confident, since it always picks the higher number",
          correct: false,
          explanation: "Picking the higher of two nearly-equal numbers isn't confidence — a genuinely confident model's distribution would be sharply peaked, not sitting near 50/50.",
        },
        {
          label: "The images themselves must be corrupted",
          correct: false,
          explanation: "A flat probability distribution across almost every image points to the model's calibration or training, not corrupted inputs.",
        },
      ],
    },
  },
  {
    slug: "loss-functions",
    title: "Loss Functions",
    shortLabel: "Loss Functions",
    emoji: "📉",
    cluster: "optimization-classical-ml",
    csvId: 170,
    readMinutes: 5,
    difficulty: "medium",
    prereqs: ["derivatives"],
    isFlagship: false,
    context: {
      hook: "Before you can improve a model, you need one number that says exactly how wrong it currently is. That number is the loss.",
      question: "How do you turn 'the model's predictions were bad' into a single number you can actually minimize?",
    },
    learnLayers: [
      { label: "One sentence", body: "A loss function measures the gap between what your model predicted and what was actually true, as a single scalar to minimize." },
      { label: "Intuition", body: "Mean Squared Error punishes big misses much more than small ones (because you square the error). Cross-entropy punishes confident wrong answers especially harshly." },
      { label: "Visual", body: "Drag a prediction point and watch the loss value respond." },
      { label: "Technical", body: "Training is the search for parameters that minimize the loss, using its gradient. The choice of loss function shapes what the model considers a 'good' answer — MSE for regression, cross-entropy for classification." },
      { label: "Where this shows up", body: "Every training config in PyTorch or Keras has a `loss=` argument — it's one of the first decisions in any project. Contrastive loss trains embedding models, and reward models in RLHF are trained with their own custom loss." },
    ],
    visualizeIntro: "Move the prediction closer to or further from the true value and watch MSE and cross-entropy respond differently.",
    interactPrompt: "Which loss do you expect to punish a wildly wrong but confident prediction harder — MSE or cross-entropy?",
    predict: {
      question: "Which loss punishes a wildly wrong but confident prediction harder?",
      options: ["MSE", "Cross-entropy", "They punish it equally", "Neither penalizes confidence"],
      correctIndex: 1,
      reveal:
        "Cross-entropy grows toward infinity as a confident prediction approaches the wrong answer — MSE only grows quadratically, so it's comparatively forgiving.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "Your GPS app predicts an arrival time, then you actually arrive. What do you think it does with the difference between the two?",
        payoff: "It's running the same idea as a loss function — measuring the gap between predicted and actual so future predictions improve.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "If you swap a model's loss function from MSE to MAE (mean absolute error), what do you think changes about how it treats outliers?",
        payoff: "It gets penalized far less for them — MAE grows linearly with error instead of squaring it, so one wild outlier no longer dominates the loss.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "Every recommendation system, voice assistant, and image classifier you use daily was trained the same way. What single choice do you think shapes what each of them considers a 'good' answer?",
        payoff: "The loss function they were trained to minimize — the same handful of ideas (MSE, cross-entropy, and their variants) sit underneath almost everything.",
      },
    ],
    missionChallenge: {
      scenario: "Your fraud model's loss looks low overall, but it's missing nearly every actual fraud case.",
      task: "What's the most likely diagnosis?",
      options: [
        {
          label: "The loss function (and metric) don't match the business problem — fraud is rare, so it needs class weighting or a different loss",
          correct: true,
          explanation: "When one outcome is rare, an unweighted loss can look small overall while barely penalizing missed fraud cases at all. Class weighting or a loss designed for imbalance directly targets the actual problem.",
        },
        {
          label: "The model needs to train for more epochs",
          correct: false,
          explanation: "More training won't fix a loss that's already 'satisfied' by ignoring the rare class — the objective itself needs to change.",
        },
        {
          label: "The learning rate is too high",
          correct: false,
          explanation: "A too-high learning rate usually shows up as unstable or diverging loss, not a low loss that quietly ignores the minority class.",
        },
      ],
    },
  },
  {
    slug: "gradient-descent",
    title: "Gradient Descent",
    shortLabel: "Gradient Descent",
    emoji: "🎿",
    cluster: "optimization-classical-ml",
    csvId: 46,
    readMinutes: 7,
    difficulty: "medium",
    prereqs: ["derivatives", "loss-functions"],
    isFlagship: true,
    context: {
      hook: "Your model is making terrible predictions. You have millions of parameters. How do you figure out which ones to change, and by how much?",
      question: "That's the exact problem gradient descent exists to solve.",
    },
    learnLayers: [
      { label: "One sentence", body: "Gradient descent repeatedly nudges parameters in the direction that reduces loss the fastest, in small steps." },
      { label: "Intuition", body: "Imagine standing on a foggy mountain, trying to reach the lowest point. You can't see the whole landscape, but you can feel which direction slopes downward under your feet — so you take a step that way, and repeat." },
      { label: "Visual", body: "Watch a ball roll down the loss surface, one gradient step at a time." },
      { label: "Technical", body: "At each step: compute the gradient (the direction of steepest increase), then move the opposite direction, scaled by the learning rate: θ = θ − α·∇L(θ). Too small a learning rate crawls forever; too large overshoots and can diverge entirely." },
      { label: "Where this shows up", body: "This is the training loop of essentially every model — from a 3-line scikit-learn script to a trillion-parameter LLM. Adam, RMSProp, and every other 'optimizer' you see in a config file is a variation on this same idea." },
    ],
    visualizeIntro: "This ball is sitting on an actual computed loss curve. Press start and watch real gradient steps move it toward the minimum.",
    interactPrompt: "What do you predict happens if you crank the learning rate up 10x — does it reach the bottom faster, or does something break?",
    predict: {
      question: "What happens if you crank the learning rate up 10x?",
      options: [
        "It reaches the minimum faster, no downside",
        "It overshoots and can diverge instead of converging",
        "It has no effect on the outcome",
        "It converges to a different minimum",
      ],
      correctIndex: 1,
      reveal:
        "Past a critical size, each step overshoots the minimum by more than the last — the ball bounces further away each time instead of settling. That's what 'training loss explodes' looks like.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "You're adjusting a shower to the right temperature — a little too cold, turn the knob, still cold, turn more, now slightly too hot, back off a touch. What algorithm do you think you're unconsciously running?",
        payoff: "Gradient descent — small repeated steps in whichever direction reduces the 'error,' exactly like the visualization above.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "To fit a line to data, something has to adjust the slope and intercept step by step. What do you think does that adjusting?",
        payoff: "Gradient descent — the exact same algorithm, just adjusting two numbers instead of millions.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "You're predicting house prices and the loss barely moves after 50 epochs. Based on what you just saw in the visualization, what's your first guess at the cause?",
        payoff: "The learning rate is probably too small — the ball is technically moving, just so slowly it looks stuck. (If it were too large instead, you'd see the loss explode, not stall.)",
      },
    ],
    missionChallenge: {
      scenario: "A teammate says: 'My model's training loss isn't decreasing at all — it's just flat.' They're about to redesign the whole architecture.",
      task: "What should they check first?",
      options: [
        {
          label: "Check the learning rate",
          correct: true,
          explanation: "A flat loss is the classic symptom of a learning rate that's far too small — steps are happening, they're just too tiny to notice. It's the single most common cause and the fastest thing to rule out.",
        },
        {
          label: "Add more layers",
          correct: false,
          explanation: "More capacity won't help if the model isn't taking meaningful steps at all — you'd just have a bigger model that's equally stuck.",
        },
        {
          label: "Collect more training data",
          correct: false,
          explanation: "More data helps generalization, not a stalled optimizer — if gradient descent isn't moving the parameters, more examples won't change that.",
        },
      ],
    },
  },
  {
    slug: "linear-regression",
    title: "Linear Regression",
    shortLabel: "Linear Regression",
    emoji: "📊",
    cluster: "optimization-classical-ml",
    csvId: 96,
    readMinutes: 6,
    difficulty: "medium",
    prereqs: ["gradient-descent"],
    isFlagship: true,
    context: {
      hook: "It's the simplest possible model — a straight line — and it's still exactly how every neural network training loop works, just scaled up: predict, measure error, adjust.",
      question: "Given a scatter of points, how do you find the single best-fitting straight line through them?",
    },
    learnLayers: [
      { label: "One sentence", body: "Linear regression fits a straight line y = ax + b that minimizes the total squared distance between the line and every data point." },
      { label: "Intuition", body: "Every candidate line has a 'total wrongness' — the sum of squared vertical distances to each point. Linear regression searches for the line with the lowest total wrongness." },
      { label: "Visual", body: "Drag the line's slope and intercept and watch the loss update in real time. Then let gradient descent find the best fit automatically." },
      { label: "Technical", body: "The closed-form solution minimizes MSE directly via linear algebra (the normal equation), but gradient descent finds the same optimum iteratively — the same procedure that scales to deep networks with no closed form at all." },
      { label: "Where this shows up", body: "It's almost always the first baseline model tried on a new tabular dataset, the backbone of A/B test effect-size estimation, and the standard tool economists reach for to explain 'how much does X affect Y.'" },
    ],
    visualizeIntro: "Drag the line yourself, then hit 'fit with gradient descent' and watch it converge to the same place.",
    interactPrompt: "Before you drag anything — where do you think the best-fit line should sit relative to this scatter of points?",
    predict: {
      question: "Where should the 'best-fit' line sit relative to a scatter of points?",
      options: [
        "Through as many points exactly as possible",
        "Balanced so the total squared distance to all points is smallest",
        "Through the leftmost and rightmost point",
        "Along the x-axis",
      ],
      correctIndex: 1,
      reveal:
        "The best line isn't the one that touches the most points — it's the one that minimizes the total squared vertical distance across every point at once.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "A real-estate site needs to estimate a new listing's price. What do you think it does with data from homes already sold?",
        payoff: "It plots price against square footage for those homes, fits a line through them, and reads the new listing's price straight off that line.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "Real predictions usually depend on more than one variable. How do you think linear regression handles that?",
        payoff: "It just adds more terms — y = a₁x₁ + a₂x₂ + ... + b — the same idea, one weighted sum per feature instead of one line.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "You're predicting house prices from square footage, bedrooms, and location. What model do you think most ML engineers would try first, before anything fancier?",
        payoff: "Linear regression — it's almost always the first baseline, precisely because it's simple, fast, and tells you immediately if a fancier model is even worth it.",
      },
    ],
    missionChallenge: {
      scenario: "A stakeholder looks at your model's price prediction and asks: 'Why did it predict exactly this number?' You have two models ready: a linear regression at 91% accuracy, and a complex black-box model at 93%.",
      task: "Which do you ship, and why?",
      options: [
        {
          label: "The linear regression, since the stakeholder needs to trust and explain the number",
          correct: true,
          explanation: "With linear regression you can point directly at the coefficients — 'each extra bedroom adds $12k.' That interpretability is often worth more than a 2-point accuracy gain, especially when a human has to justify the decision.",
        },
        {
          label: "The black-box model, since it's more accurate",
          correct: false,
          explanation: "2% more accuracy rarely outweighs being unable to answer 'why' — especially in regulated or customer-facing decisions where explainability matters.",
        },
        {
          label: "Whichever one trains faster",
          correct: false,
          explanation: "Training speed isn't the deciding factor here — the stakeholder's actual question is about trust and explainability, not speed.",
        },
      ],
    },
  },
  {
    slug: "classification",
    title: "Classification",
    shortLabel: "Classification",
    emoji: "🏷️",
    cluster: "optimization-classical-ml",
    csvId: 101,
    readMinutes: 6,
    difficulty: "medium",
    prereqs: ["linear-regression", "probability-distributions"],
    isFlagship: false,
    context: {
      hook: "Is this email spam? Is this transaction fraud? Is this tumor malignant? None of these have a 'how much' answer — they need a 'which one.'",
      question: "How do you draw a boundary that separates one category from another?",
    },
    learnLayers: [
      { label: "One sentence", body: "Classification predicts which discrete category something belongs to, typically by learning a decision boundary that separates classes." },
      { label: "Intuition", body: "Logistic regression takes the same linear combination of inputs as linear regression, then squashes it through a sigmoid so the output is always a probability between 0 and 1." },
      { label: "Visual", body: "Drag points between two classes and watch the decision boundary adjust." },
      { label: "Technical", body: "The decision boundary is the line (or surface, in higher dimensions) where predicted probability = 0.5. Everything on one side is classified one way; the other side, the other way." },
      { label: "Where this shows up", body: "Spam filters, medical diagnosis models, content moderation, and fraud detection are all classification. Even 'is this a cat or a dog' image recognition is classification with thousands of classes instead of two." },
    ],
    visualizeIntro: "Add points to either class and watch the decision boundary reposition itself.",
    interactPrompt: "If you add several outlier points far from the rest of their class, what do you expect happens to the boundary?",
    predict: {
      question: "If you add several outlier points far from the rest of their class, what happens to the decision boundary?",
      options: [
        "Nothing — the boundary ignores outliers",
        "The boundary shifts to try to accommodate them",
        "The boundary disappears",
        "Only the outliers move",
      ],
      correctIndex: 1,
      reveal:
        "The decision boundary is fit to every point it's given — a handful of outliers can pull it noticeably, even if most points didn't need it to move.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "Your inbox decides 'spam' or 'not spam' for every new email. What do you think it's actually doing, geometrically?",
        payoff: "Deciding which side of a boundary a new message falls on — that boundary is exactly what classification learns.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A spam classifier doesn't see 'words' the way you do. What space do you think its decision boundary is actually drawn in?",
        payoff: "A high-dimensional space of word-frequency features — one axis per word, and the boundary separates spam from not-spam across all of them at once.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "A photo app blurring your background, a factory camera flagging a defective part, and a social app filtering content — what do you think all three have in common underneath?",
        payoff: "All three are classification — deciding which of several categories something belongs to, just with different categories and different stakes.",
      },
    ],
    missionChallenge: {
      scenario: "Your fraud classifier reports 99% accuracy. Leadership is thrilled. You look closer and find it's missing almost every actual fraud case.",
      task: "What's the most likely explanation?",
      options: [
        {
          label: "Fraud is rare, so predicting 'not fraud' every time already scores about 99% accuracy",
          correct: true,
          explanation: "When one class is rare, accuracy is trivially high for a model that just ignores it. The real metrics here — recall or precision on the fraud class — would expose the problem immediately.",
        },
        {
          label: "The model needs more training epochs",
          correct: false,
          explanation: "More training won't fix a metric that's misleading by construction — the model may already look 'optimal' by accuracy while being useless at the actual task.",
        },
        {
          label: "The dataset must be corrupted",
          correct: false,
          explanation: "Nothing here suggests corrupted data — this is the textbook signature of class imbalance hiding behind a misleading metric.",
        },
      ],
    },
  },
  {
    slug: "overfitting",
    title: "Overfitting",
    shortLabel: "Overfitting",
    emoji: "🪤",
    cluster: "optimization-classical-ml",
    csvId: 86,
    readMinutes: 5,
    difficulty: "mild",
    prereqs: ["classification"],
    isFlagship: false,
    context: {
      hook: "Training accuracy: 99%. Validation accuracy: 71%. Your model looks great on paper and fails in the real world. What happened?",
      question: "How can a model be 'wrong' by being too good at memorizing what it's already seen?",
    },
    learnLayers: [
      { label: "One sentence", body: "Overfitting is when a model memorizes the training data's noise and quirks instead of learning the general pattern, so it performs poorly on new data." },
      { label: "Intuition", body: "A model that's too flexible will bend itself around every data point, including random noise. A model that's too rigid misses real structure — that's underfitting, the opposite failure." },
      { label: "Visual", body: "Slide the model's complexity (polynomial degree) up and watch it swing from underfitting to overfitting." },
      { label: "Technical", body: "Regularization (L1/L2 penalties, dropout), more training data, and early stopping are the standard defenses — each makes it harder for the model to fit noise instead of signal." },
      { label: "Where this shows up", body: "This is why train/validation/test splits exist, why Kaggle leaderboards have separate public and private splits, and why a model that looked great in development can quietly degrade once it meets real, slightly different production data." },
    ],
    visualizeIntro: "Increase the polynomial degree and watch the fitted curve wiggle to chase every point — while validation error creeps back up.",
    interactPrompt: "At what point do you expect training error and validation error to start moving in opposite directions?",
    predict: {
      question: "At what point do training error and validation error start moving in opposite directions?",
      options: [
        "They never diverge if the model is good",
        "Once the model starts fitting noise instead of signal",
        "Only at the very first epoch",
        "Only when the model is too simple",
      ],
      correctIndex: 1,
      reveal:
        "As the model keeps flexing to match training-set quirks, training error keeps dropping — but validation error creeps back up because those quirks don't generalize. That gap is overfitting, live.",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "A student memorizes the exact questions from last year's exam and aces that specific test. What do you predict happens on this year's exam, which asks the same ideas in different words?",
        payoff: "They struggle — memorizing specific questions isn't the same as understanding the material. That gap between 'memorized' and 'generalizes' is exactly what overfitting looks like.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A model with dropout=0 memorizes its training set perfectly. If you add dropout=0.3, what do you predict happens to training accuracy vs. validation accuracy?",
        payoff: "Training accuracy actually drops — but validation performance improves. Making the model slightly worse at memorizing makes it better at generalizing.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "A stock-picking model perfectly explains every historical price swing in its training data. What do you predict about how it performs on new, unseen data?",
        payoff: "Usually worse than a simpler model — a model that explains every past wiggle has learned the noise, not a pattern that actually repeats.",
      },
    ],
    missionChallenge: {
      scenario: "Your model hits 98% training accuracy and only 65% validation accuracy.",
      task: "What's the most direct fix to try first?",
      options: [
        {
          label: "Add regularization (or more training data) to reduce overfitting",
          correct: true,
          explanation: "A 33-point train/validation gap is the signature of overfitting — the model is fitting training-set noise. Regularization, dropout, or more data all directly attack that gap.",
        },
        {
          label: "Train for more epochs to push training accuracy even higher",
          correct: false,
          explanation: "That would widen the gap further — more epochs at this point means memorizing the training set even harder, not generalizing better.",
        },
        {
          label: "Switch to a completely different model architecture",
          correct: false,
          explanation: "The architecture isn't necessarily the problem — this exact symptom shows up across architectures whenever a model is too flexible for the amount of data it has.",
        },
      ],
    },
  },
  {
    slug: "neural-networks",
    title: "Neural Networks",
    shortLabel: "Neural Networks",
    emoji: "🧠",
    cluster: "neural-networks",
    csvId: 161,
    readMinutes: 8,
    difficulty: "spicy",
    prereqs: ["classification", "gradient-descent"],
    isFlagship: false,
    context: {
      hook: "A single straight line can't separate most real-world data. Stack simple units together, though, and the network can bend into almost any shape.",
      question: "How do you go from 'a line' to 'a function that can approximate almost anything'?",
    },
    learnLayers: [
      { label: "One sentence", body: "A neural network is layers of simple units (neurons) — each a weighted sum followed by a nonlinear activation — stacked so the whole network can represent complex, non-linear functions." },
      { label: "Intuition", body: "Each neuron alone is barely more than logistic regression. The power comes from depth and nonlinearity: each layer reshapes the data so the next layer's simple decisions become possible." },
      { label: "Visual", body: "Watch activations light up and flow forward through the layers as an input passes through." },
      { label: "Technical", body: "A Multi-Layer Perceptron stacks fully-connected layers with nonlinear activations (ReLU, sigmoid, tanh) between them. Without the nonlinearity, stacking layers would collapse into a single linear transformation — no more powerful than one layer." },
      { label: "Where this shows up", body: "Every modern AI product — vision, speech, translation, chatbots — is a neural network with a task-specific architecture (convolutions, attention, ...) built on top of this same basic block." },
    ],
    visualizeIntro: "Press run and watch values flow forward, layer by layer, lighting up each neuron in proportion to its activation.",
    interactPrompt: "If you removed every nonlinear activation function, what do you expect the whole multi-layer network would collapse into?",
    predict: {
      question: "If you removed every nonlinear activation function, what would a multi-layer network collapse into?",
      options: [
        "A single linear transformation, no matter how many layers",
        "The same network, just slower",
        "A random function",
        "It would stop working entirely",
      ],
      correctIndex: 0,
      reveal:
        "Stacking linear layers with no nonlinearity between them is mathematically still just one linear transformation — depth adds no extra power without the nonlinear 'bend.'",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "Recognizing a stop sign means combining several simple cues at once — red color, octagon shape, the word 'STOP.' What do you think happens if you only check for one cue at a time?",
        payoff: "It's not enough alone — you need all of them combined. Stacking simple detectors together like this is exactly what a neural network's layers do.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "A deep image classifier stacks dozens of layers. What do you think each successive layer actually learns to detect?",
        payoff: "Increasingly abstract features — early layers catch edges and colors, later layers catch shapes, then whole objects.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "Vision models, language models, and speech models all look completely different from the outside. What do you think they share underneath?",
        payoff: "The exact same basic block you just saw — weighted sum plus nonlinearity — just specialized (convolutions, attention) and scaled up massively.",
      },
    ],
    missionChallenge: {
      scenario: "A teammate builds a 5-layer network to predict house prices, but removes every activation function to 'simplify' the math and speed up training.",
      task: "What do you predict happens to the model's power?",
      options: [
        {
          label: "It collapses to the same power as a single linear layer, no matter how many layers remain",
          correct: true,
          explanation: "Without a nonlinearity between them, stacked linear layers mathematically collapse into one linear transformation — all 5 layers combined can't do more than a single line.",
        },
        {
          label: "It trains faster with no real downside",
          correct: false,
          explanation: "It does compute faster, but at the cost of nearly all the model's representational power — it can no longer learn any curved or complex pattern.",
        },
        {
          label: "It becomes more accurate since there's less to compute",
          correct: false,
          explanation: "Removing nonlinearity doesn't improve accuracy — it removes the network's ability to represent anything beyond a straight line.",
        },
      ],
    },
  },
  {
    slug: "backpropagation",
    title: "Backpropagation",
    shortLabel: "Backpropagation",
    emoji: "⏪",
    cluster: "neural-networks",
    csvId: 166,
    readMinutes: 9,
    difficulty: "spicy",
    prereqs: ["neural-networks", "derivatives"],
    isFlagship: false,
    context: {
      hook: "A network has millions of parameters, spread across dozens of layers. When the final prediction is wrong, how does layer 3 know it needs to change, when the error was only measured at the very end?",
      question: "How does 'the error' find its way backward to every single weight, efficiently?",
    },
    learnLayers: [
      { label: "One sentence", body: "Backpropagation efficiently computes the gradient of the loss with respect to every weight in the network by applying the chain rule backward from the output." },
      { label: "Intuition", body: "Each layer only needs to know two things: how much did I contribute to the final error, and how does my own output depend on my inputs? Multiply those together, layer by layer, moving backward." },
      { label: "Visual", body: "Watch the error signal flow backward through the network, layer by layer, updating each weight along the way." },
      { label: "Technical", body: "For each layer, the local gradient is multiplied by the gradient flowing in from the layer after it (the chain rule) — this is what makes computing gradients for millions of parameters tractable in a single backward pass, instead of recomputing from scratch for each one." },
      { label: "Where this shows up", body: "It's the algorithm that made deep learning practical — implemented once inside every framework's autograd, so you rarely write it by hand. Understanding it explains why vanishing/exploding gradients happen and why tricks like residual connections and gradient clipping exist." },
    ],
    visualizeIntro: "Press run to send a forward pass through, then watch the error flow backward, layer by layer, adjusting each connection.",
    interactPrompt: "Which layer's weights do you expect to receive the smallest gradient updates — the ones nearest the output, or the ones nearest the input?",
    predict: {
      question: "Which layer's weights get the smallest gradient updates — the ones nearest the output, or nearest the input?",
      options: [
        "Layers nearest the output",
        "Layers nearest the input",
        "All layers update equally",
        "It depends only on the loss function",
      ],
      correctIndex: 1,
      reveal:
        "Each layer's gradient is a product of every gradient after it — multiply enough numbers smaller than 1 together and the signal shrinks fast, so early layers often get the smallest updates (the vanishing gradient problem).",
    },
    applyScenarios: [
      {
        level: "toy",
        label: "Everyday",
        setup: "A coach reviews game footage backward from the final score, tracing which late plays mattered most, then which earlier decisions set those plays up. What algorithm do you think this resembles?",
        payoff: "Backpropagation — the same backward flow, tracing credit (or blame) from the final result back through every earlier step.",
      },
      {
        level: "ml",
        label: "In ML",
        setup: "In a very deep network, what do you predict happens to the gradient signal reaching the very first layer?",
        payoff: "It often nearly vanishes — a direct consequence of backprop multiplying many gradients together on the way back, and numbers smaller than 1 shrink fast when multiplied repeatedly.",
      },
      {
        level: "real-world",
        label: "Real-world",
        setup: "PyTorch, TensorFlow, and JAX are built by different companies for different purposes. What core piece of machinery do you think all three still share?",
        payoff: "An autograd engine — whose entire job is running backpropagation automatically, for every model anyone trains, on any of the three frameworks.",
      },
    ],
    missionChallenge: {
      scenario: "Your 50-layer network trains fine — the last few layers' weights update visibly every epoch. But the first few layers barely move at all, epoch after epoch.",
      task: "What's the most likely diagnosis?",
      options: [
        {
          label: "Vanishing gradients — the signal shrinks too much by the time it reaches early layers",
          correct: true,
          explanation: "Backprop multiplies gradients together on the way back through 50 layers — if those factors are consistently smaller than 1, the product shrinks toward zero long before it reaches layer one. Residual connections or different activations (like ReLU) are the standard fixes.",
        },
        {
          label: "The early layers are already fully trained",
          correct: false,
          explanation: "There's no reason early layers would coincidentally start 'done' — the symptom here is a training dynamics problem, not early convergence.",
        },
        {
          label: "The learning rate is too high",
          correct: false,
          explanation: "Too high a learning rate produces instability or divergence across all layers, not a clean split where only the earliest layers stall.",
        },
      ],
    },
  },
];
