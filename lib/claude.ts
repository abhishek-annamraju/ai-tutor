import Anthropic from "@anthropic-ai/sdk";

let client: Anthropic | null = null;

/** Lazily constructed so a missing API key only errors when a route actually needs it. */
export function getClaudeClient(): Anthropic {
  if (!client) {
    const apiKey = process.env.ANTHROPIC_API_KEY;
    if (!apiKey) throw new Error("ANTHROPIC_API_KEY is not configured on the server.");
    client = new Anthropic({ apiKey });
  }
  return client;
}

// Sonnet 5: strong reasoning at ~2.5x lower cost than Opus — the right fit for short, grounded
// tutor replies and answer grading. Shared by the tutor chat and the evaluate route.
export const TUTOR_MODEL = "claude-sonnet-5";

export function extractText(content: Anthropic.ContentBlock[]): string {
  return content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n")
    .trim();
}
