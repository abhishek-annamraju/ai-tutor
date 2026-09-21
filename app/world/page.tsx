import Link from "next/link";
import { getDistricts } from "@/lib/districts";
import { NivaraWorldMap } from "@/components/world/NivaraWorldMap";
import { NivCoach } from "@/components/ui/Niv";

export const metadata = { title: "World — Nivara" };

export default function WorldPage() {
  const districts = getDistricts();
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">The survey</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">Nivara — the whole world</h1>
      <p className="mt-3 max-w-2xl text-muted">
        Every curriculum track is a district on Nivara. The core systems are yours to build now; the rest of the
        frozen world is surveyed and waiting to be brought online. Drop into any district to see its sites — each one
        becomes a full interactive lesson as the colony grows.
      </p>

      <NivCoach
        emotion="welcome"
        text="Welcome back, Explorer — pick a district and let's bring it online."
        size={104}
        className="mt-5"
      />

      <div className="mt-8" data-tour="world">
        <NivaraWorldMap districts={districts} />
      </div>

      <p className="mt-4 text-sm text-muted">
        Looking for a specific topic?{" "}
        <Link href="/library" className="text-accent hover:underline">
          Search the full library →
        </Link>
      </p>
    </div>
  );
}
