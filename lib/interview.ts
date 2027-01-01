import { mixOptions } from "@/lib/shuffle";
import { CONCEPT_ORDER, type ConceptSlug } from "@/lib/concepts";

export type InterviewMCQQuestion = {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type InterviewQuiz = {
  conceptSlug: ConceptSlug;
  questions: InterviewMCQQuestion[];
};

/** A deeper, free-text question graded by /api/evaluate — optional per concept, shown as a bonus stage after the MCQ round. */
export type InterviewQuestion = {
  id: string;
  relatedConcept: ConceptSlug;
  level: "concept" | "applied" | "debugging" | "system";
  prompt: string;
  rubric: string;
};

const QUIZ_CONTENT: Record<ConceptSlug, Omit<InterviewMCQQuestion, "id">[]> = {
  vectors: [
    {
      prompt: "Doubling both coordinates of a vector (and nothing else) does what to it?",
      options: [
        "Stretches it outward, same direction",
        "Rotates it 90°",
        "Flips its direction",
        "Shrinks it toward the origin",
      ],
      correctIndex: 0,
      explanation: "Scaling both coordinates by the same positive number stretches the vector outward from the origin without changing which way it points.",
    },
    {
      prompt: "In a word-embedding space, 'king' − 'queen' ends up closest to which vector?",
      options: [
        "'man' − 'woman'",
        "'queen' − 'king'",
        "the zero vector",
        "a random unrelated vector",
      ],
      correctIndex: 0,
      explanation: "Vector arithmetic on good embeddings captures actual meaning — the direction from 'queen' to 'king' matches the direction from 'woman' to 'man'.",
    },
    {
      prompt: "A recommendation system keeps suggesting irrelevant items. What's the first thing worth checking?",
      options: [
        "Whether the embedding vectors actually capture similarity well",
        "Whether the servers are fast enough",
        "Whether there are enough items in the catalog",
        "Whether the UI renders results correctly",
      ],
      correctIndex: 0,
      explanation: "Recommendations are only as good as the vector space itself — if 'similar' items don't land close together, no amount of tuning elsewhere fixes it.",
    },
    {
      prompt: "A user's taste vector and a song vector point almost the same way, but the song vector is much longer. Why can they still count as a strong match?",
      options: [
        "Longer vectors always rank higher",
        "Magnitude is all that matters",
        "Similarity uses direction (angle), not magnitude",
        "They can't be a match at all",
      ],
      correctIndex: 2,
      explanation: "Cosine similarity compares the angle between vectors, so two that point the same way match strongly even if one is much longer.",
    },
  ],
  matrices: [
    {
      prompt: "Multiplying a vector by the identity matrix (rows (1,0) and (0,1)) does what?",
      options: [
        "Returns the vector unchanged",
        "Rotates it 90°",
        "Scales it to zero",
        "Swaps its coordinates",
      ],
      correctIndex: 0,
      explanation: "Rows (1,0) and (0,1) ask 'how much x' and 'how much y' and hand back exactly what went in.",
    },
    {
      prompt: "A fully-connected layer maps a 784-dim input to a 128-dim hidden layer. What actually performs that transformation?",
      options: [
        "A single weight matrix W, via one matrix multiplication",
        "784 separate matrices, one per input",
        "Only the bias term",
        "A dot product repeated 128 times independently",
      ],
      correctIndex: 0,
      explanation: "One weight matrix reshapes all 784 numbers into 128 in a single matrix multiplication — that's the entire operation.",
    },
    {
      prompt: "A teammate's model runs 10x slower than expected on GPU despite a standard architecture. What's a likely first thing to check?",
      options: [
        "Whether matrix multiplications are using GPU-efficient shapes/batching",
        "Whether the loss function is differentiable",
        "Whether the dataset has enough examples",
        "Whether the model has too few layers",
      ],
      correctIndex: 0,
      explanation: "GPUs are built to accelerate matrix multiplication — oddly-shaped or unbatched matrix ops are a common cause of unexplained slowdowns.",
    },
    {
      prompt: "In a transformer, Q = XWq, K = XWk, V = XWv means the same input X is:",
      options: [
        "Copied unchanged three times",
        "Transformed by three different learned matrices",
        "Multiplied by one shared matrix",
        "Discarded except for V",
      ],
      correctIndex: 1,
      explanation: "Three separate learned weight matrices produce three different transformations of the same input — the Query, Key, and Value.",
    },
  ],
  "dot-product": [
    {
      prompt: "At what angle between two vectors does the dot product hit exactly zero?",
      options: ["90°", "0°", "45°", "180°"],
      correctIndex: 0,
      explanation: "cos(90°) = 0, so any two perpendicular vectors have a dot product of exactly zero.",
    },
    {
      prompt: "An attention score in a transformer starts as which operation between a Query and a Key vector?",
      options: ["A dot product", "A cross product", "An elementwise division", "A matrix inverse"],
      correctIndex: 0,
      explanation: "The raw attention score is a dot product between Query and Key, before softmax turns scores into weights.",
    },
    {
      prompt: "A semantic search feature matches word-for-word but misses results that mean the same thing in different words. What's the likely issue?",
      options: [
        "The embeddings aren't capturing meaning well, so similarity rewards surface text",
        "The dot product formula is implemented incorrectly",
        "The search index is too small",
        "The vectors are too long",
      ],
      correctIndex: 0,
      explanation: "Dot product / cosine similarity is only as good as what the vectors represent — the fix is better embeddings, not the arithmetic.",
    },
    {
      prompt: "How does cosine similarity differ from a raw dot product?",
      options: [
        "It normalizes by vector lengths, isolating direction from magnitude",
        "It adds the two vectors together first",
        "It uses only the first coordinate",
        "It squares the final result",
      ],
      correctIndex: 0,
      explanation: "Cosine similarity divides the dot product by both vectors' lengths, so it measures direction alone regardless of scale.",
    },
  ],
  derivatives: [
    {
      prompt: "At a peak or valley of a smooth curve, the derivative (slope) is:",
      options: ["Exactly zero", "Always positive", "Always negative", "Undefined"],
      correctIndex: 0,
      explanation: "The curve momentarily flattens at a peak or valley — the tangent line is horizontal, so the slope is zero.",
    },
    {
      prompt: "What does backpropagation compute for each of a network's millions of weights?",
      options: [
        "A derivative of the loss with respect to that weight",
        "A probability distribution over classes",
        "The weight's raw stored value",
        "A dot product with every other weight",
      ],
      correctIndex: 0,
      explanation: "Backprop computes, for every weight, how the loss changes if that weight nudges slightly — exactly the definition of a derivative.",
    },
    {
      prompt: "Training loss is decreasing, but so slowly it would take a week to finish. What's a likely fix, given the learning rate scales the derivative-based step?",
      options: [
        "Increase the learning rate that scales the step",
        "Recompute the derivatives with a different formula",
        "Add more layers to the model",
        "Switch to a different loss function",
      ],
      correctIndex: 0,
      explanation: "The derivative gives the right direction; the learning rate decides how far to step. If steps are just too tiny, scaling them up is the direct lever.",
    },
    {
      prompt: "A partial derivative measures how the output changes with respect to:",
      options: [
        "All inputs at once",
        "The output only",
        "Time, always",
        "One input while the others are held fixed",
      ],
      correctIndex: 3,
      explanation: "Stacking every partial derivative into a vector gives the gradient — the direction of steepest increase.",
    },
  ],
  "probability-distributions": [
    {
      prompt: "Increasing a distribution's standard deviation does what to its confidence in a narrow range of outcomes?",
      options: [
        "Decreases it — the distribution spreads out",
        "Increases it — the distribution narrows",
        "No change",
        "Makes it bimodal",
      ],
      correctIndex: 0,
      explanation: "A larger standard deviation spreads probability mass across a wider range — that's what 'less confident' looks like as a shape.",
    },
    {
      prompt: "A classifier choosing among 1,000 possible classes outputs its final prediction as:",
      options: [
        "A full probability distribution over every class",
        "A single confidence number",
        "A binary yes/no per class, independently",
        "The raw, un-normalized scores",
      ],
      correctIndex: 0,
      explanation: "Softmax turns raw scores into a valid probability distribution that sums to 1 across every class.",
    },
    {
      prompt: "A model outputs '51% cat, 49% dog' on nearly every image, even obvious ones. What does this shape tell you?",
      options: [
        "The model is very uncertain — its distribution isn't concentrating on the right answer",
        "The model is confident, since it always picks the higher number",
        "The images must be corrupted",
        "The model has too many parameters",
      ],
      correctIndex: 0,
      explanation: "A near-50/50 split even on obvious images means the distribution isn't concentrating — a well-trained model should output something like 97% on an unambiguous case.",
    },
    {
      prompt: "An LLM's 'temperature' setting changes its output by:",
      options: [
        "Editing the model's trained weights",
        "Reshaping the probability distribution it samples the next token from",
        "Adding more transformer layers",
        "Setting the optimizer's learning rate",
      ],
      correctIndex: 1,
      explanation: "Higher temperature flattens the distribution (more random); lower temperature sharpens it (more deterministic).",
    },
  ],
  "loss-functions": [
    {
      prompt: "Which loss punishes a wildly wrong but confident prediction harder?",
      options: ["Cross-entropy", "MSE", "They punish it equally", "Neither penalizes confidence"],
      correctIndex: 0,
      explanation: "Cross-entropy grows toward infinity as a confident prediction approaches the wrong answer — MSE only grows quadratically, so it's comparatively forgiving.",
    },
    {
      prompt: "Swapping a model's loss from MSE to MAE (mean absolute error) changes how it treats:",
      options: ["Outliers — it penalizes them far less", "The learning rate", "The number of parameters", "The activation function"],
      correctIndex: 0,
      explanation: "MAE grows linearly with error instead of squaring it, so one wild outlier no longer dominates the loss.",
    },
    {
      prompt: "A fraud model's loss looks low overall, but it misses nearly every actual fraud case. What's the likely diagnosis?",
      options: [
        "The loss/metric doesn't match the problem — fraud is rare and needs class weighting or a different loss",
        "The model needs more training epochs",
        "The learning rate is too high",
        "The model architecture is too simple",
      ],
      correctIndex: 0,
      explanation: "When one outcome is rare, an unweighted loss can look small while barely penalizing missed cases — the objective itself needs to change.",
    },
    {
      prompt: "Which loss is the standard default for a multi-class classification model?",
      options: [
        "Mean squared error",
        "Mean absolute error",
        "Cross-entropy",
        "Hinge distance",
      ],
      correctIndex: 2,
      explanation: "Cross-entropy pairs naturally with a softmax output; MSE and MAE are the go-to losses for regression instead.",
    },
  ],
  "gradient-descent": [
    {
      prompt: "What happens if you crank the learning rate up 10x?",
      options: [
        "It can overshoot and diverge instead of converging",
        "It always reaches the minimum faster, no downside",
        "It has no effect on the outcome",
        "It converges to a different minimum every time",
      ],
      correctIndex: 0,
      explanation: "Past a critical size, each step overshoots the minimum by more than the last — that's what an exploding training loss looks like.",
    },
    {
      prompt: "At each step, gradient descent moves parameters:",
      options: ["Opposite the gradient of the loss", "Toward the gradient of the loss", "In a random direction", "Only along the bias term"],
      correctIndex: 0,
      explanation: "θ = θ − α∇L(θ) — subtracting the gradient moves toward lower loss.",
    },
    {
      prompt: "A teammate says training loss is completely flat and wants to redesign the whole architecture. What should they check first?",
      options: ["The learning rate", "Add more layers", "Collect more training data", "Switch the loss function"],
      correctIndex: 0,
      explanation: "A flat loss is the classic symptom of a learning rate that's far too small — it's the fastest thing to rule out before a redesign.",
    },
    {
      prompt: "Optimizers like Adam and RMSProp are best described as:",
      options: [
        "Variations on gradient descent",
        "Replacements that use no gradients at all",
        "Loss functions",
        "Model architectures",
      ],
      correctIndex: 0,
      explanation: "They're all refinements of the same 'step downhill along the gradient' idea, adding adaptive step sizes and momentum.",
    },
  ],
  "linear-regression": [
    {
      prompt: "Where should the 'best-fit' line sit relative to a scatter of points?",
      options: [
        "Balanced so the total squared distance to all points is smallest",
        "Through as many points exactly as possible",
        "Through the leftmost and rightmost point",
        "Along the x-axis",
      ],
      correctIndex: 0,
      explanation: "The best line minimizes the total squared vertical distance across every point at once — not the one that touches the most points.",
    },
    {
      prompt: "How does linear regression handle predictions that depend on more than one variable?",
      options: [
        "It adds more weighted terms — one per feature",
        "It can only ever handle one variable",
        "It automatically switches to a neural network",
        "It ignores the extra variables",
      ],
      correctIndex: 0,
      explanation: "y = a₁x₁ + a₂x₂ + ... + b — the same idea, just one weighted sum per feature instead of one line.",
    },
    {
      prompt: "A stakeholder needs to trust and explain a price prediction. You have a linear regression at 91% accuracy and a black-box model at 93%. Which do you ship?",
      options: [
        "The linear regression, since interpretability matters here",
        "The black-box model, since it's more accurate",
        "Whichever trains faster",
        "Both, and average their predictions",
      ],
      correctIndex: 0,
      explanation: "With linear regression you can point at the coefficients directly — that interpretability often outweighs a 2-point accuracy gain when a human must justify the decision.",
    },
    {
      prompt: "For linear regression, the closed-form normal equation and gradient descent will:",
      options: [
        "Give different best-fit lines",
        "Only work with a single feature",
        "Never converge",
        "Reach the same optimal fit",
      ],
      correctIndex: 3,
      explanation: "Both minimize the same squared error, so they land on the same best-fit parameters — gradient descent just gets there iteratively.",
    },
  ],
  classification: [
    {
      prompt: "The decision boundary in classification is drawn where:",
      options: ["Predicted probability equals 0.5", "Predicted probability equals 0", "Predicted probability equals 1", "The data has the most points"],
      correctIndex: 0,
      explanation: "Below 0.5 → one class, above 0.5 → the other; the boundary sits exactly at 0.5.",
    },
    {
      prompt: "Adding several outlier points far from the rest of their class does what to the decision boundary?",
      options: ["It shifts to try to accommodate them", "Nothing — it ignores outliers", "It disappears", "Only the outliers move"],
      correctIndex: 0,
      explanation: "The boundary is fit to every point it's given — a handful of outliers can pull it noticeably.",
    },
    {
      prompt: "Your fraud classifier reports 99% accuracy, but misses almost every actual fraud case. What's the likely explanation?",
      options: [
        "Fraud is rare, so predicting 'not fraud' every time already scores ~99%",
        "The model needs more training epochs",
        "The dataset must be corrupted",
        "The classifier is using the wrong activation function",
      ],
      correctIndex: 0,
      explanation: "When one class is rare, accuracy is trivially high for a model that just ignores it — recall or precision on the fraud class would expose the problem.",
    },
    {
      prompt: "Logistic regression turns a linear combination of inputs into a probability using:",
      options: [
        "A ReLU",
        "A sigmoid function",
        "A matrix inverse",
        "A raw dot product",
      ],
      correctIndex: 1,
      explanation: "The sigmoid squashes any real number into (0, 1) so the output can be read as a probability.",
    },
  ],
  overfitting: [
    {
      prompt: "Training accuracy is 99%, validation accuracy is 71%. What's happening?",
      options: [
        "The model is overfitting — memorizing training data instead of generalizing",
        "The model is underfitting",
        "The validation set is broken",
        "This is normal and expected",
      ],
      correctIndex: 0,
      explanation: "That gap is the signature of a model fitting training-set noise instead of learning a pattern that generalizes.",
    },
    {
      prompt: "Adding dropout to a model that previously memorized its training set perfectly typically does what to training vs. validation accuracy?",
      options: [
        "Training accuracy drops slightly, validation accuracy improves",
        "Both drop",
        "Both improve equally",
        "Training improves, validation drops",
      ],
      correctIndex: 0,
      explanation: "Making the model slightly worse at memorizing makes it better at generalizing to new data.",
    },
    {
      prompt: "Your model hits 98% training accuracy and 65% validation accuracy. What's the most direct fix to try first?",
      options: [
        "Add regularization or more training data",
        "Train for more epochs to push training accuracy even higher",
        "Switch to a completely different architecture",
        "Increase the learning rate",
      ],
      correctIndex: 0,
      explanation: "That 33-point gap is overfitting — regularization, dropout, or more data all directly target it.",
    },
    {
      prompt: "Why do Kaggle competitions keep separate public and private leaderboard splits?",
      options: [
        "To score submissions faster",
        "To shrink the dataset",
        "To catch models that overfit the public split instead of generalizing",
        "To hide the labels permanently",
      ],
      correctIndex: 2,
      explanation: "A model tuned to the public split can still fail on the unseen private split — the gap between them reveals overfitting.",
    },
  ],
  "neural-networks": [
    {
      prompt: "If you removed every nonlinear activation function from a multi-layer network, it would collapse into:",
      options: [
        "A single linear transformation, no matter how many layers",
        "The same network, just slower",
        "A random function",
        "It would stop working entirely",
      ],
      correctIndex: 0,
      explanation: "Composing linear functions is still linear — depth adds no extra power without a nonlinear 'bend' between layers.",
    },
    {
      prompt: "In a deep image classifier, what do later layers typically learn to detect, compared to early layers?",
      options: [
        "Increasingly abstract features (shapes, objects) vs. edges and colors",
        "Exactly the same features, repeated",
        "Nothing — only the first layer learns anything",
        "Raw pixel values only",
      ],
      correctIndex: 0,
      explanation: "Early layers catch edges and colors; later layers build on those into shapes and then whole objects.",
    },
    {
      prompt: "A teammate removes every activation function from a 5-layer network to 'simplify the math.' What happens to the model's power?",
      options: [
        "It collapses to the power of a single linear layer",
        "It trains faster with no real downside",
        "It becomes more accurate since there's less to compute",
        "Nothing changes",
      ],
      correctIndex: 0,
      explanation: "Without nonlinearity between them, all 5 stacked layers combined can't do more than a single line.",
    },
    {
      prompt: "The nonlinear activation between layers (ReLU, sigmoid, tanh) exists to:",
      options: [
        "Let stacked layers represent non-linear functions",
        "Speed up matrix multiplication",
        "Cut the parameter count",
        "Normalize the inputs",
      ],
      correctIndex: 0,
      explanation: "Without it, stacked linear layers collapse into a single linear map — the nonlinearity is what makes depth powerful.",
    },
  ],
  backpropagation: [
    {
      prompt: "Which layers typically get the smallest gradient updates in a very deep network?",
      options: ["Layers nearest the input", "Layers nearest the output", "All layers update equally", "It depends only on the loss function"],
      correctIndex: 0,
      explanation: "Each layer's gradient is a product of every gradient after it — multiplying enough numbers smaller than 1 shrinks the signal fast by the time it reaches early layers.",
    },
    {
      prompt: "Backpropagation computes gradients for every weight by applying which rule backward through the network?",
      options: ["The chain rule", "Bayes' rule", "The product rule alone", "The pigeonhole principle"],
      correctIndex: 0,
      explanation: "Each layer's local gradient is chained with the gradient flowing in from the layer after it.",
    },
    {
      prompt: "A 50-layer network's last few layers update fine every epoch, but the first few barely move. What's the likely diagnosis?",
      options: [
        "Vanishing gradients — the signal shrinks too much by the time it reaches early layers",
        "The early layers are already fully trained",
        "The learning rate is too high",
        "The loss function is wrong",
      ],
      correctIndex: 0,
      explanation: "Backprop multiplies gradients together on the way back through 50 layers — if those factors are consistently smaller than 1, the product shrinks toward zero long before reaching layer one.",
    },
    {
      prompt: "Residual (skip) connections help very deep networks mainly by:",
      options: [
        "Removing the need for a loss function",
        "Giving gradients a shorter path backward, easing vanishing gradients",
        "Adding parameters so the model can memorize more",
        "Replacing backpropagation entirely",
      ],
      correctIndex: 1,
      explanation: "A skip connection lets gradient flow directly across layers, so early layers still receive a usable signal.",
    },
  ],
};

export const INTERVIEW_QUIZZES: InterviewQuiz[] = CONCEPT_ORDER.map((conceptSlug) => ({
  conceptSlug,
  // Written with the right answer first; shown in a stable mixed order.
  questions: QUIZ_CONTENT[conceptSlug].map((q, i) => ({ id: `${conceptSlug}-${i + 1}`, ...mixOptions(q, `${conceptSlug}-${i + 1}`) })),
}));

export function getInterviewQuiz(slug: string): InterviewQuiz | undefined {
  return INTERVIEW_QUIZZES.find((q) => q.conceptSlug === slug);
}

export const INTERVIEW_QUESTIONS: InterviewQuestion[] = [
  {
    id: "overfitting-gap",
    relatedConcept: "overfitting",
    level: "applied",
    prompt:
      "Your model gets 99% training accuracy but only 72% validation accuracy. Explain what's happening and how you'd investigate and fix it.",
    rubric: `A strong answer should:
- Name this as overfitting / high variance (memorizing training data instead of generalizing)
- Mention that the model's capacity may be too high relative to the amount/diversity of training data
- Propose concrete fixes: regularization (L1/L2, dropout), more or more diverse training data, early stopping, reducing model complexity
- Mention validating the diagnosis (e.g. plotting train vs. validation loss curves over epochs) before jumping to fixes
- Bonus: mention data leakage as an alternative explanation worth ruling out if the gap is unusually large`,
  },
];

export function getInterviewQuestion(id: string): InterviewQuestion | undefined {
  return INTERVIEW_QUESTIONS.find((q) => q.id === id);
}

export function getDeepDiveQuestion(conceptSlug: string): InterviewQuestion | undefined {
  return INTERVIEW_QUESTIONS.find((q) => q.relatedConcept === conceptSlug);
}
