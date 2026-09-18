import { MASTERY_THRESHOLD } from "@/lib/mastery";
import type { ConceptSlug } from "@/lib/concepts";

/** The world's fiction: an icy planet the learner awakens by mastering AI/ML, guided by the colony AI. */
export const WORLD_NAME = "Nivara";
export const TUTOR_NAME = "Veda";

export type NivaraArchetype =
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

export type NivaraPlot = {
  archetype: NivaraArchetype;
  /** Structure name shown on hover. */
  name: string;
  /** Position on the colony scene, in the scene's 1200×560 viewBox coordinates. */
  x: number;
  y: number;
  scale: number;
};

/** Build stage 0–3 derived from a concept's overall mastery, keyed off the shared threshold. */
export function getBuildStage(overall: number): 0 | 1 | 2 | 3 {
  if (overall >= MASTERY_THRESHOLD) return 3; // fully operational
  if (overall >= 34) return 2; // structure up
  if (overall > 0) return 1; // foundation laid
  return 0; // bare ice
}

/** Concept → colony structure, a settlement climbing from the crash site toward the spaceport home. */
export const NIVARA_PLOTS: Record<ConceptSlug, NivaraPlot> = {
  vectors: { archetype: "habitat", name: "Habitat domes", x: 175, y: 452, scale: 1.05 },
  matrices: { archetype: "hangar", name: "Assembly bay", x: 330, y: 402, scale: 1 },
  "dot-product": { archetype: "observatory", name: "Observatory", x: 470, y: 442, scale: 1 },
  derivatives: { archetype: "reactor", name: "Fusion reactor", x: 300, y: 320, scale: 0.95 },
  "probability-distributions": { archetype: "greenhouse", name: "Cryo-greenhouse", x: 500, y: 338, scale: 1 },
  "loss-functions": { archetype: "solar", name: "Solar array", x: 640, y: 398, scale: 1 },
  "gradient-descent": { archetype: "skyscraper", name: "Signal spire", x: 660, y: 300, scale: 0.95 },
  "linear-regression": { archetype: "civic", name: "Colony hall", x: 795, y: 356, scale: 1 },
  classification: { archetype: "hospital", name: "Med bay", x: 820, y: 262, scale: 0.95 },
  overfitting: { archetype: "school", name: "Academy", x: 950, y: 316, scale: 0.95 },
  "neural-networks": { archetype: "arena", name: "Neural dome", x: 1000, y: 222, scale: 1.05 },
  backpropagation: { archetype: "spaceport", name: "Ascent spaceport", x: 1095, y: 288, scale: 1 },
};
