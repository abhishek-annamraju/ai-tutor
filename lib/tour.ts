"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NivEmotion } from "@/components/ui/Niv";
import { BIOTECH_TRACKS } from "@/lib/biotech/topics";
import { useProgramStore } from "@/lib/program-store";
import type { ProgramId } from "@/lib/programs";

/**
 * A Niv-guided product tour. Steps span pages: each names the route it lives on (the guide navigates
 * there), an optional anchor selector to spotlight, and what Niv says. The store is an in-memory
 * singleton mounted in the root layout, so it survives client-side navigation between steps.
 */
export type TourStep = {
  path: string;
  emotion: NivEmotion;
  title: string;
  text: string;
  /** CSS selector for the element to spotlight on that page (best-effort; skipped if absent). */
  anchor?: string;
};

const SWITCH_STEP: TourStep = {
  path: "/",
  emotion: "curious",
  title: "Learn something else?",
  text: "This shows what you're learning. Tap it to switch between AI & ML and Biotech anytime. Your progress in both is kept.",
  anchor: '[data-tour="program"]',
};

const AI_ML_STEPS: TourStep[] = [
  {
    path: "/",
    emotion: "greeting",
    title: "Hi, I'm Niv! 👋",
    text: "Welcome to your colony on {world}. I'll show you around in a few quick steps — ready?",
    anchor: '[data-tour="hero"]',
  },
  {
    path: "/",
    emotion: "investigate",
    title: "Start building",
    text: "This is your next concept. Everything you master here powers the colony back to life. This is where you begin.",
    anchor: '[data-tour="start-building"]',
  },
  {
    path: "/",
    emotion: "idea",
    title: "Your progress",
    text: "These rings track colony integrity, learning mastery, and how interview-ready you are — they fill as you learn.",
    anchor: '[data-tour="stats"]',
  },
  {
    path: "/",
    emotion: "teaching",
    title: "Your colony",
    text: "This is your colony for the current track — one building per subdomain. Use this dropdown to switch your area (track) anytime.",
    anchor: '[data-tour="colony-area"]',
  },
  {
    path: "/learn/vectors",
    emotion: "teaching",
    title: "How a lesson works",
    text: "Each topic is a short journey: get curious, predict, play with a real visualization, understand, then apply it. I'll react as you go!",
    anchor: '[data-tour="lesson"]',
  },
  {
    path: "/learn/vectors",
    emotion: "investigate",
    title: "Then: Use it",
    text: "After you learn it, you put it to work here — three quick real-world scenarios, then a graded mission using the same tool you just played with.",
    anchor: "#use",
  },
  {
    path: "/challenge",
    emotion: "determined",
    title: "Challenges",
    text: "Diagnose real model failures to pressure-test what you know. Great once a concept clicks.",
    anchor: '[data-tour="nav-challenge"]',
  },
  {
    path: "/interview",
    emotion: "curious",
    title: "Interview-Prep",
    text: "Practice interview questions for every concept and get graded instantly. Perfect before the real thing.",
    anchor: '[data-tour="nav-interview"]',
  },
  {
    path: "/",
    emotion: "love",
    title: "Discovery Credits ◈",
    text: "Every lesson here is free. You earn Discovery Credits (up here) as you learn: topics, challenges and checkpoints all add up, so you can see how far you've come.",
    anchor: '[data-tour="credits"]',
  },
  SWITCH_STEP,
  {
    path: "/",
    emotion: "celebrate",
    title: "You're all set! 🎉",
    text: "That's the tour. Learn, earn credits, and bring {world} to life. Go build something, Explorer!",
  },
];

/** The same tour for biotech, using its own pages. */
const BIOTECH_STEPS: TourStep[] = [
  AI_ML_STEPS[0],
  AI_ML_STEPS[1],
  {
    path: "/",
    emotion: "idea",
    title: "Your progress",
    text: "How far you've come in the whole program and in the track you're on. These fill as you learn.",
    anchor: '[data-tour="stats"]',
  },
  AI_ML_STEPS[3],
  {
    path: `/learn/${BIOTECH_TRACKS[0].topics[0].slug}`,
    emotion: "teaching",
    title: "How a lesson works",
    text: "Take a guess first, then uncover the topic one step at a time. Some lessons have a lab to play with. Two quick questions at the end help it stick.",
    anchor: '[data-tour="lesson"]',
  },
  {
    path: "/biotech",
    emotion: "explore",
    title: "All the tracks",
    text: "Every biotech track lives here, from genes to running a biotech company. Search for any topic, or go in order.",
    anchor: '[data-tour="nav-biotech"]',
  },
  ...AI_ML_STEPS.slice(-3), // credits, switching, finish
];

export const TOUR_STEPS: Record<ProgramId, TourStep[]> = { "ai-ml": AI_ML_STEPS, biotech: BIOTECH_STEPS };

type TourState = {
  active: boolean;
  step: number;
  /** Whether the learner has ever started or dismissed the tour (persisted; drives the first-run highlight). */
  seen: boolean;
  start: () => void;
  next: () => void;
  prev: () => void;
  stop: () => void;
  dismissHint: () => void;
};

// Only `seen` is persisted; active/step are ephemeral so the tour never resumes mid-way on reload.
export const useTour = create<TourState>()(
  persist(
    (set, get) => ({
      active: false,
      step: 0,
      seen: false,
      start: () => set({ active: true, step: 0, seen: true }),
      next: () => {
        const { step } = get();
        if (step >= TOUR_STEPS[useProgramStore.getState().program ?? "ai-ml"].length - 1) set({ active: false, step: 0 });
        else set({ step: step + 1 });
      },
      prev: () => set((s) => ({ step: Math.max(0, s.step - 1) })),
      stop: () => set({ active: false, step: 0 }),
      dismissHint: () => set({ seen: true }),
    }),
    { name: "niv-tour", partialize: (s) => ({ seen: s.seen }) }
  )
);
