"use client";

import { useEffect } from "react";
import Link from "next/link";

/**
 * Route-segment error boundary. Without this, a client-side exception unmounts to the root and leaves a
 * blank page with no message. This shows a recoverable card and logs the real error to the console.
 */
export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Route error:", error);
  }, [error]);

  return (
    <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
      <div className="w-full rounded-2xl border border-border bg-surface p-6">
        <p className="text-3xl" aria-hidden="true">🛰️</p>
        <h1 className="mt-3 text-lg font-semibold text-foreground">Signal lost on this screen</h1>
        <p className="mt-2 text-sm text-muted">
          Something went wrong loading this part of the colony. Your progress and credits are safe.
        </p>
        {error?.digest && <p className="mt-2 text-[11px] text-muted">Ref: {error.digest}</p>}
        <div className="mt-5 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={reset}
            className="rounded-full bg-accent px-4 py-2 text-sm font-semibold text-[#062430] transition-transform hover:scale-[1.03] focus:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Try again
          </button>
          <Link href="/" className="rounded-full px-4 py-2 text-sm text-muted transition-colors hover:text-foreground">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
