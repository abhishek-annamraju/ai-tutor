import { describe, expect, it } from "vitest";
import { PROGRAM_IDS, activeTrack, lastVisitedIn, lessonsInProgram, nextInProgram, programForPath, programOf, programOfSlug, tracksInProgram } from "./programs";
import { STRUCTURE_TRACKS } from "./topics";
import { TOUR_STEPS } from "./tour";
import type { ConceptMastery } from "./mastery";

const seen = (lastVisited: number, level = 0): ConceptMastery => ({
  understanding: level, visualIntuition: level, application: level, checkpoint: 0, interview: 0, overall: 0, lastVisited,
});
const BIO = "bio-154-pharmacokinetics-pk";

describe("programs", () => {
  it("splits every track and lesson between the two programs, with no overlap", () => {
    expect(tracksInProgram("ai-ml")).toHaveLength(13);
    expect(tracksInProgram("biotech")).toHaveLength(19);
    expect(STRUCTURE_TRACKS.size).toBe(32);
    expect(lessonsInProgram("biotech")).toHaveLength(1900);
    for (const id of PROGRAM_IDS) expect(lessonsInProgram(id).filter((s) => programOfSlug(s) !== id)).toEqual([]);
  });

  it("knows which program a page belongs to", () => {
    expect(programForPath("/")).toBeUndefined();
    expect(programForPath("/login")).toBeUndefined();
    expect(programForPath("/biotech/drug-discovery")).toBe("biotech");
    expect(programForPath(`/learn/${BIO}`)).toBe("biotech");
    for (const p of ["/learn", "/learn/vectors", "/challenge/x", "/interview", "/checkpoint/x", "/library"]) expect(programForPath(p)).toBe("ai-ml");
  });

  it("resumes each program where it was left, whichever was opened last", () => {
    const concepts = { perceptron: seen(10), vectors: seen(5, 100), [BIO]: seen(20, 100) };
    expect(lastVisitedIn("ai-ml", concepts)).toBe("perceptron");
    expect(lastVisitedIn("biotech", concepts)).toBe(BIO);
    expect(activeTrack("ai-ml", concepts)).toBe("Deep Learning Foundations");
    expect(nextInProgram("ai-ml", concepts)?.topic.slug).toBe("perceptron");
    expect(nextInProgram("biotech", concepts)?.topic.title).toBe("Pharmacodynamics (PD)");
  });

  it("starts at the first track, and only ever suggests its own lessons", () => {
    for (const id of PROGRAM_IDS) {
      expect(activeTrack(id, {})).toBe(tracksInProgram(id)[0]);
      expect(programOf(nextInProgram(id, {})!.track)).toBe(id);
    }
  });

  it("keeps each tour inside its own program", () => {
    for (const id of PROGRAM_IDS) {
      for (const step of TOUR_STEPS[id]) expect([undefined, id], step.title).toContain(programForPath(step.path));
    }
  });
});
