"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type { NivEmotion } from "@/components/ui/Niv";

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

export const TOUR_STEPS: TourStep[] = [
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
    path: "/pricing",
    emotion: "love",
    title: "Discovery Credits ◈",
    text: "You earn Discovery Credits (up here) just by learning — challenges, sub-domains, and checkpoints all pay out.",
    anchor: '[data-tour="credits"]',
  },
  {
    path: "/pricing",
    emotion: "idea",
    title: "Unlock more",
    text: "Redeem your credits for up to 50% off, or unlock more tracks here. Credits never make it free — but they help a lot.",
    anchor: '[data-tour="pricing"]',
  },
  {
    path: "/",
    emotion: "celebrate",
    title: "You're all set! 🎉",
    text: "That's the tour. Learn, earn credits, and bring {world} to life. Go build something, Explorer!",
  },
];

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
        if (step >= TOUR_STEPS.length - 1) set({ active: false, step: 0 });
        else set({ step: step + 1 });
      },
      prev: () => set((s) => ({ step: Math.max(0, s.step - 1) })),
      stop: () => set({ active: false, step: 0 }),
      dismissHint: () => set({ seen: true }),
    }),
    { name: "niv-tour", partialize: (s) => ({ seen: s.seen }) }
  )
);
