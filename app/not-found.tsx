import Link from "next/link";
import { BrowseLink } from "@/components/ui/BrowseLink";

/** Themed 404 so a missing route reads as "not found" instead of a blank screen. */
export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="w-full rounded-2xl border border-border bg-surface p-6">
        <p className="text-3xl" aria-hidden="true">🗺️</p>
        <h1 className="mt-3 text-lg font-semibold text-foreground">Uncharted territory</h1>
        <p className="mt-2 text-sm text-muted">This region of Nivara doesn&apos;t exist yet.</p>
        <div className="mt-5 flex items-center justify-center gap-3">
          <Link href="/" className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-[#062430] transition-transform hover:scale-[1.03]">
            Go home
          </Link>
          <BrowseLink className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground">
            Browse all topics
          </BrowseLink>
        </div>
      </div>
    </div>
  );
}
