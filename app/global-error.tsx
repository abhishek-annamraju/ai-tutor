"use client";

import { useEffect } from "react";

/**
 * Root error boundary — catches failures in the root layout itself (where the segment error.tsx can't
 * help). It must render its own <html>/<body>, so styles are inlined to avoid depending on the layout.
 */
export default function GlobalError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error("Global error:", error);
  }, [error]);

  return (
    <html lang="en">
      <body style={{ margin: 0, minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center", background: "#05121d", color: "#eaf4f7", fontFamily: "system-ui, sans-serif" }}>
        <div style={{ maxWidth: 420, padding: 24, textAlign: "center" }}>
          <div style={{ fontSize: 32 }} aria-hidden="true">🛰️</div>
          <h1 style={{ marginTop: 12, fontSize: 18, fontWeight: 600 }}>Signal lost</h1>
          <p style={{ marginTop: 8, fontSize: 14, color: "#8fb6c6" }}>
            The colony hit an unexpected error. Try reloading — your progress and credits are safe.
          </p>
          {error?.digest && <p style={{ marginTop: 8, fontSize: 11, color: "#5a7683" }}>Ref: {error.digest}</p>}
          <button
            type="button"
            onClick={reset}
            style={{ marginTop: 20, borderRadius: 999, border: "none", background: "#5de0e6", color: "#062430", padding: "8px 16px", fontSize: 14, fontWeight: 600, cursor: "pointer" }}
          >
            Try again
          </button>
        </div>
      </body>
    </html>
  );
}
