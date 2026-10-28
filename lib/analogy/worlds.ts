/**
 * "Explain it my way" — the familiar worlds a learner can view Mathematics-for-ML concepts through.
 * Each concept is explained through the chosen world alongside the real definition. Worlds are everyday
 * and Indian-relatable (home kitchens, Indian roads, cricket) but understandable globally.
 */
export type AnalogyWorld = "kitchen" | "driving" | "cricket";

/** The toggle also has an "off" state (the default) where no analogy card shows. */
export type WorldChoice = AnalogyWorld | "off";

export type WorldDef = {
  id: AnalogyWorld;
  label: string;
  emoji: string;
  /** One-liner shown in the gentle "try it" prompt. */
  blurb: string;
};

export const WORLDS: Record<AnalogyWorld, WorldDef> = {
  kitchen: { id: "kitchen", label: "Kitchen", emoji: "🍳", blurb: "recipes, tasting, and getting the mix right" },
  driving: { id: "driving", label: "Driving", emoji: "🚗", blurb: "roads, routes, and finding your way" },
  cricket: { id: "cricket", label: "Cricket", emoji: "🏏", blurb: "batting, bowling, and reading the game" },
};

export const WORLD_IDS: AnalogyWorld[] = ["kitchen", "driving", "cricket"];

export function getWorld(id: AnalogyWorld): WorldDef {
  return WORLDS[id];
}
