import { MASTERY_THRESHOLD } from "@/lib/mastery";
import type { ConceptSlug } from "@/lib/concepts";

/**
 * The Mars world metaphor: the learner crash-lands and rebuilds a colony by mastering AI/ML.
 * Each concept is one colony structure; mastery drives how far that structure is built (0–3).
 */
export type MarsArchetype =
  | "habitat"
  | "hangar"
  | "observatory"
  | "reactor"
  | "greenhouse"
  | "solar"
  | "skyscraper"
  | "civic"
  | "hospital"
  | "school"
  | "arena"
  | "spaceport";

export type MarsPlot = {
  archetype: MarsArchetype;
  /** Structure name in-world, shown on hover. */
  name: string;
  /** Position on the colony scene, in the scene's 1200×560 viewBox coordinates. */
  x: number;
  y: number;
  /** Local scale of the structure at this plot. */
  scale: number;
};

/** Build stage 0–3 derived from a concept's overall mastery, keyed off the shared threshold. */
export function getBuildStage(overall: number): 0 | 1 | 2 | 3 {
  if (overall >= MASTERY_THRESHOLD) return 3; // fully operational
  if (overall >= 34) return 2; // structure up
  if (overall > 0) return 1; // foundation laid
  return 0; // bare plot
}

/**
 * Concept → colony structure. Ordered roughly as a settlement climbing from the crash site
 * (bottom-left) up toward the spaceport that finally gets you home (top-right).
 */
export const MARS_PLOTS: Record<ConceptSlug, MarsPlot> = {
  vectors: { archetype: "habitat", name: "Habitat domes", x: 175, y: 452, scale: 1.05 },
  matrices: { archetype: "hangar", name: "Assembly hangar", x: 330, y: 402, scale: 1 },
  "dot-product": { archetype: "observatory", name: "Research observatory", x: 470, y: 442, scale: 1 },
  derivatives: { archetype: "reactor", name: "Reactor tower", x: 300, y: 320, scale: 0.95 },
  "probability-distributions": { archetype: "greenhouse", name: "Greenhouse field", x: 500, y: 338, scale: 1 },
  "loss-functions": { archetype: "solar", name: "Solar array", x: 640, y: 398, scale: 1 },
  "gradient-descent": { archetype: "skyscraper", name: "Signal tower", x: 660, y: 300, scale: 0.95 },
  "linear-regression": { archetype: "civic", name: "Colony hall", x: 795, y: 356, scale: 1 },
  classification: { archetype: "hospital", name: "Medical bay", x: 820, y: 262, scale: 0.95 },
  overfitting: { archetype: "school", name: "Academy", x: 950, y: 316, scale: 0.95 },
  "neural-networks": { archetype: "arena", name: "Neural dome", x: 1000, y: 222, scale: 1.05 },
  backpropagation: { archetype: "spaceport", name: "Spaceport", x: 1095, y: 288, scale: 1 },
};
