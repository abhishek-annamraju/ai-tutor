/**
 * Turns one curriculum "Details" cell into lesson beats. Every cell follows the same shape — labelled
 * paragraphs opening with "Idea:" and closing with "Remember:" — and some also carry raw study notes
 * above a "--- Simple version ---" divider. Pure, and lossless: nothing written in the CSV is dropped
 * (asserted for all rows in biotech.test.ts).
 */
export type Block = { kind: "text"; text: string } | { kind: "list"; ordered: boolean; items: string[] };
export type Section = { label: string; blocks: Block[]; /** the section's text exactly as written */ raw: string };
export type ParsedDetails = {
  idea: Section;
  /** everything between Idea and Remember, in the order written */
  sections: Section[];
  /** the "Think of it like" picture, when the topic has one (also present in `sections`) */
  analogy?: string;
  remember: string;
  notes?: string;
};

const DIVIDER = "--- Simple version ---";
export const ANALOGY_LABEL = "Think of it like";
// A label starts in column 0, is short, and its colon is followed by a space or the end of the line.
const LABEL = /^([A-Z0-9][^:\n]{0,70}):(?=\s|$)/;
const BULLET = /^\s*-\s+/;
const NUMBER = /^\s*\d+[.)]\s+/;

export function toBlocks(raw: string): Block[] {
  const blocks: Block[] = [];
  for (const line of raw.split("\n")) {
    if (!line.trim()) continue;
    const ordered = NUMBER.test(line);
    if (ordered || BULLET.test(line)) {
      const item = line.replace(ordered ? NUMBER : BULLET, "").trim();
      const last = blocks.at(-1);
      if (last?.kind === "list" && last.ordered === ordered) last.items.push(item);
      else blocks.push({ kind: "list", ordered, items: [item] });
    } else {
      blocks.push({ kind: "text", text: line.trim() });
    }
  }
  return blocks;
}

export function parseDetails(details: string): ParsedDetails {
  const text = details.replace(/\r\n/g, "\n").replace(/\u00a0/g, " ");
  const at = text.indexOf(DIVIDER);
  const notes = at >= 0 ? text.slice(0, at).trim() : "";
  const lesson = (at >= 0 ? text.slice(at + DIVIDER.length) : text).trim();

  const all: { label: string; lines: string[] }[] = [];
  for (const line of lesson.split("\n")) {
    const m = LABEL.exec(line);
    if (m) all.push({ label: m[1], lines: [line.slice(m[0].length).trim()] });
    else if (all.length) all.at(-1)!.lines.push(line);
    else throw new Error(`Lesson text before the first label: "${line}"`);
  }

  const sections: Section[] = all.map(({ label, lines }) => {
    const raw = lines.join("\n").trim();
    return { label, raw, blocks: toBlocks(raw) };
  });
  const idea = sections.shift();
  const remember = sections.pop();
  if (idea?.label !== "Idea" || remember?.label !== "Remember") {
    throw new Error("A lesson must open with 'Idea:' and close with 'Remember:'");
  }

  return {
    idea,
    sections,
    analogy: sections.find((s) => s.label === ANALOGY_LABEL)?.raw,
    remember: remember.raw,
    notes: notes || undefined,
  };
}
