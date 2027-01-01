"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { PlanetToggle } from "@/components/ui/PlanetToggle";
import { CreditsIndicator } from "@/components/credits/CreditsIndicator";
import { AuthMenu } from "@/components/auth/AuthMenu";
import { ProgramSwitch } from "@/components/ui/ProgramSwitch";
import { useTour } from "@/lib/tour";
import { useProgram } from "@/lib/program-store";
import type { ProgramId } from "@/lib/programs";
import { useHasMounted } from "@/lib/useHasMounted";

// Each program only links to its own pages.
const LINKS: Record<ProgramId, { href: string; label: string; /** for phones */ short?: string; tour: string }[]> = {
  "ai-ml": [
    { href: "/", label: "Home", tour: "nav-home" },
    { href: "/tracks", label: "All tracks", short: "Tracks", tour: "nav-tracks" },
    { href: "/challenge", label: "Challenges", tour: "nav-challenge" },
    { href: "/interview", label: "Interview-Prep", short: "Interview", tour: "nav-interview" },
  ],
  biotech: [
    { href: "/", label: "Home", tour: "nav-home" },
    { href: "/biotech", label: "All tracks", tour: "nav-biotech" },
  ],
};

export default function NavBar() {
  const pathname = usePathname();
  const startTour = useTour((s) => s.start);
  const dismissHint = useTour((s) => s.dismissHint);
  const seen = useTour((s) => s.seen);
  const mounted = useHasMounted();
  const highlight = mounted && !seen; // first-run: draw attention to the tour

  const program = useProgram();
  const links = LINKS[program].map((link) => {
    const active =
      link.href === "/" ? pathname === "/" : pathname.startsWith(link.href);
    return (
      <Link
        key={link.href}
        href={link.href}
        data-tour={link.tour}
        className={clsx(
          "shrink-0 rounded-full px-2 py-1.5 transition-colors sm:px-3",
          active
            ? "bg-surface-2 text-foreground"
            : "text-muted hover:text-foreground hover:bg-surface"
        )}
      >
        {link.short ? <><span className="sm:hidden">{link.short}</span><span className="max-sm:hidden">{link.label}</span></> : link.label}
      </Link>
    );
  });

  return (
    <>
    <header className="sticky top-0 z-50 border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex shrink-0 items-center gap-4">
          <Link href="/" className="flex shrink-0 items-center gap-2 max-sm:hidden">
            <span className="grid size-7 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-2 text-xs font-bold text-[#062430]">
              LL
            </span>
            <span className="font-semibold tracking-tight">Learning Lab</span>
          </Link>
          <ProgramSwitch className="flex" />
        </div>

        <div className="flex min-w-0 items-center gap-2">
          <nav aria-label="Main" className="hidden items-center gap-1 text-sm lg:flex">{links}</nav>
          <div className="relative shrink-0">
            <button
              type="button"
              onClick={startTour}
              className={clsx(
                "relative rounded-full border px-3 py-1.5 text-sm font-medium transition-colors",
                highlight
                  ? "border-accent bg-accent/15 text-accent nav-tour-pulse"
                  : "border-accent/40 text-accent hover:bg-accent/10"
              )}
              aria-label="Start the guided tour with Niv"
            >
              <span aria-hidden="true">🧭</span> <span className="hidden sm:inline">Tutorial</span>
            </button>
            {highlight && (
              <div className="absolute right-0 top-full z-50 mt-2 w-56 rounded-xl border border-accent/40 bg-surface p-3 text-left shadow-[0_16px_40px_-12px_rgba(3,8,14,0.8)]">
                <span className="absolute -top-1.5 right-6 size-3 rotate-45 border-l border-t border-accent/40 bg-surface" aria-hidden="true" />
                <div className="flex items-start justify-between gap-2">
                  <p className="text-xs leading-snug text-foreground">
                    <span aria-hidden="true">👋</span> New here? Take the quick tour with Niv.
                  </p>
                  <button
                    type="button"
                    onClick={dismissHint}
                    aria-label="Dismiss tour hint"
                    className="-mr-1 -mt-1 shrink-0 rounded p-1 text-muted hover:text-foreground"
                  >
                    ✕
                  </button>
                </div>
                <button
                  type="button"
                  onClick={startTour}
                  className="mt-2 w-full rounded-full bg-accent px-3 py-1.5 text-xs font-semibold text-[#062430] transition-transform hover:scale-[1.02]"
                >
                  Start tour →
                </button>
              </div>
            )}
          </div>
          <CreditsIndicator />
          <div className="hidden lg:block"><PlanetToggle /></div>
          <AuthMenu />
        </div>
      </div>
    </header>
    {/* Phones and tablets: the links get their own row, which scrolls away with the page. */}
    <nav aria-label="Main" className="relative flex items-center gap-1 overflow-x-auto border-b border-border/60 px-2 py-1.5 text-sm lg:hidden">{links}<div className="ml-auto pl-2"><PlanetToggle /></div></nav>
    </>
  );
}
