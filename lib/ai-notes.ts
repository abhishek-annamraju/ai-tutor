import fs from "node:fs";
import path from "node:path";
import { buildNotesLesson, type NotesLesson } from "@/lib/notes/lesson";
import { parseDetails, type ParsedDetails } from "@/lib/notes/parse";
import type { TopicVizKind } from "@/components/visualizations/TopicViz";

type AiNote = { content: ParsedDetails; viz?: { kind: TopicVizKind; focus: string } };

let cache: Map<string, AiNote> | null = null;

/**
 * Server-only: the AI & ML lessons written as notes, by slug. They live in data/ai-lessons/*.md, one file
 * per track, each lesson under a "## slug" heading, optionally followed by "| viz/focus" to attach one of
 * the interactive visualizations. See docs/AI_LESSONS.md.
 */
export function getAiNotes(): Map<string, AiNote> {
  if (cache) return cache;
  const dir = path.join(process.cwd(), "data", "ai-lessons");
  const notes = new Map<string, AiNote>();
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith(".md")).sort()) {
    for (const part of fs.readFileSync(path.join(dir, file), "utf-8").split(/^## /m).slice(1)) {
      const [heading, ...body] = part.split("\n");
      const [slug, viz] = heading.split("|").map((s) => s.trim());
      if (notes.has(slug)) throw new Error(`${file}: "${slug}" is written twice`);
      const [kind, focus] = viz?.split("/") ?? [];
      try {
        notes.set(slug, { content: parseDetails(body.join("\n")), viz: viz ? { kind: kind as TopicVizKind, focus: focus ?? "" } : undefined });
      } catch (e) {
        throw new Error(`${file}, ${slug}: ${(e as Error).message}`);
      }
    }
  }
  cache = notes;
  return notes;
}

/** Server-only: build the lesson for a slug, or undefined if it isn't written as notes. */
export function getAiNotesLesson(slug: string): NotesLesson | undefined {
  const note = getAiNotes().get(slug);
  return note && buildNotesLesson(slug, (t) => getAiNotes().get(t.slug)?.content, note.viz && { type: "viz", ...note.viz });
}
