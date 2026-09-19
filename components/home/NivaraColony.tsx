"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { subdomainsForTrack, type Subdomain } from "@/lib/topics";
import { buildingLayout, buildingStyle, getActiveArea, type BuildingKind } from "@/lib/nivara";
import { masteryBuckets, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { useActivePlanet } from "@/lib/planet-store";
import { PlanetBackdrop } from "@/components/ui/PlanetBackdrop";

// The scene composites over a photoreal panorama (2000×667) as its base layer; the SVG viewBox matches
// the image so building and path coordinates map 1:1.
const VIEW_W = 2000;
const VIEW_H = 667;

// Local isometric projection (origin at each building's ground point).
const TW = 28;
const TH = 14;
type P = { x: number; y: number };
function proj(gx: number, gy: number, z: number): P {
  return { x: (gx - gy) * TW, y: (gx + gy) * TH - z };
}
const pts = (a: P[]) => a.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

type Pal = { top: string; left: string; right: string; ghost: string };
const PALS: Record<string, Pal> = {
  rock: { top: "#3a4c54", left: "#26343b", right: "#18232a", ghost: "#3a4c54" },
  slate: { top: "#4a6472", left: "#33505e", right: "#22333d", ghost: "#4a6472" },
  silver: { top: "#dbeef2", left: "#a9bcc2", right: "#71858d", ghost: "#a9bcc2" },
  titan: { top: "#b7c8cd", left: "#8a9aa1", right: "#59696f", ghost: "#8a9aa1" },
  iceblue: { top: "#9cc7d6", left: "#6ba0b3", right: "#487d90", ghost: "#6ba0b3" },
  frostglass: { top: "#cfeef4", left: "#9fcede", right: "#6aa3b6", ghost: "#9fcede" },
  frost: { top: "#eaf4f7", left: "#c3d8de", right: "#93aab2", ghost: "#c3d8de" },
  green: { top: "#a6d98b", left: "#7bb56a", right: "#5a9c78", ghost: "#78bfa3" },
};

const PAL_BY_KIND: Record<BuildingKind, Pal> = {
  domed: PALS.frostglass,
  tower: PALS.silver,
  observatory: PALS.iceblue,
  reactor: PALS.titan,
  civic: PALS.frost,
  greenhouse: PALS.green,
};

const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

/** An isometric box whose height and opacity grow with its part's build fraction; a dashed ghost at 0. */
function IsoBox({
  gx,
  gy,
  w,
  d,
  z,
  h,
  pal,
  frac,
}: {
  gx: number;
  gy: number;
  w: number;
  d: number;
  z: number;
  h: number;
  pal: Pal;
  frac: number;
}) {
  const Bb = proj(gx + w, gy, z);
  const Cb = proj(gx + w, gy + d, z);
  const Db = proj(gx, gy + d, z);
  if (frac <= 0.02) {
    const A = proj(gx, gy, z);
    return <polygon points={pts([A, Bb, Cb, Db])} fill="none" stroke={pal.ghost} strokeWidth={1} strokeDasharray="4 4" opacity={0.4} />;
  }
  const f = clamp01(frac);
  const top = z + h * Math.max(0.22, f);
  const At = proj(gx, gy, top);
  const Bt = proj(gx + w, gy, top);
  const Ct = proj(gx + w, gy + d, top);
  const Dt = proj(gx, gy + d, top);
  return (
    <g opacity={0.5 + 0.5 * f}>
      <polygon points={pts([At, Bt, Ct, Dt])} fill={pal.top} stroke="rgba(6,20,32,0.28)" strokeWidth={1} />
      <polygon points={pts([At, Bt, Ct, Dt])} fill="url(#ncSheen)" />
      <polygon points={pts([Dt, Ct, Cb, Db])} fill={pal.left} />
      <polygon points={pts([Dt, Ct, Cb, Db])} fill="url(#ncShadeL)" />
      <polygon points={pts([Bt, Ct, Cb, Bb])} fill={pal.right} />
      <polygon points={pts([Bt, Ct, Cb, Bb])} fill="url(#ncShadeR)" />
      <polyline points={pts([Dt, At, Bt])} fill="none" stroke="#eaf7fa" strokeWidth={1} opacity={0.45} />
      {f < 0.999 && <polygon points={pts([At, Bt, Ct, Dt])} fill="none" stroke={pal.ghost} strokeWidth={0.8} strokeDasharray="3 3" opacity={0.5} />}
    </g>
  );
}

/** A dome roof that scales with its part's fraction; lights up when the whole building is online. */
function Dome({ gx, gy, zBase, r, grad, frac, lit }: { gx: number; gy: number; zBase: number; r: number; grad: string; frac: number; lit: boolean }) {
  const c = proj(gx, gy, zBase);
  const cx = c.x;
  const cy = c.y;
  if (frac <= 0.02) {
    return <ellipse cx={cx} cy={cy} rx={r} ry={r * 0.5} fill="none" stroke="#9fcede" strokeWidth={1} strokeDasharray="4 4" opacity={0.4} />;
  }
  const f = clamp01(frac);
  const rr = r * Math.max(0.4, f);
  const dh = rr * 1.05;
  const body = `M ${cx - rr} ${cy} C ${cx - rr} ${cy - dh * 0.92} ${cx - rr * 0.4} ${cy - dh} ${cx} ${cy - dh} C ${cx + rr * 0.4} ${cy - dh} ${cx + rr} ${cy - dh * 0.92} ${cx + rr} ${cy} A ${rr} ${rr * 0.5} 0 0 1 ${cx - rr} ${cy} Z`;
  return (
    <g opacity={0.55 + 0.45 * f}>
      <ellipse cx={cx} cy={cy} rx={rr} ry={rr * 0.5} fill="rgba(6,20,32,0.3)" />
      <path d={body} fill={grad} stroke="rgba(11,29,42,0.4)" strokeWidth={1} />
      <ellipse cx={cx - rr * 0.34} cy={cy - dh * 0.58} rx={rr * 0.22} ry={dh * 0.16} fill="#ffffff" opacity={0.5} />
      {lit && <circle cx={cx} cy={cy - dh * 0.4} r={rr * 0.5} fill="url(#ncCyan)" opacity={0.6} />}
    </g>
  );
}

/** A cylinder tank (reactor roof) that grows with its fraction. */
function Tank({ gx, gy, zBase, r, h, frac, lit }: { gx: number; gy: number; zBase: number; r: number; h: number; frac: number; lit: boolean }) {
  const c = proj(gx, gy, zBase);
  const cx = c.x;
  const by = c.y;
  if (frac <= 0.02) {
    return <ellipse cx={cx} cy={by} rx={r} ry={r * 0.5} fill="none" stroke="#8a9aa1" strokeWidth={1} strokeDasharray="4 4" opacity={0.4} />;
  }
  const f = clamp01(frac);
  const hh = h * Math.max(0.3, f);
  const ty = by - hh;
  const ry = r * 0.5;
  return (
    <g opacity={0.55 + 0.45 * f}>
      <ellipse cx={cx} cy={by} rx={r} ry={ry} fill="rgba(6,20,32,0.35)" />
      <path d={`M ${cx - r} ${ty} L ${cx - r} ${by} A ${r} ${ry} 0 0 0 ${cx + r} ${by} L ${cx + r} ${ty} A ${r} ${ry} 0 0 1 ${cx - r} ${ty} Z`} fill="url(#ncTank)" />
      <ellipse cx={cx} cy={ty} rx={r} ry={ry} fill="#dfe7f0" />
      {lit && <circle cx={cx} cy={ty} r={r * 0.6} fill="url(#ncHeat)" opacity={0.7} />}
    </g>
  );
}

/**
 * A subdomain building drawn from an ordered list of part fractions (one per topic). Parts fill in
 * order — base pad, then stacked floors, then a roof, then a finial — so finishing topics raises the
 * building piece by piece. Each part is a ghost at 0, partially built mid-way, solid at 100%.
 */
function drawBuilding(kind: BuildingKind, parts: number[]): ReactNode {
  const n = parts.length;
  const allBuilt = n > 0 && parts.every((p) => p >= 0.999);
  const pal = PAL_BY_KIND[kind];
  const nodes: ReactNode[] = [];

  const baseFrac = parts[0] ?? 0;
  const roofFrac = n >= 2 ? parts[n - 1 >= 3 ? n - 2 : n - 1] : 0;
  const finialFrac = n >= 3 ? parts[n - 1] : 0;
  const floorFracs = n >= 4 ? parts.slice(1, n - 2) : parts.slice(1, Math.max(1, n - 1));

  // base pad
  nodes.push(<IsoBox key="base" gx={-1.6} gy={-1.6} w={3.2} d={3.2} z={0} h={7} pal={PALS.rock} frac={baseFrac} />);

  // stacked floors
  const floors = floorFracs.length;
  const FH = Math.max(6, Math.min(16, Math.round(96 / Math.max(1, floors))));
  let z = 7;
  floorFracs.forEach((f, k) => {
    const w = 2.6 - (k / Math.max(1, floors)) * 0.7;
    nodes.push(<IsoBox key={`f${k}`} gx={-w / 2} gy={-w / 2} w={w} d={w} z={z} h={FH} pal={pal} frac={f} />);
    z += FH;
  });
  const roofZ = z;

  // roof, varied by building kind
  if (n >= 2) {
    if (kind === "reactor") {
      nodes.push(<Tank key="roof" gx={0} gy={0} zBase={roofZ} r={20} h={34} frac={roofFrac} lit={allBuilt} />);
    } else if (kind === "tower") {
      nodes.push(<IsoBox key="roof" gx={-0.7} gy={-0.7} w={1.4} d={1.4} z={roofZ} h={12} pal={PALS.silver} frac={roofFrac} />);
    } else {
      nodes.push(<Dome key="roof" gx={0} gy={0} zBase={roofZ} r={24} grad="url(#ncGlassWhite)" frac={roofFrac} lit={allBuilt} />);
    }
  }

  // finial: a mast + beacon on top
  if (n >= 3 && finialFrac > 0.02) {
    const a = proj(0, 0, roofZ);
    const mastTop = a.y - 26 - 22 * clamp01(finialFrac);
    nodes.push(<line key="mast" x1={a.x} y1={a.y - 26} x2={a.x} y2={mastTop} stroke="#cbd6e6" strokeWidth={2} opacity={0.5 + 0.5 * clamp01(finialFrac)} />);
    if (finialFrac >= 0.999) nodes.push(<circle key="beacon" cx={a.x} cy={mastTop} r={5} fill="url(#ncCyan)" />);
  }

  // operational ground glow once every part is online
  if (allBuilt) {
    const g = proj(0, 0, 0);
    nodes.push(<ellipse key="glow" cx={g.x} cy={g.y} rx={56} ry={16} fill="url(#ncCyan)" opacity={0.32} />);
  }

  return <>{nodes}</>;
}

/** Catmull-Rom → cubic-bezier smooth path through the building ground points. */
function smoothPath(points: P[]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    d += ` C ${p1.x + (p2.x - p0.x) / 6} ${p1.y + (p2.y - p0.y) / 6}, ${p2.x - (p3.x - p1.x) / 6} ${p2.y - (p3.y - p1.y) / 6}, ${p2.x} ${p2.y}`;
  }
  return d;
}

type BuildingData = {
  sub: Subdomain;
  kind: BuildingKind;
  accent: string;
  pos: { x: number; y: number; scale: number };
  parts: number[];
  built: number;
  total: number;
  nextSlug?: string;
};

export function NivaraColony() {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const lastSlug = useMasteryStore((s) => s.lastConceptSlug);
  const planet = useActivePlanet();

  const area = getActiveArea(mounted ? lastSlug : undefined);
  const subs = subdomainsForTrack(area);
  const layout = buildingLayout(subs.length);

  const buildings: BuildingData[] = subs.map((sub, i) => {
    const { kind, accent } = buildingStyle(sub, i);
    const parts = sub.topics.map((t) => (mounted ? masteryBuckets(concepts[t.slug]).learn / 100 : 0));
    const built = parts.filter((p) => p >= 0.999).length;
    const nextTopic = sub.topics.find((t, idx) => t.hasLesson && parts[idx] < 0.999);
    return { sub, kind, accent, pos: layout[i], parts, built, total: sub.topics.length, nextSlug: nextTopic?.slug };
  });

  const totalParts = buildings.reduce((s, b) => s + b.total, 0);
  const builtParts = buildings.reduce((s, b) => s + b.built, 0);
  const integrity = totalParts ? Math.round((builtParts / totalParts) * 100) : 0;

  // The next building to work on: the first with an unbuilt part (drives the ping + Veda hint).
  const nextIdx = buildings.findIndex((b) => b.built < b.total);
  const nextBuilding = nextIdx >= 0 ? buildings[nextIdx] : undefined;

  const pathPoints = buildings.map((b) => ({ x: b.pos.x, y: b.pos.y }));
  const fullPath = smoothPath(pathPoints);
  const litPath = smoothPath(pathPoints.slice(0, Math.max(2, (nextIdx < 0 ? buildings.length : nextIdx) + 1)));

  // Draw buildings back-to-front (smaller y first).
  const drawOrder = [...buildings].sort((a, b) => a.pos.y - b.pos.y);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-[#05121d]">
      {/* On phones the 3:1 panorama would be too short to read, so let it pan horizontally
          (keeping the fixed aspect ratio so the SVG and the HTML markers stay aligned). */}
      <div className="overflow-x-auto">
      <div className="relative aspect-[2000/667] w-full min-w-[680px]">
        <PlanetBackdrop
          image={planet.colony.image}
          gradient={planet.gradient}
          alt={`The surface of ${planet.name}, with your colony rising across the ${area} district`}
        />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "linear-gradient(180deg, rgba(4,12,20,0.5) 0%, rgba(4,12,20,0) 24%, rgba(4,12,20,0) 60%, rgba(4,12,20,0.72) 100%)",
          }}
        />
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <filter id="ncPathGlow" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur stdDeviation="2.4" result="b" />
              <feMerge>
                <feMergeNode in="b" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
            <linearGradient id="ncSheen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.35" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="ncShadeL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b1d2a" stopOpacity="0" />
              <stop offset="100%" stopColor="#0b1d2a" stopOpacity="0.28" />
            </linearGradient>
            <linearGradient id="ncShadeR" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#0b1d2a" stopOpacity="0.08" />
              <stop offset="100%" stopColor="#0b1d2a" stopOpacity="0.44" />
            </linearGradient>
            <linearGradient id="ncGlassWhite" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#f2fbfd" />
              <stop offset="45%" stopColor="#cfe6ec" />
              <stop offset="100%" stopColor="#8fb4c0" />
            </linearGradient>
            <linearGradient id="ncTank" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#dbeef2" />
              <stop offset="50%" stopColor="#a9bcc2" />
              <stop offset="100%" stopColor="#59696f" />
            </linearGradient>
            <radialGradient id="ncCyan" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#d8faff" stopOpacity="0.95" />
              <stop offset="55%" stopColor="#5de0e6" stopOpacity="0.5" />
              <stop offset="100%" stopColor="#5de0e6" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ncHeat" cx="50%" cy="40%" r="70%">
              <stop offset="0%" stopColor="#ffd98a" stopOpacity="1" />
              <stop offset="60%" stopColor="#f3b562" stopOpacity="0.7" />
              <stop offset="100%" stopColor="#f3b562" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* journey path threading the buildings: dim full trail + energized leading stretch */}
          <path d={fullPath} fill="none" stroke="rgba(216,250,255,0.18)" strokeWidth={3} strokeLinecap="round" />
          <path d={litPath} fill="none" stroke="#7adcf2" strokeWidth={3.2} strokeLinecap="round" opacity={0.9} filter="url(#ncPathGlow)" />
          <path d={litPath} fill="none" stroke="#d8faff" strokeWidth={1.4} strokeLinecap="round" strokeDasharray="1 12" opacity={0.9} className="nivara-flow" />

          {/* buildings, back to front */}
          {drawOrder.map((b) => (
            <g key={b.sub.slug} transform={`translate(${b.pos.x} ${b.pos.y}) scale(${b.pos.scale})`}>
              {drawBuilding(b.kind, b.parts)}
            </g>
          ))}
        </svg>

        {/* interaction overlays — one marker per building */}
        {buildings.map((b) => {
          const isNext = nextBuilding?.sub.slug === b.sub.slug;
          const done = b.built >= b.total;
          const href = b.nextSlug ? `/learn/${b.nextSlug}` : "/world";
          return (
            <Link
              key={b.sub.slug}
              href={href}
              className="group absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center"
              style={{ left: `${(b.pos.x / VIEW_W) * 100}%`, top: `${(b.pos.y / VIEW_H) * 100}%` }}
            >
              <span className="relative">
                {isNext && <span className="absolute inset-0 -m-1 animate-ping rounded-full motion-reduce:animate-none" style={{ background: "rgba(93,224,230,0.5)" }} />}
                <span
                  className="relative grid h-6 min-w-[2.4rem] place-items-center rounded-full border-2 px-1.5 text-[11px] font-bold shadow-md transition-transform group-hover:scale-110"
                  style={
                    done
                      ? { borderColor: "#eaf4f7", background: "#78bfa3", color: "#062430" }
                      : isNext
                        ? { borderColor: "#eaf4f7", background: "#5de0e6", color: "#062430" }
                        : b.built > 0
                          ? { borderColor: "rgba(234,244,247,0.7)", background: "#33505e", color: "#eaf4f7" }
                          : { borderColor: "rgba(234,244,247,0.4)", background: "rgba(11,29,42,0.8)", color: "rgba(234,244,247,0.6)" }
                  }
                >
                  {done ? "✓ done" : `${b.built}/${b.total}`}
                </span>
              </span>
              <span
                className="pointer-events-none mt-1 max-w-[130px] rounded-md bg-[#04121d]/85 px-1.5 py-0.5 text-center text-[10px] font-medium leading-tight opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100"
                style={{ color: "#eaf4f7" }}
              >
                {b.sub.name}
                <span className="block" style={{ color: "#9db6c4" }}>
                  {done ? "fully built" : `${b.built}/${b.total} parts built`}
                </span>
              </span>
            </Link>
          );
        })}

        {/* area label */}
        <div className="absolute left-3 top-3 z-10 rounded-lg border border-[#7adcf2]/25 bg-[#091826]/60 px-2.5 py-1.5 backdrop-blur">
          <p className="text-[10px] uppercase tracking-[0.18em] text-[#7adcf2]">Current area</p>
          <p className="text-xs font-semibold text-frost sm:text-sm">{area}</p>
        </div>

        {/* parts readout */}
        <div className="absolute right-3 top-3 z-10 hidden items-center gap-2.5 rounded-xl border border-[#7adcf2]/25 bg-[#091826]/60 px-3 py-2 backdrop-blur sm:flex">
          <div
            className="grid size-9 place-items-center rounded-full text-[10px] font-bold text-frost"
            style={{ background: `conic-gradient(#7adcf2 ${integrity}%, rgba(255,255,255,0.12) 0)` }}
          >
            <span className="grid size-6 place-items-center rounded-full bg-[#0b2033]">{integrity}</span>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-frost">
              {builtParts}
              <span className="text-xs text-muted">/{totalParts}</span>
            </p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">parts online</p>
          </div>
        </div>

        {/* Veda companion */}
        <div className="absolute bottom-3 left-3 z-10 flex max-w-[min(78%,440px)] items-center gap-3 rounded-xl border border-[#7adcf2]/25 bg-[#091826]/60 px-3 py-2.5 backdrop-blur">
          <span className="relative size-8 shrink-0 rounded-full" style={{ background: "radial-gradient(circle at 34% 32%, #eafcff, #7adcf2 42%, #1c6f86 100%)", boxShadow: "0 0 14px rgba(122,220,242,0.6)" }}>
            <span className="nivara-orb absolute inset-[-4px] rounded-full border border-[#7adcf2]/40" />
          </span>
          <div className="leading-snug">
            <p className="text-[10px] uppercase tracking-[0.22em] text-[#7adcf2]">Veda</p>
            <p className="text-xs text-frost sm:text-[13px]">
              {nextBuilding ? (
                <>
                  Finish a topic in <b className="font-semibold text-[#d8faff]">{nextBuilding.sub.name}</b> to raise the next part of its structure.
                </>
              ) : (
                <>Every structure in <b className="font-semibold text-[#d8faff]">{area}</b> is online — this district is complete.</>
              )}
            </p>
          </div>
        </div>
      </div>
      </div>

      <style>{`
        @keyframes nivara-flow { to { stroke-dashoffset: -52; } }
        .nivara-flow { animation: nivara-flow 1.6s linear infinite; }
        @keyframes nivara-orb { 0%,100% { transform: scale(1); opacity: 0.7; } 50% { transform: scale(1.18); opacity: 0; } }
        .nivara-orb { animation: nivara-orb 3.4s ease-in-out infinite; }
        @media (prefers-reduced-motion: reduce) { .nivara-flow, .nivara-orb { animation: none; } }
      `}</style>
    </div>
  );
}
