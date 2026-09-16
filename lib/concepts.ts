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

export type ApplyScenario = {
  level: "toy" | "ml" | "real-world" | "job";
  label: string;
  body: string;
};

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
  cluster: ClusterId;
  csvId: number;
  prereqs: ConceptSlug[];
  isFlagship: boolean;
  context: { hook: string; question: string };
  learnLayers: LearnLayer[];
  visualizeIntro: string;
  interactPrompt: string;
  predict: PredictionQuestion;
  applyScenarios: ApplyScenario[];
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
    cluster: "foundations-math",
    csvId: 1,
    prereqs: [],
    isFlagship: true,
    context: {
      hook:
        "A word, an image, a user, a sentence — your model can't touch any of them directly. Everything a neural network sees first gets turned into a list of numbers.",
      question: "What does it actually mean to represent a 'thing' as a list of numbers you can do math on?",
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
      question: "If you double both coordinates of a vector, what happens to it?",
      options: [
        "Direction changes, length stays the same",
        "Direction stays the same, length doubles",
        "Both direction and length double",
        "Nothing changes",
      ],
      correctIndex: 1,
      reveal:
        "Scaling a vector by a positive number stretches it without changing which way it points — only the magnitude doubles.",
    },
    applyScenarios: [
      { level: "toy", label: "Everyday", body: "Netflix could describe 'The Office' as (comedy=9, drama=1) and 'Breaking Bad' as (comedy=1, drama=9) — two points in the same space. A new sitcom's point lands close to the first and far from the second, which is exactly how 'similar shows' gets computed." },
      { level: "ml", label: "In ML", body: "A word embedding model represents 'king' and 'queen' as vectors. Their difference is nearly the same as the difference between 'man' and 'woman' — vector arithmetic captures meaning." },
      { level: "real-world", label: "Real-world", body: "Spotify represents your listening habits as a vector, and every song as a vector. Recommendations are just: find songs whose vectors point in a similar direction to yours." },
      { level: "job", label: "On the job", body: "You're asked to debug why a recommendation system suggests irrelevant items. First question to ask: what are the embedding vectors actually capturing, and are two 'similar' items really landing close together in that space?" },
    ],
  },
  {
    slug: "matrices",
    title: "Matrices & Matrix Multiplication",
    shortLabel: "Matrices",
    cluster: "foundations-math",
    csvId: 3,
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
      { level: "toy", label: "Everyday", body: "Rotating a photo 90° in your phone's gallery app, flipping it, or resizing it are each just one matrix multiplied against every pixel's coordinates — a different matrix for a different transformation." },
      { level: "ml", label: "In ML", body: "A fully-connected layer's weight matrix W transforms a 784-dim flattened image into a 128-dim hidden representation." },
      { level: "real-world", label: "Real-world", body: "Every forward pass through GPT is a sequence of matrix multiplications — that's most of the compute an LLM burns at inference time." },
    ],
  },
  {
    slug: "dot-product",
    title: "Dot Product",
    shortLabel: "Dot Product",
    cluster: "foundations-math",
    csvId: 2,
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
      { level: "toy", label: "Everyday", body: "Two songs you play on repeat pull your 'taste' in the same direction; a genre you never touch pulls in an unrelated direction. The dot product is the actual number a recommender uses to tell 'similar direction' from 'unrelated.'" },
      { level: "ml", label: "In ML", body: "Cosine similarity between two sentence embeddings tells a semantic search system how related two pieces of text are." },
      { level: "real-world", label: "Real-world", body: "Every attention score in every transformer — the mechanism behind ChatGPT, Claude, and every modern LLM — starts as a dot product between a Query and a Key vector." },
    ],
  },
  {
    slug: "derivatives",
    title: "Derivatives & Rates of Change",
    shortLabel: "Derivatives",
    cluster: "foundations-math",
    csvId: 37,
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
      { level: "toy", label: "Everyday", body: "Your car's speedometer is a derivative — it reports how fast your position is changing right now, not your average speed over the whole trip." },
      { level: "ml", label: "In ML", body: "Backpropagation is repeated application of the chain rule — multiplying derivatives layer by layer to find how the loss changes with respect to every weight." },
      { level: "real-world", label: "Real-world", body: "Every training step of every neural network ever trained computes derivatives (via autograd) to know which direction to adjust millions of parameters." },
    ],
  },
  {
    slug: "probability-distributions",
    title: "Probability Distributions",
    shortLabel: "Probability",
    cluster: "foundations-math",
    csvId: 16,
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
      { level: "toy", label: "Everyday", body: "A weather app saying '70% chance of rain' isn't guessing — it's reporting a distribution over possible outcomes, the same way a model reports how confident it is instead of a flat yes/no." },
      { level: "ml", label: "In ML", body: "A classifier's final softmax layer outputs a probability distribution over every possible class." },
      { level: "real-world", label: "Real-world", body: "An LLM generating text samples the next token from a probability distribution over its entire vocabulary at every single step." },
    ],
  },
  {
    slug: "loss-functions",
    title: "Loss Functions",
    shortLabel: "Loss Functions",
    cluster: "optimization-classical-ml",
    csvId: 170,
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
      { level: "toy", label: "Everyday", body: "Your GPS app comparing its predicted arrival time to when you actually arrived, trip after trip, is running the same idea as a loss function: measure the gap between predicted and actual so the next prediction improves." },
      { level: "ml", label: "In ML", body: "Swapping a model's loss function from MSE to MAE (mean absolute error) changes how much it's penalized for outliers." },
      { level: "job", label: "On the job", body: "Your fraud model's loss is low overall, but it's missing nearly every actual fraud case. Diagnosis: the loss function (and metric) don't match the business problem — you likely need class weighting or a different loss." },
    ],
  },
  {
    slug: "gradient-descent",
    title: "Gradient Descent",
    shortLabel: "Gradient Descent",
    cluster: "optimization-classical-ml",
    csvId: 46,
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
      { level: "toy", label: "Everyday", body: "Adjusting a shower to the right temperature — a little too cold, turn the knob, still cold, turn more, now slightly too hot, back off a touch — is gradient descent: small repeated steps in whichever direction reduces the 'error.'" },
      { level: "ml", label: "In ML", body: "Train a linear regression model: gradient descent adjusts the slope and intercept until the line fits the data as closely as possible." },
      { level: "real-world", label: "Real-world", body: "You're predicting house prices and the loss barely moves after 50 epochs." },
      { level: "job", label: "On the job", body: "Your model's training loss isn't decreasing. Before touching architecture, check the learning rate first — it's the single most common cause." },
    ],
  },
  {
    slug: "linear-regression",
    title: "Linear Regression",
    shortLabel: "Linear Regression",
    cluster: "optimization-classical-ml",
    csvId: 96,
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
      { level: "toy", label: "Everyday", body: "A real-estate site estimating a home's price plots price against square footage for homes already sold, fits a line through them, and reads the price straight off that line for a new listing." },
      { level: "ml", label: "In ML", body: "Multiple linear regression extends this to many input features: y = a1x1 + a2x2 + ... + b." },
      { level: "real-world", label: "Real-world", body: "You're predicting house prices from square footage, bedrooms, and location — linear regression is often the first baseline model any ML engineer tries." },
      { level: "job", label: "On the job", body: "A stakeholder asks 'why did the model predict this price?' — with linear regression, you can point directly at the coefficients. That interpretability is often worth more than a small accuracy gain from a black-box model." },
    ],
  },
  {
    slug: "classification",
    title: "Classification",
    shortLabel: "Classification",
    cluster: "optimization-classical-ml",
    csvId: 101,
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
      { level: "toy", label: "Everyday", body: "Your inbox drawing a line between 'spam' and 'not spam' for every new email is classification — literally deciding which side of a boundary a new message falls on." },
      { level: "ml", label: "In ML", body: "A spam classifier draws a boundary in a high-dimensional space of word-frequency features." },
      { level: "job", label: "On the job", body: "Your fraud classifier has 99% accuracy but misses almost all real fraud — because fraud is rare, and 99% accuracy is trivial to achieve by predicting 'not fraud' every time. Accuracy alone hid the real problem." },
    ],
  },
  {
    slug: "overfitting",
    title: "Overfitting",
    shortLabel: "Overfitting",
    cluster: "optimization-classical-ml",
    csvId: 86,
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
      { level: "toy", label: "Everyday", body: "A student who memorizes the exact questions from last year's exam aces that specific test, then struggles when this year's exam asks the same ideas in different words — that's overfitting." },
      { level: "ml", label: "In ML", body: "A model with dropout=0 memorizes the training set; add dropout=0.3 and validation performance improves even though training accuracy drops." },
      { level: "job", label: "On the job", body: "Diagnose a model with 98% training accuracy and 65% validation accuracy — walk through data size, regularization, and model capacity as candidate fixes." },
    ],
  },
  {
    slug: "neural-networks",
    title: "Neural Networks",
    shortLabel: "Neural Networks",
    cluster: "neural-networks",
    csvId: 161,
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
      { level: "toy", label: "Everyday", body: "Recognizing a stop sign means combining several simple cues at once — red color, octagon shape, the word 'STOP' — no single cue is enough alone. Stacking simple detectors together is exactly what a neural network's layers do." },
      { level: "ml", label: "In ML", body: "A deep network for image classification stacks dozens of layers, each learning increasingly abstract features." },
      { level: "real-world", label: "Real-world", body: "Every layer of every modern AI system — vision, language, speech — is built from this same block, just specialized (convolutions, attention) and scaled up massively." },
    ],
  },
  {
    slug: "backpropagation",
    title: "Backpropagation",
    shortLabel: "Backpropagation",
    cluster: "neural-networks",
    csvId: 166,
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
      { level: "toy", label: "Everyday", body: "A coach reviewing game footage backward from the final score — tracing which late plays mattered most, then which earlier decisions set those plays up — is the same backward flow behind backpropagation." },
      { level: "ml", label: "In ML", body: "Vanishing gradients — where early layers get almost no gradient signal in very deep networks — is a direct consequence of how backprop multiplies gradients together." },
      { level: "job", label: "On the job", body: "Your very deep network trains fine for the last few layers but the earliest layers barely update at all — diagnose this as a vanishing gradient problem and consider residual connections or different activations." },
    ],
  },
];
