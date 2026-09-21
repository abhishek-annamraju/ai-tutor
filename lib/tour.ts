"use client";

import { create } from "zustand";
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
    text: "Welcome to your colony on Nivara. I'll show you around in a few quick steps — ready?",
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
    path: "/world",
    emotion: "welcome",
    title: "The whole world",
    text: "Every track is a district here. Open one to see its topics — the core ones are live now, the rest unlock as you go.",
    anchor: '[data-tour="world"]',
  },
  {
    path: "/learn/vectors",
    emotion: "teaching",
    title: "How a lesson works",
    text: "Each topic is a short journey: get curious, predict, play with a real visualization, understand, then apply it. I'll react as you go!",
    anchor: '[data-tour="lesson"]',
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
    emotion: "celebrate",
    title: "You're all set! 🎉",
    text: "That's the tour. Earn Discovery Credits as you learn and bring Nivara to life. Go build something, Explorer!",
  },
];

type TourState = {
  active: boolean;
  step: number;
  start: () => void;
  next: () => void;
  prev: () => void;
  stop: () => void;
};

export const useTour = create<TourState>((set, get) => ({
  active: false,
  step: 0,
  start: () => set({ active: true, step: 0 }),
  next: () => {
    const { step } = get();
    if (step >= TOUR_STEPS.length - 1) set({ active: false, step: 0 });
    else set({ step: step + 1 });
  },
  prev: () => set((s) => ({ step: Math.max(0, s.step - 1) })),
  stop: () => set({ active: false, step: 0 }),
}));
