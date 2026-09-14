import type { ConceptSlug } from "@/lib/concepts";

export type ChallengeOption = {
  id: string;
  label: string;
  correct: boolean;
  explanation: string;
};

export type Challenge = {
  id: string;
  title: string;
  relatedConcept: ConceptSlug;
  scenario: string;
  task: string;
  options: ChallengeOption[];
};

export const CHALLENGES: Challenge[] = [
  {
    id: "exploding-loss",
    title: "The loss is exploding",
    relatedConcept: "gradient-descent",
    scenario:
      "A teammate's training run shows loss climbing every single step instead of falling — after only a few iterations it's already in the thousands, then NaN.",
    task: "Use the gradient descent visualization below to reproduce this failure, then diagnose the cause.",
    options: [
      {
        id: "lr-high",
        label: "The learning rate is too high",
        correct: true,
        explanation:
          "Correct. Push the learning rate above ~1.0 in the visualization and watch the ball overshoot further each step — that runaway is exactly what 'loss → NaN' looks like in a real training log.",
      },
      {
        id: "not-enough-data",
        label: "There isn't enough training data",
        correct: false,
        explanation:
          "Not enough data usually shows up as poor generalization (a train/validation gap), not loss diverging within a handful of steps.",
      },
      {
        id: "wrong-loss-fn",
        label: "The wrong loss function was chosen",
        correct: false,
        explanation:
          "A mismatched loss function can hurt final quality, but it doesn't typically cause the loss value itself to blow up to NaN this fast.",
      },
      {
        id: "too-few-epochs",
        label: "The model hasn't trained for enough epochs yet",
        correct: false,
        explanation:
          "More epochs won't help — if anything, more steps at a diverging learning rate makes the explosion worse, not better.",
      },
    ],
  },
];

export function getChallenge(id: string): Challenge | undefined {
  return CHALLENGES.find((c) => c.id === id);
}
