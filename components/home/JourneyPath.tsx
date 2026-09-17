"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { CONCEPT_ORDER, CLUSTERS, getClusterConcepts, getConcept, type ClusterId, type ConceptSlug } from "@/lib/concepts";
import { ACCENT_CLASSES } from "@/lib/theme";
import { MASTERY_THRESHOLD, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";

const VIEW_W = 1000;
const VIEW_H = 300;
const ROAD_D = "M 40 235 C 210 60, 340 60, 500 165 C 660 270, 800 270, 960 100";

const TREES = [
  { x: 90, y: 60, s: 1, d: 0 },
  { x: 150, y: 270, s: 0.8, d: 0.4 },
  { x: 270, y: 35, s: 0.7, d: 0.9 },
  { x: 235, y: 175, s: 0.9, d: 0.2 },
  { x: 430, y: 255, s: 1, d: 0.6 },
  { x: 470, y: 45, s: 0.8, d: 1.1 },
  { x: 590, y: 225, s: 0.9, d: 0.3 },
  { x: 655, y: 45, s: 1, d: 0.8 },
  { x: 765, y: 240, s: 0.75, d: 0.5 },
  { x: 825, y: 45, s: 0.9, d: 0.1 },
  { x: 905, y: 190, s: 0.8, d: 1 },
  { x: 55, y: 155, s: 0.6, d: 0.7 },
];

function Tree({ x, y, s, d }: { x: number; y: number; s: number; d: number }) {
  // Position (translate/scale) is set via the SVG `transform` attribute on the outer <g>; the sway
  // animation sets CSS `transform` on an inner <g> instead of the same element, because a CSS
  // transform on an element overrides its `transform` attribute rather than composing with it.
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <g className="tree-sway" style={{ transformOrigin: "0px 12px", animationDelay: `${d}s` }}>
        <rect x="-2.5" y="6" width="5" height="12" rx="1" fill="#8a6a4a" />
        <polygon points="0,-22 13,9 -13,9" fill="#3f9166" opacity="0.85" />
        <polygon points="0,-13 10,3 -10,3" fill="#5db184" opacity="0.95" />
      </g>
    </g>
  );
}

type WaypointKind = "start" | "current" | "finish";
type Point = { x: number; y: number };
type Coords = { start?: Point; current: Point; finish?: Point; gap1: Point; gap2?: Point };

const lastIdx = CONCEPT_ORDER.length - 1;

/** The concept index each non-final cluster ends on — a checkpoint sits on the road right after it. */
const CLUSTER_BOUNDARIES: { afterIndex: number; clusterId: ClusterId }[] = (() => {
  const boundaries: { afterIndex: number; clusterId: ClusterId }[] = [];
  let idx = -1;
  for (let i = 0; i < CLUSTERS.length - 1; i++) {
    idx += getClusterConcepts(CLUSTERS[i].id).length;
    boundaries.push({ afterIndex: idx, clusterId: CLUSTERS[i].id });
  }
  return boundaries;
})();

function buildCoords(pointAt: (t: number) => Point, currentIdx: number): Coords {
  if (currentIdx <= 0) {
    return { current: pointAt(0), gap1: pointAt((0 + lastIdx) / (2 * lastIdx)), finish: pointAt(1) };
  }
  if (currentIdx >= lastIdx) {
    return { start: pointAt(0), gap1: pointAt((0 + lastIdx) / (2 * lastIdx)), current: pointAt(1) };
  }
  return {
    start: pointAt(0),
    gap1: pointAt((0 + currentIdx) / (2 * lastIdx)),
    current: pointAt(currentIdx / lastIdx),
    gap2: pointAt((currentIdx + lastIdx) / (2 * lastIdx)),
    finish: pointAt(1),
  };
}

export function JourneyPath({ nextUpSlug }: { nextUpSlug: ConceptSlug }) {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const pathRef = useRef<SVGPathElement>(null);
  const currentIdx = Math.max(0, CONCEPT_ORDER.indexOf(nextUpSlug));

  const fallback = (t: number): Point => ({ x: t * VIEW_W, y: VIEW_H / 2 });
  const [coords, setCoords] = useState<Coords>(() => buildCoords(fallback, currentIdx));
  const [checkpointPoints, setCheckpointPoints] = useState<Point[]>(() =>
    CLUSTER_BOUNDARIES.map((b) => fallback(b.afterIndex / lastIdx))
  );

  useEffect(() => {
    const path = pathRef.current;
    if (!path) return;
    const total = path.getTotalLength();
    const pointAt = (t: number): Point => {
      const p = path.getPointAtLength(total * Math.min(1, Math.max(0, t)));
      return { x: p.x, y: p.y };
    };
    setCoords(buildCoords(pointAt, currentIdx));
    setCheckpointPoints(CLUSTER_BOUNDARIES.map((b) => pointAt(b.afterIndex / lastIdx)));
  }, [currentIdx]);

  const currentOverall = mounted ? concepts[nextUpSlug]?.overall ?? 0 : 0;

  function waypoint(idx: number, kind: WaypointKind, point: Point): ReactNode {
    const slug = CONCEPT_ORDER[idx];
    const concept = getConcept(slug)!;
    const cluster = CLUSTERS.find((c) => c.id === concept.cluster)!;
    const colors = ACCENT_CLASSES[cluster.accent];
    const overall = mounted ? concepts[slug]?.overall ?? 0 : 0;
    const isDone = overall >= MASTERY_THRESHOLD;
    const { x, y } = point;
    const leftPct = (x / VIEW_W) * 100;
    const topPct = (y / VIEW_H) * 100;
    const labelBelow = topPct < 60;

    return (
      <Link
        key={kind}
        href={`/learn/${slug}`}
        className="group absolute z-10 flex flex-col items-center"
        style={{ left: `${leftPct}%`, top: `${topPct}%`, transform: "translate(-50%, -50%)" }}
      >
        <div className="relative">
          {kind === "current" && (
            <span className={`absolute inset-0 rounded-full opacity-60 ${colors.solid} animate-ping`} />
          )}
          <span
            className={`relative grid place-items-center rounded-full border-2 border-white text-base font-bold shadow-md transition-transform group-hover:scale-110 ${
              kind === "current" ? "size-12" : "size-10"
            } ${isDone || kind === "current" ? `${colors.solid} text-white` : "bg-surface-2 text-muted"}`}
          >
            {isDone ? "✓" : kind === "start" ? "🚩" : kind === "finish" ? "🏁" : idx + 1}
          </span>
        </div>
        <span
          className={`absolute ${labelBelow ? "top-full mt-2" : "bottom-full mb-2"} w-max max-w-[100px] rounded-md bg-white/95 px-1.5 py-0.5 text-center text-[11px] font-medium leading-tight shadow-sm ${
            kind === "current" ? "text-foreground" : "text-muted"
          }`}
        >
          {kind === "current" ? `You are here · ${currentOverall}%` : concept.shortLabel}
        </span>
      </Link>
    );
  }

  function gapDot(point: Point, key: string): ReactNode {
    const { x, y } = point;
    return (
      <span
        key={key}
        className="absolute z-10 grid size-6 place-items-center rounded-full bg-white/85 text-sm font-bold text-muted shadow-sm"
        style={{ left: `${(x / VIEW_W) * 100}%`, top: `${(y / VIEW_H) * 100}%`, transform: "translate(-50%, -50%)" }}
      >
        ⋯
      </span>
    );
  }

  function checkpointMarker(point: Point, clusterId: ClusterId, key: string): ReactNode {
    const clusterConcepts = getClusterConcepts(clusterId);
    const cleared = mounted && clusterConcepts.some((c) => (concepts[c.slug]?.checkpoint ?? 0) > 0);
    const cluster = CLUSTERS.find((c) => c.id === clusterId)!;
    const colors = ACCENT_CLASSES[cluster.accent];
    const { x, y } = point;
    const topPct = (y / VIEW_H) * 100;
    const labelBelow = topPct < 60;
    return (
      <Link
        key={key}
        href={`/checkpoint/${clusterId}`}
        className="group absolute z-10 flex flex-col items-center"
        style={{ left: `${(x / VIEW_W) * 100}%`, top: `${topPct}%`, transform: "translate(-50%, -50%)" }}
      >
        <span
          className={`grid size-8 place-items-center rounded-full border-2 border-white text-sm shadow-md transition-transform group-hover:scale-110 ${
            cleared ? `${colors.solid} text-white` : "bg-white text-muted"
          }`}
        >
          {cleared ? "✓" : "📍"}
        </span>
        <span
          className={`absolute ${labelBelow ? "top-full mt-2" : "bottom-full mb-2"} w-max rounded-md bg-white/95 px-1.5 py-0.5 text-center text-[11px] font-medium leading-tight text-muted shadow-sm`}
        >
          {cleared ? "Checkpoint cleared" : "Checkpoint"}
        </span>
      </Link>
    );
  }

  const waypoints: ReactNode[] = [];
  if (currentIdx <= 0) {
    waypoints.push(waypoint(0, "current", coords.current));
    waypoints.push(gapDot(coords.gap1, "gap1"));
    if (coords.finish) waypoints.push(waypoint(lastIdx, "finish", coords.finish));
  } else if (currentIdx >= lastIdx) {
    if (coords.start) waypoints.push(waypoint(0, "start", coords.start));
    waypoints.push(gapDot(coords.gap1, "gap1"));
    waypoints.push(waypoint(lastIdx, "current", coords.current));
  } else {
    if (coords.start) waypoints.push(waypoint(0, "start", coords.start));
    waypoints.push(gapDot(coords.gap1, "gap1"));
    waypoints.push(waypoint(currentIdx, "current", coords.current));
    if (coords.gap2) waypoints.push(gapDot(coords.gap2, "gap2"));
    if (coords.finish) waypoints.push(waypoint(lastIdx, "finish", coords.finish));
  }

  CLUSTER_BOUNDARIES.forEach((b, i) => {
    const point = checkpointPoints[i];
    if (point) waypoints.push(checkpointMarker(point, b.clusterId, `checkpoint-${i}`));
  });

  return (
    <div>
      <div className="relative h-64 sm:h-72">
        <div className="absolute inset-0 overflow-hidden rounded-xl">
          <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} preserveAspectRatio="none" className="h-full w-full">
            <defs>
              <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="var(--accent-soft)" />
                <stop offset="100%" stopColor="#eef7f0" />
              </linearGradient>
            </defs>
            <rect x="0" y="0" width={VIEW_W} height={VIEW_H} fill="url(#sky)" />

            {/* river */}
            <path
              d="M -20 210 Q 150 180 320 215 T 660 210 T 1020 195"
              fill="none"
              stroke="#8fc7e8"
              strokeWidth="18"
              strokeLinecap="round"
              opacity="0.35"
            />
            <path
              className="river-flow"
              d="M -20 210 Q 150 180 320 215 T 660 210 T 1020 195"
              fill="none"
              stroke="#c7e6f6"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="2 14"
              opacity="0.8"
            />

            {TREES.map((t, i) => (
              <Tree key={i} {...t} />
            ))}

            {/* road */}
            <path ref={pathRef} d={ROAD_D} fill="none" stroke="#c9cee0" strokeWidth="22" strokeLinecap="round" />
            <path d={ROAD_D} fill="none" stroke="#9aa2c2" strokeWidth="22" strokeLinecap="round" opacity="0.25" />
            <path
              className="road-dash"
              d={ROAD_D}
              fill="none"
              stroke="#ffffff"
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="14 14"
              opacity="0.9"
            />
          </svg>
        </div>

        {waypoints}
      </div>

      <div className="mt-3 flex flex-wrap gap-x-5 gap-y-1.5 text-xs text-muted">
        {CLUSTERS.map((c) => (
          <span key={c.id} className="flex items-center gap-1.5">
            <span className={`size-2 rounded-full ${ACCENT_CLASSES[c.accent].solid}`} />
            {c.label}
          </span>
        ))}
        <span className="flex items-center gap-1.5">
          <span aria-hidden="true">📍</span>
          Checkpoint
        </span>
      </div>
    </div>
  );
}
