import { mixOptions } from "@/lib/shuffle";
import type { ClusterId } from "@/lib/concepts";

export type CheckpointQuestion = {
  id: string;
  type: "recall" | "conceptual" | "prediction" | "debugging" | "application";
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation: string;
};

export type Checkpoint = {
  id: ClusterId;
  title: string;
  questions: CheckpointQuestion[];
};

const WRITTEN: Checkpoint[] = [
  {
    id: "foundations-math",
    title: "Checkpoint: Math Foundations",
    questions: [
      {
        id: "vec-magnitude",
        type: "recall",
        prompt: "What is the magnitude of the vector (4, 3)?",
        options: ["5", "7", "12", "1"],
        correctIndex: 0,
        explanation: "‖v‖ = √(4² + 3²) = √25 = 5.",
      },
      {
        id: "dot-perp",
        type: "conceptual",
        prompt: "If two vectors are perpendicular, their dot product is:",
        options: ["0", "1", "-1", "undefined"],
        correctIndex: 0,
        explanation: "cos(90°) = 0, so a·b = |a||b|cos(θ) = 0.",
      },
      {
        id: "matrix-rotate",
        type: "prediction",
        prompt: "You multiply a vector by the matrix [[0,-1],[1,0]]. What happens to it?",
        options: ["It rotates 90°", "It doubles in length", "It stays the same", "It reflects across the x-axis"],
        correctIndex: 0,
        explanation: "This is the standard 90° rotation matrix.",
      },
      {
        id: "derivative-peak",
        type: "prediction",
        prompt: "At the very top of a smooth hill-shaped curve, the derivative is:",
        options: ["0", "positive", "negative", "undefined"],
        correctIndex: 0,
        explanation: "The tangent line is flat at a local maximum — slope zero.",
      },
      {
        id: "distribution-narrow",
        type: "application",
        prompt: "A model's predicted probability distribution is very tall and narrow around one outcome. This means the model is:",
        options: ["confident about a specific outcome", "uncertain across many outcomes", "always wrong", "untrained"],
        correctIndex: 0,
        explanation: "Low spread (low std dev) concentrated around one value = high confidence in that outcome.",
      },
    ],
  },
  {
    id: "optimization-classical-ml",
    title: "Checkpoint: Optimization & Classical ML",
    questions: [
      {
        id: "ce-punish",
        type: "conceptual",
        prompt: "Cross-entropy loss punishes which kind of mistake most harshly?",
        options: ["a confident wrong prediction", "a low-confidence wrong prediction", "a correct prediction", "a missing prediction"],
        correctIndex: 0,
        explanation: "−log(p) explodes as a confident prediction (p→0 for the true class) turns out wrong.",
      },
      {
        id: "loss-explode",
        type: "debugging",
        prompt: "Training loss oscillates wildly and increases every step. Most likely cause?",
        options: ["learning rate too high", "learning rate too low", "too much training data", "the model has converged"],
        correctIndex: 0,
        explanation: "Overshooting the minimum repeatedly is the signature of an unstable, too-large learning rate.",
      },
      {
        id: "gd-direction",
        type: "recall",
        prompt: "Gradient descent updates parameters by moving...",
        options: ["opposite the gradient of the loss", "toward the gradient of the loss", "in a random direction", "only the bias term"],
        correctIndex: 0,
        explanation: "θ = θ − α∇L(θ) — subtracting the gradient moves toward lower loss.",
      },
      {
        id: "decision-boundary",
        type: "application",
        prompt: "A classifier's decision boundary sits where predicted probability equals:",
        options: ["0.5", "0", "1", "the mean of the data"],
        correctIndex: 0,
        explanation: "Below 0.5 → one class, above 0.5 → the other; the boundary is exactly at 0.5.",
      },
      {
        id: "overfit-fix",
        type: "debugging",
        prompt: "Training accuracy is 99%, validation accuracy is 65%. Best first step?",
        options: ["add regularization or more data", "train more epochs on the same data", "remove all regularization", "make the model even larger"],
        correctIndex: 0,
        explanation: "That gap is the signature of overfitting — regularization, dropout, or more data all target it directly.",
      },
    ],
  },
  {
    id: "neural-networks",
    title: "Checkpoint: Neural Networks",
    questions: [
      {
        id: "no-nonlinearity",
        type: "conceptual",
        prompt: "Without any nonlinear activation functions, stacking multiple linear layers is equivalent to:",
        options: ["a single linear layer", "an infinitely more powerful network", "a convolutional network", "a decision tree"],
        correctIndex: 0,
        explanation: "Composing linear functions is still linear — depth alone adds nothing without nonlinearity.",
      },
      {
        id: "vanishing-grad",
        type: "debugging",
        prompt: "In a very deep network, the earliest layers barely update during training. This is most likely:",
        options: ["a vanishing gradient problem", "overfitting", "too high a learning rate", "a data leakage issue"],
        correctIndex: 0,
        explanation: "Gradients shrink as they're multiplied backward through many layers — classic vanishing gradients.",
      },
      {
        id: "backprop-rule",
        type: "recall",
        prompt: "Backpropagation computes gradients by applying which rule backward through the network?",
        options: ["the chain rule", "the product rule alone", "Bayes' rule", "the pigeonhole principle"],
        correctIndex: 0,
        explanation: "Each layer's local gradient is chained (multiplied) with the gradient flowing in from the layer after it.",
      },
    ],
  },
];

// Written with the right answer first; shown in a stable mixed order.
export const CHECKPOINTS: Checkpoint[] = WRITTEN.map((c) => ({ ...c, questions: c.questions.map((q) => mixOptions(q, q.id)) }));

export function getCheckpoint(id: string): Checkpoint | undefined {
  return CHECKPOINTS.find((c) => c.id === id);
}
