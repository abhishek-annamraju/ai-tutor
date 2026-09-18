import { getCurriculum } from "@/lib/curriculum";
import { CONCEPTS, type ConceptSlug } from "@/lib/concepts";

/** One structure plot inside a district — a single curriculum topic. */
export type DistrictTopic = {
  id: number;
  topic: string;
  subdomain: string;
  /** Set only for the 12 curated concepts that have a full interactive lesson today. */
  slug?: ConceptSlug;
};

/** A district = one curriculum track. This is how the colony scales to the full 1,760 topics. */
export type District = {
  id: string;
  name: string;
  topicCount: number;
  subdomainCount: number;
  /** The curated, playable concepts that live in this district (empty = reference-only for now). */
  curatedSlugs: ConceptSlug[];
  topics: DistrictTopic[];
};

/** Server-only: derive districts from the curriculum CSV, tagging curated concepts by csvId. */
export function getDistricts(): District[] {
  const rows = getCurriculum();
  const csvIdToSlug = new Map<number, ConceptSlug>();
  for (const c of CONCEPTS) csvIdToSlug.set(c.csvId, c.slug);

  const order: string[] = [];
  const byTrack = new Map<string, DistrictTopic[]>();
  const subByTrack = new Map<string, Set<string>>();

  for (const row of rows) {
    if (!byTrack.has(row.track)) {
      byTrack.set(row.track, []);
      subByTrack.set(row.track, new Set());
      order.push(row.track);
    }
    byTrack.get(row.track)!.push({
      id: row.id,
      topic: row.topic,
      subdomain: row.subdomain,
      slug: csvIdToSlug.get(row.id),
    });
    subByTrack.get(row.track)!.add(row.subdomain);
  }

  return order.map((track, i) => {
    const topics = byTrack.get(track)!;
    const curatedSlugs = Array.from(
      new Set(topics.map((t) => t.slug).filter((s): s is ConceptSlug => Boolean(s)))
    );
    return {
      id: `d${i}`,
      name: track,
      topicCount: topics.length,
      subdomainCount: subByTrack.get(track)!.size,
      curatedSlugs,
      topics,
    };
  });
}
