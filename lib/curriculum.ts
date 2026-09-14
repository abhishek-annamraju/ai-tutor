import fs from "node:fs";
import path from "node:path";
import Papa from "papaparse";

export type CurriculumRow = {
  id: number;
  track: string;
  subdomain: string;
  topic: string;
  details: string;
};

export type TrackGroup = {
  track: string;
  subdomains: { subdomain: string; topics: CurriculumRow[] }[];
};

let cache: CurriculumRow[] | null = null;

/** Server-only: reads and parses the CSV once per process. */
export function getCurriculum(): CurriculumRow[] {
  if (cache) return cache;

  const csvPath = path.join(process.cwd(), "data", "curriculum.csv");
  const raw = fs.readFileSync(csvPath, "utf-8");
  const parsed = Papa.parse<Record<string, string>>(raw, {
    header: true,
    skipEmptyLines: true,
  });

  cache = parsed.data
    .filter((row) => row.ID)
    .map((row) => ({
      id: Number(row.ID),
      track: (row.Track ?? "").trim(),
      subdomain: (row.Subdomain ?? "").trim(),
      topic: (row.Topic ?? "").trim(),
      details: (row.Details ?? "").trim(),
    }));

  return cache;
}

export function getCurriculumRow(id: number): CurriculumRow | undefined {
  return getCurriculum().find((row) => row.id === id);
}

export function getCurriculumGrouped(): TrackGroup[] {
  const rows = getCurriculum();
  const trackOrder: string[] = [];
  const trackMap = new Map<string, Map<string, CurriculumRow[]>>();

  for (const row of rows) {
    if (!trackMap.has(row.track)) {
      trackMap.set(row.track, new Map());
      trackOrder.push(row.track);
    }
    const subMap = trackMap.get(row.track)!;
    if (!subMap.has(row.subdomain)) subMap.set(row.subdomain, []);
    subMap.get(row.subdomain)!.push(row);
  }

  return trackOrder.map((track) => {
    const subMap = trackMap.get(track)!;
    return {
      track,
      subdomains: Array.from(subMap.entries()).map(([subdomain, topics]) => ({
        subdomain,
        topics,
      })),
    };
  });
}

export function getCurriculumStats() {
  const rows = getCurriculum();
  const tracks = new Set(rows.map((r) => r.track));
  const subdomains = new Set(rows.map((r) => `${r.track}::${r.subdomain}`));
  return { totalTopics: rows.length, totalTracks: tracks.size, totalSubdomains: subdomains.size };
}
