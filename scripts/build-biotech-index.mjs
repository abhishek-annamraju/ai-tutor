// Regenerates data/biotech-index.json from data/biotech-curriculum.csv.
// Run after editing the CSV:  node scripts/build-biotech-index.mjs
//
// The index (track → subdomain → [id, title]) is the only part of the biotech curriculum that ships to
// the browser; the lesson text stays on the server. lib/biotech/biotech.test.ts fails if they drift apart.
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Papa from "papaparse";

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), "..");
const raw = fs.readFileSync(path.join(root, "data", "biotech-curriculum.csv"), "utf-8").replace(/^\uFEFF/, "");
const { data } = Papa.parse(raw, { header: true, skipEmptyLines: true });

const tracks = [];
for (const row of data) {
  const [t, s] = [row.Track.trim(), row.Subdomain.trim()];
  let track = tracks.find((x) => x.track === t);
  if (!track) tracks.push((track = { track: t, subdomains: [] }));
  let sub = track.subdomains.find((x) => x.name === s);
  if (!sub) track.subdomains.push((sub = { name: s, topics: [] }));
  sub.topics.push([Number(row.ID), row.Topic.trim()]);
}

fs.writeFileSync(path.join(root, "data", "biotech-index.json"), JSON.stringify(tracks) + "\n");
console.log(`${data.length} topics, ${tracks.length} tracks, ${tracks.reduce((n, t) => n + t.subdomains.length, 0)} subdomains`);
