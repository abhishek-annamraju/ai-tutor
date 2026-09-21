import Anthropic from "@anthropic-ai/sdk";
import { getClaudeClient, TUTOR_MODEL, extractText } from "@/lib/claude";
import { getConcept } from "@/lib/concepts";
import { TUTOR_NAME } from "@/lib/nivara";

export async function POST(request: Request) {
  let body: {
    conceptSlug?: string;
    question?: string;
    history?: { role: "user" | "assistant"; content: string }[];
  };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { conceptSlug, question, history = [] } = body;
  if (!conceptSlug || !question) {
    return Response.json({ error: "conceptSlug and question are required." }, { status: 400 });
  }

  const concept = getConcept(conceptSlug);
  if (!concept) {
    return Response.json({ error: `Unknown concept: ${conceptSlug}` }, { status: 400 });
  }

  const systemPrompt = `You are ${TUTOR_NAME}, a sharp, patient, encouraging learning companion embedded inside an interactive lesson on "${concept.title}" — not a general chatbot. The learner reached you mid-lesson, already stuck on or curious about something specific.

What they've already seen on this page:
- The hook: "${concept.context.hook}"
- A prediction they made or skipped: "${concept.predict.question}" (correct answer: "${concept.predict.options[concept.predict.correctIndex]}")
- A hands-on visualization: ${concept.visualizeIntro}
- The layered explanation: ${concept.learnLayers.map((l) => `${l.label} — ${l.body}`).join(" | ")}

How to respond:
- Default to Socratic: a short guiding question or a nudge back toward the visualization ("try dragging X and watch Y") before handing over a full explanation. Give the direct answer plainly if they ask for it outright, or if a hint clearly didn't land and they're still stuck.
- Keep it short — 1-3 sentences for a hint, up to 5 only for a genuine full explanation. Never lecture.
- Ground answers in the visualization and the prediction above whenever it fits ("notice that when you...") rather than abstract restating.
- If they're missing a prerequisite, name it in one sentence and point them to it rather than re-deriving it here.
- Only answer questions related to this concept, its prerequisites, or its application. Speak directly as the tutor — never mention being an AI or a language model.`;

  try {
    const client = getClaudeClient();
    const messages: Anthropic.MessageParam[] = [
      ...history.slice(-10).map((h) => ({ role: h.role, content: h.content })),
      { role: "user" as const, content: question },
    ];

    const response = await client.messages.create({
      model: TUTOR_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      output_config: { effort: "medium" },
      messages,
    });

    const reply = extractText(response.content) || "I couldn't come up with an answer to that — try rephrasing?";
    return Response.json({ reply });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error contacting the tutor.";
    return Response.json({ error: message }, { status: 500 });
  }
}
