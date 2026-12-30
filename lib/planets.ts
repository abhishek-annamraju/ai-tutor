import type { ProgramId } from "@/lib/programs";

/**
 * The learner picks a world to land on. Each planet is a full theme: its palette lives in
 * globals.css under `:root[data-planet="<id>"]`, and its fiction + backdrop assets live here.
 * The AI tutor (Niv) is shared across worlds.
 */
export type PlanetId = "nivara" | "aeris";

export type PlanetDef = {
  id: PlanetId;
  name: string;
  /** "an icy world" / "a rust-red desert world" — used after the planet name. */
  kind: string;
  emoji: string;
  tutor: string;
  /** One-line mood for the chooser card. */
  tagline: string;
  /** Hero paragraph under "You've crash-landed on <name>.", per program. */
  blurb: Record<ProgramId, string>;
  /** Fallback gradient painted behind every backdrop (and shown if a photo is missing). */
  gradient: string;
  hero: { image?: string };
  colony: { image?: string };
  /** worldImage may carry a baked-in title (Nivara's does), so the DOM heading is hidden then. */
  world: { image?: string; bakedHeading: boolean };
  /** Accent hex for chooser/nav chrome that can't read a CSS var (e.g. inline glows). */
  accent: string;
};

export const PLANETS: Record<PlanetId, PlanetDef> = {
  nivara: {
    id: "nivara",
    name: "Nivara",
    kind: "an icy world",
    emoji: "❄️",
    tutor: "Niv",
    tagline: "Frozen, silent, and waiting to be woken.",
    blurb: {
      "ai-ml":
        "A frozen, lifeless world — and the only way home is a working colony, every system of it running on AI & Machine Learning. Master 12 concepts, raise 12 structures, and bring Nivara to life.",
      biotech:
        "A frozen, lifeless world, and the only way home is a working colony, kept alive by what you learn about cells, genes and medicines. Every lesson raises one more part of it.",
    },
    gradient: "linear-gradient(150deg, #071522 0%, #0e3348 46%, #285b70 78%, #3d91a8 100%)",
    hero: { image: "/nivara/hero.webp" },
    colony: { image: "/nivara/colony.webp" },
    world: { image: "/nivara/world.webp", bakedHeading: true },
    accent: "#5de0e6",
  },
  aeris: {
    id: "aeris",
    name: "Aeris",
    kind: "a rust-red desert world",
    emoji: "🔴",
    tutor: "Niv",
    tagline: "Dust-red, sun-scorched, and yours to reclaim.",
    blurb: {
      "ai-ml":
        "A rust-red desert world under a pale sun — and the only way home is a working colony, every system of it running on AI & Machine Learning. Master 12 concepts, raise 12 structures, and bring Aeris to life.",
      biotech:
        "A rust-red desert world under a pale sun, and the only way home is a working colony, kept alive by what you learn about cells, genes and medicines. Every lesson raises one more part of it.",
    },
    gradient: "linear-gradient(150deg, #0d0706 0%, #2a130c 44%, #7a2e1e 76%, #c5522d 100%)",
    hero: { image: "/aeris/hero.webp" },
    colony: { image: "/aeris/colony.webp" },
    world: { image: "/aeris/world.webp", bakedHeading: false },
    accent: "#ff8a45",
  },
};

export const PLANET_IDS: PlanetId[] = ["nivara", "aeris"];

export function getPlanet(id: PlanetId): PlanetDef {
  return PLANETS[id];
}
