import { getClaudeClient, TUTOR_MODEL, extractText } from "@/lib/claude";

export type EvaluationResult = {
  scores: {
    conceptualUnderstanding: number;
    technicalAccuracy: number;
    reasoning: number;
    communication: number;
  };
  missedPoints: string[];
  feedback: string;
};

function fallbackResult(raw: string): EvaluationResult {
  return {
    scores: { conceptualUnderstanding: 5, technicalAccuracy: 5, reasoning: 5, communication: 5 },
    missedPoints: [],
    feedback: raw || "The tutor couldn't grade this answer — try again in a moment.",
  };
}

export async function POST(request: Request) {
  let body: { question?: string; answer?: string; rubric?: string; conceptTitle?: string };

  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const { question, answer, rubric, conceptTitle } = body;
  if (!question || !answer) {
    return Response.json({ error: "question and answer are required." }, { status: 400 });
  }

  const systemPrompt = `You are grading a learner's answer inside an ML/DL interview-practice tool${
    conceptTitle ? ` on the topic "${conceptTitle}"` : ""
  }.

${rubric ? `Grading rubric / what a strong answer covers:\n${rubric}\n` : ""}
Score the learner's answer on four 0-10 dimensions: conceptualUnderstanding, technicalAccuracy, reasoning, communication.
List any important points they missed as short strings.
Write 2-3 sentences of direct, specific feedback (not generic encouragement).

Respond with ONLY a single JSON object, no markdown fences, no other text, matching exactly:
{"scores": {"conceptualUnderstanding": number, "technicalAccuracy": number, "reasoning": number, "communication": number}, "missedPoints": string[], "feedback": string}`;

  try {
    const client = getClaudeClient();
    const response = await client.messages.create({
      model: TUTOR_MODEL,
      max_tokens: 1024,
      system: systemPrompt,
      output_config: { effort: "high" },
      messages: [
        { role: "user", content: `Question: ${question}\n\nLearner's answer: ${answer}` },
      ],
    });

    const raw = extractText(response.content);
    try {
      const jsonMatch = raw.match(/\{[\s\S]*\}/);
      const parsed = JSON.parse(jsonMatch ? jsonMatch[0] : raw) as EvaluationResult;
      return Response.json(parsed);
    } catch {
      return Response.json(fallbackResult(raw));
    }
  } catch (err) {
    const message = err instanceof Error ? err.message : "Unknown error contacting the evaluator.";
    return Response.json({ error: message }, { status: 500 });
  }
}
