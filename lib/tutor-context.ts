import { getConcept } from "@/lib/concepts";
import { getTopicLesson } from "@/lib/topicLessons";
import { getBiotechContent } from "@/lib/biotech/lesson";
import { getAiNotes } from "@/lib/ai-notes";
import { isBiotechSlug } from "@/lib/biotech/topics";
import { findSubTopic } from "@/lib/topics";

export type TutorTopic = { title: string; /** what the learner can see on the page */ context: string; /** extra rules */ rules?: string };

/**
 * Server-only: what Niv is grounded in for any lesson page — a flagship concept, an expansion topic, or
 * a lesson written as notes. Undefined for a slug with no lesson.
 */
export function getTutorTopic(slug: string): TutorTopic | undefined {
  const concept = getConcept(slug);
  if (concept) {
    return {
      title: concept.title,
      context: `Topic: "${concept.title}"
- Hook: "${concept.context.hook}"
- Prediction shown: "${concept.predict.question}" (correct answer: "${concept.predict.options[concept.predict.correctIndex]}")
- Visualization: ${concept.visualizeIntro}
- Explanation covered: ${concept.learnLayers.map((l) => `${l.label} — ${l.body}`).join(" | ")}`,
    };
  }

  const lesson = getTopicLesson(slug);
  if (lesson) {
    return {
      title: lesson.title,
      context: [
        `Topic: "${lesson.title}" (${lesson.subdomainName})`,
        `- In one line: ${lesson.oneLiner}`,
        `- Intuition: ${lesson.intuition}`,
        lesson.formula && `- Formula: ${lesson.formula}`,
        `- Example: ${lesson.example}`,
        `- Where it shows up: ${lesson.whereUsed}`,
        lesson.visualizeIntro && `- Visualization: ${lesson.visualizeIntro}`,
      ]
        .filter(Boolean)
        .join("\n"),
    };
  }

  const found = findSubTopic(slug);
  const biotech = isBiotechSlug(slug);
  const content = biotech ? found && getBiotechContent().get(found.topic.id) : getAiNotes().get(slug)?.content;
  if (found && content) {
    return {
      title: found.topic.title,
      context: [
        `Topic: "${found.topic.title}" (${found.subdomain.track} → ${found.subdomain.name})`,
        ...[content.idea, ...content.sections].map((s) => `- ${s.label}: ${s.raw}`),
        `- Remember: ${content.remember}`,
      ].join("\n"),
      rules: biotech
        ? `MEDICAL SAFETY:
- This is a biology lesson, not a consultation. Never diagnose, interpret someone's symptoms or test results, or recommend a treatment or dose for a person. If asked, say a doctor should answer that, and offer to explain the science instead.`
        : undefined,
    };
  }

  return undefined;
}
