"use client";

import { useSearchParams } from "next/navigation";
import { NivaraColony } from "@/components/home/NivaraColony";

/**
 * Reads the `?built=<slug>` param (set by "Mark as understood") and passes it to the colony so Niv can
 * celebrate the structure that just rose. Must be rendered inside a <Suspense> boundary (useSearchParams).
 */
export function ColonyPanel() {
  const built = useSearchParams().get("built") ?? undefined;
  return <NivaraColony justBuilt={built} />;
}
