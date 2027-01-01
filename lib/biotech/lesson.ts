import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";
import { LAB_BY_TOPIC } from "@/lib/biotech/labs";
import { isBiotechSlug } from "@/lib/biotech/topics";
import { buildNotesLesson, type NotesLesson } from "@/lib/notes/lesson";
import { parseDetails, type ParsedDetails } from "@/lib/notes/parse";

let cache: Map<number, ParsedDetails> | null = null;

/** Server-only: the parsed text of every row in data/biotech-curriculum.csv, by id. Read once per process. */
export function getBiotechContent(): Map<number, ParsedDetails> {
  if (cache) return cache;
  const raw = fs.readFileSync(path.join(process.cwd(), "data", "biotech-curriculum.csv"), "utf-8").replace(/^\uFEFF/, "");
  const { data } = Papa.parse<Record<string, string>>(raw, { header: true, skipEmptyLines: true });
  cache = new Map(data.map((row) => [Number(row.ID), parseDetails(row.Details)]));
  return cache;
}

/** Server-only: build the lesson for a slug, or undefined if it isn't a biotech topic. */
export function getBiotechLesson(slug: string): NotesLesson | undefined {
  if (!isBiotechSlug(slug)) return undefined;
  const lab = LAB_BY_TOPIC[Number(slug.split("-")[1])];
  return buildNotesLesson(slug, (t) => getBiotechContent().get(t.id), lab && { type: "lab", kind: lab });
}
