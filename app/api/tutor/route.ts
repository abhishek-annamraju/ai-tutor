import Anthropic from "@anthropic-ai/sdk";
import { getClaudeClient, TUTOR_MODEL, extractText } from "@/lib/claude";
import { getConcept } from "@/lib/concepts";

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

  const systemPrompt = `You are a patient, sharp ML/DL tutor embedded inside an interactive lesson on "${concept.title}".

The learner has already seen this framing:
"${concept.context.hook}"

...and this layered explanation:
${concept.learnLayers.map((l) => `- ${l.label}: ${l.body}`).join("\n")}

Rules:
- Answer only questions related to this concept, its prerequisites, or how it's applied.
- Keep answers short (2-5 sentences), concrete, and build on analogies before formulas.
- If the learner seems to be missing a prerequisite concept, name it explicitly and offer a one-sentence refresher.
- Speak directly as the tutor. Never mention being an AI or a language model.`;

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
