import type { Metadata } from "next";
import { ProgramHome } from "@/components/program/ProgramHome";

export const metadata: Metadata = {
  title: "AI & Machine Learning — Learning Lab",
  description: "Every AI and machine learning lesson, from vectors to agents.",
};

export default function TracksPage() {
  return <ProgramHome program="ai-ml" />;
}
