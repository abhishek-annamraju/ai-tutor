import type { NivEmotion } from "@/components/ui/Niv";

/**
 * Short, first-person things Niv says, keyed by expression. Call sites usually pass an explicit,
 * context-aware line; when they don't, `nivLine()` picks a stable variant for the emotion so the
 * companion still "talks" with something on-brand.
 */
export const NIV_LINES: Record<NivEmotion, string[]> = {
  greeting: ["Hey Explorer! Ready for today's mission?", "Hi again — let's discover something."],
  welcome: ["Welcome back, Explorer — where shall we build today?", "Good to see you. Pick a district and let's begin."],
  curious: ["Ooh — what do you think happens?", "Curious one, this. Take a guess with me."],
  thinking: ["Take your best guess — no wrong tries here.", "Think it through first, then we'll check."],
  idea: ["That's the idea — see how it clicks?", "There it is! Now it makes sense, right?"],
  explore: ["Let's go exploring.", "So much to uncover here."],
  correct: ["Nailed it! 🎯", "Exactly right — you've got this.", "Yes! That's the one."],
  cheer: ["You cleared it! On to the next.", "Brilliant run — keep that momentum!"],
  reading: ["Let's read the signal together.", "Here's what the data is telling us."],
  surprised: ["Whoa — didn't see that coming!", "Surprising, isn't it?"],
  sad: ["Tricky one — let's take another look.", "It's okay, we'll get there together."],
  happy: ["I'm right here if you get stuck.", "Ask me anything about this."],
  teaching: ["Here's the math, plain and simple.", "Let me walk you through the why."],
  investigate: ["Go on, poke at it — watch what changes.", "Experiment! Every number is really computed."],
  onward: ["Onward to the next one!", "Let's keep the streak going."],
  sleeping: ["Resting up… wake me when you're ready.", "Zzz… ready when you are."],
  determined: ["Good run — review and come back stronger.", "Nearly there. One more pass and you've got it."],
  encourage: ["Not quite — that's how we learn. Try once more!", "Close! Look again — you're nearly there."],
  love: ["So proud of your progress. ❤️", "You're really getting the hang of this."],
  celebrate: ["Incredible work! 🎉", "Huge milestone — celebrate it!"],
};

/** Pick a stable line for an emotion (seed keeps it steady across re-renders of the same moment). */
export function nivLine(emotion: NivEmotion, seed = 0): string {
  const lines = NIV_LINES[emotion];
  return lines[Math.abs(seed) % lines.length];
}
