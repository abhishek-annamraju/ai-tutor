"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { Niv } from "@/components/ui/Niv";
import { TOUR_STEPS, useTour } from "@/lib/tour";
import { useProgram } from "@/lib/program-store";
import { useActivePlanet } from "@/lib/planet-store";

type Rect = { top: number; left: number; width: number; height: number };

/**
 * Clamp a measured anchor rect to the viewport with a small margin, so an anchor taller (or wider) than
 * the screen still produces a highlight box that stays fully on-screen instead of running off the top.
 */
function clampRect(r: DOMRect): Rect {
  const m = 12;
  const vh = typeof window !== "undefined" ? window.innerHeight : 800;
  const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
  const top = Math.max(m, r.top);
  const left = Math.max(m, r.left);
  const bottom = Math.min(vh - m, r.bottom);
  const right = Math.min(vw - m, r.right);
  return { top, left, width: Math.max(0, right - left), height: Math.max(0, bottom - top) };
}

/**
 * Renders the active Niv tour: navigates to each step's page, spotlights its anchor element, and shows
 * a Niv coach card with what to do + Back/Next/Skip. Mounted once in the root layout so it persists
 * across the page-to-page navigation the tour performs.
 */
export function TutorGuide() {
  const active = useTour((s) => s.active);
  const step = useTour((s) => s.step);
  const next = useTour((s) => s.next);
  const prev = useTour((s) => s.prev);
  const stop = useTour((s) => s.stop);
  const pathname = usePathname();
  const router = useRouter();
  const planet = useActivePlanet();
  const [rect, setRect] = useState<Rect | null>(null);
  const elRef = useRef<Element | null>(null);

  const steps = TOUR_STEPS[useProgram()];
  const current = steps[step];
  const onStepPage = active && current && pathname === current.path;

  // Navigate to the step's page when needed.
  useEffect(() => {
    if (!active || !current) return;
    if (pathname !== current.path) router.push(current.path);
  }, [active, current, pathname, router]);

  // Locate + spotlight the anchor once we're on the right page (retry while it mounts). All setState
  // runs inside timeout callbacks (never synchronously in the effect body) to avoid cascading renders.
  useEffect(() => {
    elRef.current = null;
    let tries = 0;
    let timer: ReturnType<typeof setTimeout>;
    if (!onStepPage || !current.anchor) {
      timer = setTimeout(() => setRect(null), 0);
      return () => clearTimeout(timer);
    }
    const measure = (el: Element) => {
      // PageTransition first renders the new page inside the outgoing wrapper, then remounts it — so the
      // element we found can already be gone. Look again rather than spotlighting a detached 0×0 box.
      if (!el.isConnected) return find();
      setRect(clampRect(el.getBoundingClientRect()));
    };
    const find = () => {
      // The first visible match: nav links exist twice (desktop bar and phone row).
      const el = [...document.querySelectorAll(current.anchor!)].find((e) => e.getClientRects().length > 0);
      if (el) {
        elRef.current = el;
        // Tall anchors (bigger than the viewport) scroll to their top so the highlight starts on-screen
        // instead of centring and pushing the top edge above the fold; short ones centre as before.
        const tall = el.getBoundingClientRect().height > window.innerHeight * 0.7;
        el.scrollIntoView({ behavior: "smooth", block: tall ? "start" : "center" });
        timer = setTimeout(() => measure(el), 320);
      } else if (tries++ < 25) {
        timer = setTimeout(find, 120);
      } else {
        setRect(null);
      }
    };
    timer = setTimeout(find, 0);
    return () => clearTimeout(timer);
  }, [onStepPage, current, step]);

  // Keep the spotlight aligned while (programmatic) scrolling/resizing, clamping tall anchors so the
  // highlight always stays on-screen.
  useEffect(() => {
    if (!onStepPage) return;
    const update = () => {
      if (elRef.current?.isConnected) setRect(clampRect(elRef.current.getBoundingClientRect()));
    };
    window.addEventListener("scroll", update, true);
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update, true);
      window.removeEventListener("resize", update);
    };
  }, [onStepPage]);

  // While the tour is running, lock user scrolling (wheel/touch/scrollbar). Programmatic scrollIntoView
  // still works under overflow:hidden, so the tour can keep positioning its anchors.
  useEffect(() => {
    if (!active) return;
    const html = document.documentElement;
    const prev = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = prev;
    };
  }, [active]);

  if (!active || !current) return null;

  const isLast = step === steps.length - 1;
  const pad = 8;
  // Place the card opposite the anchor's vertical half so it never covers the highlight.
  const cardAtTop = rect ? rect.top > (typeof window !== "undefined" ? window.innerHeight : 800) * 0.55 : false;

  return (
    <div className="fixed inset-0 z-[70]" aria-live="polite" role="dialog" aria-label="Guided tour">
      {/* dim + spotlight hole (a ring with a huge outer shadow dims everything else). A single
          persistent element (no per-step key) so its position/size animate smoothly between steps. */}
      {rect ? (
        <div
          className="pointer-events-none absolute rounded-2xl"
          style={{
            top: rect.top - pad,
            left: rect.left - pad,
            width: rect.width + pad * 2,
            height: rect.height + pad * 2,
            boxShadow: "0 0 0 9999px rgba(3,8,14,0.72)",
            outline: "2px solid var(--accent)",
            outlineOffset: 2,
            transition: "top 0.3s ease, left 0.3s ease, width 0.3s ease, height 0.3s ease",
          }}
        />
      ) : (
        <div className="pointer-events-none absolute inset-0 bg-[#03080e]/70" />
      )}

      {/* Niv coach card */}
      <div className={`pointer-events-none absolute inset-x-0 flex justify-center px-4 ${cardAtTop ? "top-6" : "bottom-6"}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, y: cardAtTop ? -12 : 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: cardAtTop ? -12 : 12 }}
            transition={{ duration: 0.25 }}
            className="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-2xl border border-accent/30 bg-surface/95 p-4 shadow-[0_16px_50px_-12px_rgba(3,8,14,0.8)] backdrop-blur"
          >
            <Niv emotion={current.emotion} size={72} decorative={false} className="shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm font-semibold text-foreground">{current.title}</p>
                <span className="shrink-0 text-[11px] text-muted">{step + 1}/{steps.length}</span>
              </div>
              <p className="mt-1 text-sm leading-snug text-muted">{current.text.replace(/\{world\}/g, planet.name)}</p>
              <div className="mt-3 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={stop}
                  className="text-xs text-muted underline-offset-2 hover:text-foreground hover:underline"
                >
                  Skip tour
                </button>
                <div className="flex items-center gap-2">
                  {step > 0 && (
                    <button
                      type="button"
                      onClick={prev}
                      className="rounded-full border border-border px-3 py-1.5 text-xs font-semibold text-foreground hover:border-accent/50"
                    >
                      Back
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={next}
                    className="rounded-full bg-accent px-3.5 py-1.5 text-xs font-semibold text-[#062430] transition-transform hover:scale-[1.03]"
                  >
                    {isLast ? "Finish" : "Next →"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
