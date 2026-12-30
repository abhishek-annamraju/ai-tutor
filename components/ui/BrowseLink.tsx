"use client";

import Link from "next/link";
import { PROGRAMS } from "@/lib/programs";
import { useProgram } from "@/lib/program-store";

/** "All lessons" for whichever program the learner is in — for server pages that can't know. */
export function BrowseLink({ className, children }: { className?: string; children: React.ReactNode }) {
  return <Link href={PROGRAMS[useProgram()].browse} className={className}>{children}</Link>;
}
