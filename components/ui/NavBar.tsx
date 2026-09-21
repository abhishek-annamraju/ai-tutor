"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { PlanetToggle } from "@/components/ui/PlanetToggle";
import { CreditsIndicator } from "@/components/credits/CreditsIndicator";
import { useTour } from "@/lib/tour";

const LINKS = [
  { href: "/", label: "Home", tour: "nav-home" },
  { href: "/world", label: "World", tour: "nav-world" },
  { href: "/challenge", label: "Challenges", tour: "nav-challenge" },
  { href: "/interview", label: "Interview-Prep", tour: "nav-interview" },
];

export default function NavBar() {
  const pathname = usePathname();
  const startTour = useTour((s) => s.start);

  return (
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <Link href="/" className="flex items-center gap-2 shrink-0">
          <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-2 text-xs font-bold text-[#062430]">
            LL
          </span>
          <span className="font-semibold tracking-tight">Learning Lab</span>
        </Link>

        <div className="flex min-w-0 items-center gap-2">
          <nav className="flex items-center gap-1 overflow-x-auto text-sm">
            {LINKS.map((link) => {
              const active =
                link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  data-tour={link.tour}
                  className={clsx(
                    "shrink-0 rounded-full px-3 py-1.5 transition-colors",
                    active
                      ? "bg-surface-2 text-foreground"
                      : "text-muted hover:text-foreground hover:bg-surface"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </nav>
          <button
            type="button"
            onClick={startTour}
            className="shrink-0 rounded-full border border-accent/40 px-3 py-1.5 text-sm font-medium text-accent transition-colors hover:bg-accent/10"
            aria-label="Start the guided tour with Niv"
          >
            <span aria-hidden="true">🧭</span> <span className="hidden sm:inline">Tutorial</span>
          </button>
          <CreditsIndicator />
          <PlanetToggle />
        </div>
      </div>
    </header>
  );
}
