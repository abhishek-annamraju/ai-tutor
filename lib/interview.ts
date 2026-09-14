import type { ConceptSlug } from "@/lib/concepts";

export type InterviewQuestion = {
  id: string;
  relatedConcept: ConceptSlug;
  level: "concept" | "applied" | "debugging" | "system";
  prompt: string;
  rubric: string;
};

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
