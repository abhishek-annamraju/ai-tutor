"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { clsx } from "clsx";
import { PlanetToggle } from "@/components/ui/PlanetToggle";
import { CreditsIndicator } from "@/components/credits/CreditsIndicator";

const LINKS = [
  { href: "/", label: "Home" },
  { href: "/world", label: "World" },
  { href: "/challenge", label: "Challenges" },
  { href: "/interview", label: "Interview-Prep" },
];

export default function NavBar() {
  const pathname = usePathname();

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
          <CreditsIndicator />
          <PlanetToggle />
        </div>
      </div>
    </header>
  );
}
