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
const clamp01 = (n: number) => Math.max(0, Math.min(1, n));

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

// A dashed outline + translucent fill used for the "what this will become" ghost silhouette that is
// always drawn behind the solid parts — so an unbuilt building still clearly reads as its archetype
// (a dome cluster, a spire, a reactor…), not a bare slab, even over the bright panorama.
const GHOST = "rgba(214,240,248,0.85)";
const GHOST_FILL = "rgba(205,235,244,0.14)";
const gline = (a: P, b: P, o = 0.55) => (
  <line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={GHOST} strokeWidth={0.9} strokeDasharray="3 3" opacity={o} />
);

/** A dark, dashed construction-plot pad drawn under every building so the site reads against bright ground. */
function PlotPad({ e }: { e: number }) {
  const A = proj(-e, -e, 0);
  const B = proj(e, -e, 0);
  const C = proj(e, e, 0);
  const D = proj(-e, e, 0);
  return <polygon points={pts([A, B, C, D])} fill="rgba(8,20,30,0.42)" stroke="rgba(122,220,242,0.5)" strokeWidth={1.1} strokeDasharray="5 4" />;
}

// ————————————————————————————— element primitives (ghost outline + solid that grows with `frac`) —————————————————————————————

function Box({ gx, gy, w, d, z, h, pal, frac, windows = false }: { gx: number; gy: number; w: number; d: number; z: number; h: number; pal: Pal; frac: number; windows?: boolean }) {
  const f = clamp01(frac);
  const A = proj(gx, gy, z + h);
  const B = proj(gx + w, gy, z + h);
  const C = proj(gx + w, gy + d, z + h);
  const D = proj(gx, gy + d, z + h);
  const Bb = proj(gx + w, gy, z);
  const Cb = proj(gx + w, gy + d, z);
  const Db = proj(gx, gy + d, z);
  const Ab = proj(gx, gy, z);
  let solid: ReactNode = null;
  if (f > 0.02) {
    const top = z + h * Math.max(0.18, f);
    const At = proj(gx, gy, top);
    const Bt = proj(gx + w, gy, top);
    const Ct = proj(gx + w, gy + d, top);
    const Dt = proj(gx, gy + d, top);
    const fcx = (Bt.x + Ct.x + Cb.x + Bb.x) / 4;
    const fcy = (Bt.y + Ct.y + Cb.y + Bb.y) / 4;
    solid = (
      <g opacity={0.55 + 0.45 * f}>
        <polygon points={pts([At, Bt, Ct, Dt])} fill={pal.top} stroke="rgba(6,20,32,0.28)" strokeWidth={1} />
        <polygon points={pts([At, Bt, Ct, Dt])} fill="url(#ncSheen)" />
        <polygon points={pts([Dt, Ct, Cb, Db])} fill={pal.left} />
        <polygon points={pts([Dt, Ct, Cb, Db])} fill="url(#ncShadeL)" />
        <polygon points={pts([Bt, Ct, Cb, Bb])} fill={pal.right} />
        <polygon points={pts([Bt, Ct, Cb, Bb])} fill="url(#ncShadeR)" />
        <polyline points={pts([Dt, At, Bt])} fill="none" stroke="#eaf7fa" strokeWidth={1} opacity={0.45} />
        {windows && f >= 0.999 && <rect x={fcx - 2} y={fcy - 3} width={4} height={6} rx={1} fill="#7adcf2" opacity={0.85} />}
      </g>
    );
  }
  return (
    <>
      {f < 0.999 && (
        <g>
          <polygon points={pts([D, C, Cb, Db])} fill="rgba(205,235,244,0.06)" />
          <polygon points={pts([B, C, Cb, Bb])} fill="rgba(205,235,244,0.04)" />
          <polygon points={pts([A, B, C, D])} fill={GHOST_FILL} stroke={GHOST} strokeWidth={0.9} strokeDasharray="3 3" opacity={0.85} />
          {gline(B, Bb)}
          {gline(C, Cb)}
          {gline(D, Db)}
          {gline(A, Ab, 0.35)}
        </g>
      )}
      {solid}
    </>
  );
}

function DomePart({ gx, gy, zBase, r, grad, frac, lit }: { gx: number; gy: number; zBase: number; r: number; grad: string; frac: number; lit: boolean }) {
  const c = proj(gx, gy, zBase);
  const cx = c.x;
  const cy = c.y;
  const f = clamp01(frac);
  const path = (rr: number) => {
    const dh = rr * 1.05;
    return `M ${cx - rr} ${cy} C ${cx - rr} ${cy - dh * 0.92} ${cx - rr * 0.4} ${cy - dh} ${cx} ${cy - dh} C ${cx + rr * 0.4} ${cy - dh} ${cx + rr} ${cy - dh * 0.92} ${cx + rr} ${cy} A ${rr} ${rr * 0.5} 0 0 1 ${cx - rr} ${cy} Z`;
  };
  return (
    <>
      {f < 0.999 && <path d={path(r)} fill={GHOST_FILL} stroke={GHOST} strokeWidth={0.9} strokeDasharray="3 3" opacity={0.85} />}
      {f > 0.02 &&
        (() => {
          const rr = r * Math.max(0.4, f);
          const dh = rr * 1.05;
          return (
            <g opacity={0.55 + 0.45 * f}>
              <ellipse cx={cx} cy={cy} rx={rr} ry={rr * 0.5} fill="rgba(6,20,32,0.3)" />
              <path d={path(rr)} fill={grad} stroke="rgba(11,29,42,0.4)" strokeWidth={1} />
              <ellipse cx={cx - rr * 0.34} cy={cy - dh * 0.58} rx={rr * 0.22} ry={dh * 0.16} fill="#ffffff" opacity={0.5} />
              {lit && <circle cx={cx} cy={cy - dh * 0.4} r={rr * 0.5} fill="url(#ncCyan)" opacity={0.6} />}
            </g>
          );
        })()}
    </>
  );
}

function TankPart({ gx, gy, zBase, r, h, frac, lit }: { gx: number; gy: number; zBase: number; r: number; h: number; frac: number; lit: boolean }) {
  const c = proj(gx, gy, zBase);
  const cx = c.x;
  const by = c.y;
  const ry = r * 0.5;
  const f = clamp01(frac);
  const outline = (hh: number) => `M ${cx - r} ${by - hh} L ${cx - r} ${by} A ${r} ${ry} 0 0 0 ${cx + r} ${by} L ${cx + r} ${by - hh} A ${r} ${ry} 0 0 1 ${cx - r} ${by - hh} Z`;
  return (
    <>
      {f < 0.999 && <path d={outline(h)} fill={GHOST_FILL} stroke={GHOST} strokeWidth={0.9} strokeDasharray="3 3" opacity={0.85} />}
      {f > 0.02 &&
        (() => {
          const hh = h * Math.max(0.3, f);
          const ty = by - hh;
          return (
            <g opacity={0.55 + 0.45 * f}>
              <ellipse cx={cx} cy={by} rx={r} ry={ry} fill="rgba(6,20,32,0.35)" />
              <path d={`M ${cx - r} ${ty} L ${cx - r} ${by} A ${r} ${ry} 0 0 0 ${cx + r} ${by} L ${cx + r} ${ty} A ${r} ${ry} 0 0 1 ${cx - r} ${ty} Z`} fill="url(#ncTank)" />
              <ellipse cx={cx} cy={ty} rx={r} ry={ry} fill="#dfe7f0" />
              <line x1={cx - r * 0.5} y1={ty} x2={cx - r * 0.5} y2={by} stroke="#ffffff" strokeWidth={2} opacity={0.3} />
              {lit && <circle cx={cx} cy={ty} r={r * 0.6} fill="url(#ncHeat)" opacity={0.7} />}
            </g>
          );
        })()}
    </>
  );
}

/** A glass barrel-vault arch (greenhouse) spanning gx..gx+w. */
function Vault({ gx, gy, zBase, w, frac, lit }: { gx: number; gy: number; zBase: number; w: number; frac: number; lit: boolean }) {
  const bl = proj(gx, gy, zBase);
  const br = proj(gx + w, gy, zBase);
  const cx = (bl.x + br.x) / 2;
  const cy = (bl.y + br.y) / 2;
  const r = Math.abs(br.x - bl.x) / 2;
  const f = clamp01(frac);
  const arch = (hh: number) => `M ${bl.x} ${bl.y} Q ${cx} ${cy - hh} ${br.x} ${br.y}`;
  return (
    <>
      {f < 0.999 && <path d={`${arch(r * 1.5)} L ${br.x} ${br.y} L ${bl.x} ${bl.y} Z`} fill={GHOST_FILL} stroke={GHOST} strokeWidth={0.9} strokeDasharray="3 3" opacity={0.85} />}
      {f > 0.02 &&
        (() => {
          const hh = r * 1.5 * Math.max(0.35, f);
          return (
            <g opacity={0.55 + 0.45 * f}>
              <path d={`${arch(hh)} L ${br.x} ${br.y} L ${bl.x} ${bl.y} Z`} fill="url(#ncGlassWhite)" stroke="rgba(11,29,42,0.35)" strokeWidth={0.8} />
              {lit && <circle cx={cx} cy={cy - hh * 0.5} r={r * 0.6} fill="url(#ncCyan)" opacity={0.4} />}
            </g>
          );
        })()}
    </>
  );
}

/** A tilted telescope barrel (observatory). */
function Scope({ zBase, frac, lit }: { zBase: number; frac: number; lit: boolean }) {
  const c = proj(0, 0, zBase);
  const x1 = c.x - 2;
  const y1 = c.y - 6;
  const len = 28;
  const ang = -0.7;
  const f = clamp01(frac);
  const gx2 = x1 + Math.cos(ang) * len;
  const gy2 = y1 + Math.sin(ang) * len;
  const x2 = x1 + Math.cos(ang) * len * Math.max(0.3, f);
  const y2 = y1 + Math.sin(ang) * len * Math.max(0.3, f);
  return (
    <>
      {f < 0.999 && <line x1={x1} y1={y1} x2={gx2} y2={gy2} stroke={GHOST} strokeWidth={1} strokeDasharray="3 3" opacity={0.5} />}
      {f > 0.02 && (
        <g opacity={0.55 + 0.45 * f}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#cbd6e6" strokeWidth={5} strokeLinecap="round" />
          {lit && <circle cx={x2} cy={y2} r={4} fill="url(#ncCyan)" />}
        </g>
      )}
    </>
  );
}

/** A flag pole + pennant (civic). */
function Flag({ gx, gy, zBase, frac, lit }: { gx: number; gy: number; zBase: number; frac: number; lit: boolean }) {
  const b = proj(gx, gy, zBase);
  const f = clamp01(frac);
  const H = 34;
  const topY = b.y - H * Math.max(0.3, f);
  return (
    <>
      {f < 0.999 && <line x1={b.x} y1={b.y} x2={b.x} y2={b.y - H} stroke={GHOST} strokeWidth={0.8} strokeDasharray="3 3" opacity={0.5} />}
      {f > 0.02 && (
        <g opacity={0.55 + 0.45 * f}>
          <line x1={b.x} y1={b.y} x2={b.x} y2={topY} stroke="#cbd6e6" strokeWidth={2} />
          <path d={`M ${b.x} ${topY} q 15 3 21 7 q -6 4 -21 7 Z`} fill={lit ? "#5de0e6" : "#8aa0ab"} />
        </g>
      )}
    </>
  );
}

/** A small tree/plant used as a greenhouse ground prop. */
function Tree({ gx, gy, frac, lit }: { gx: number; gy: number; frac: number; lit: boolean }) {
  const b = proj(gx, gy, 0);
  const f = clamp01(frac);
  return (
    <>
      {f < 0.999 && <circle cx={b.x} cy={b.y - 11} r={7} fill="none" stroke={GHOST} strokeWidth={0.8} strokeDasharray="3 3" opacity={0.4} />}
      {f > 0.05 && (
        <g opacity={0.5 + 0.5 * f}>
          <line x1={b.x} y1={b.y} x2={b.x} y2={b.y - 8} stroke="#6b5a44" strokeWidth={2} />
          <circle cx={b.x} cy={b.y - 12} r={6 * Math.max(0.45, f)} fill={lit ? "#7bd08a" : "#4f7d5c"} />
        </g>
      )}
    </>
  );
}

// ————————————————————————————— archetypes (each a distinct silhouette; parts fill it piece by piece) —————————————————————————————

/** Split parts into base (index 0), a scalable run of floors, and the last `crownCount` crown parts. */
function splitParts(parts: number[], crownCount: number) {
  const n = parts.length;
  const cut = Math.max(1, n - crownCount);
  return { base: parts[0] ?? 0, floors: parts.slice(1, cut), crown: parts.slice(cut) };
}

function stackFloors(z0: number, fracs: number[], pal: Pal, thin = false): { nodes: ReactNode[]; topZ: number } {
  const nodes: ReactNode[] = [];
  const count = fracs.length;
  const FH = Math.max(6, Math.min(16, Math.round((thin ? 120 : 84) / Math.max(1, count))));
  let z = z0;
  fracs.forEach((f, k) => {
    const bw = thin ? 1.4 : 2.6;
    const w = bw - (k / Math.max(1, count)) * (thin ? 0.3 : 0.7);
    nodes.push(<g key={`fl${k}`}>{<Box gx={-w / 2} gy={-w / 2} w={w} d={w} z={z} h={FH} pal={pal} frac={f} windows={thin} />}</g>);
    z += FH;
  });
  return { nodes, topZ: z };
}

function groundGlow(id = "ncCyan"): ReactNode {
  const g = proj(0, 0, 0);
  return <ellipse key="glow" cx={g.x} cy={g.y} rx={56} ry={16} fill={`url(#${id})`} opacity={0.32} />;
}

/** Habitat — stacked modules under a cluster of three glass domes. */
function habitat(parts: number[]): ReactNode {
  const { base, floors, crown } = splitParts(parts, 3);
  const lit = parts.every((p) => p >= 0.999);
  const { nodes, topZ } = stackFloors(7, floors, PALS.frostglass);
  const domes: [number, number, number][] = [
    [-0.55, -0.1, 26],
    [0.55, -0.45, 19],
    [0.2, 0.55, 16],
  ];
  return (
    <>
      <PlotPad e={1.9} />
      <Box gx={-1.7} gy={-1.7} w={3.4} d={3.4} z={0} h={7} pal={PALS.rock} frac={base} />
      {nodes}
      {crown.map((f, i) => {
        const [dx, dy, r] = domes[i] ?? domes[0];
        return <g key={`d${i}`}><DomePart gx={dx} gy={dy} zBase={topZ} r={r} grad="url(#ncGlass)" frac={f} lit={lit} /></g>;
      })}
      {lit && groundGlow()}
    </>
  );
}

/** Observatory — a tower topped by a dome and a tilted scope. */
function observatory(parts: number[]): ReactNode {
  const { base, floors, crown } = splitParts(parts, 2);
  const lit = parts.every((p) => p >= 0.999);
  const { nodes, topZ } = stackFloors(7, floors, PALS.iceblue);
  return (
    <>
      <PlotPad e={1.6} />
      <Box gx={-1.4} gy={-1.4} w={2.8} d={2.8} z={0} h={7} pal={PALS.rock} frac={base} />
      {nodes}
      <DomePart gx={0} gy={0} zBase={topZ} r={22} grad="url(#ncGlassWhite)" frac={crown[0] ?? 0} lit={lit} />
      <Scope zBase={topZ + 10} frac={crown[1] ?? 0} lit={lit} />
      {lit && groundGlow()}
    </>
  );
}

/** Civic hall — a colonnade lifting a central dome with a flag. */
function civic(parts: number[]): ReactNode {
  const { base, floors, crown } = splitParts(parts, 2);
  const lit = parts.every((p) => p >= 0.999);
  const { nodes, topZ } = stackFloors(7, floors, PALS.frost);
  const df = clamp01(crown[0] ?? 0);
  return (
    <>
      <PlotPad e={2.1} />
      <Box gx={-1.9} gy={-1.9} w={3.8} d={3.8} z={0} h={7} pal={PALS.rock} frac={base} />
      {nodes}
      {df > 0.02 &&
        [0, 1, 2, 3, 4].map((i) => {
          const X = -0.8 + i * 0.4;
          const b = proj(X, 1.0, topZ);
          const t = proj(X, 1.0, topZ + 16 * Math.max(0.3, df));
          return <line key={`col${i}`} x1={b.x} y1={b.y} x2={t.x} y2={t.y} stroke="#dbe9ee" strokeWidth={4} opacity={0.5 + 0.5 * df} />;
        })}
      <DomePart gx={0} gy={0} zBase={topZ + 16} r={26} grad="url(#ncGlassWhite)" frac={crown[0] ?? 0} lit={lit} />
      <Flag gx={0} gy={0} zBase={topZ + 16} frac={crown[1] ?? 0} lit={lit} />
      {lit && groundGlow()}
    </>
  );
}

/** Greenhouse — a low base under three glass vaults, with trees on the plot. */
function greenhouse(parts: number[]): ReactNode {
  const { base, floors, crown } = splitParts(parts, 3);
  const lit = parts.every((p) => p >= 0.999);
  const { nodes, topZ } = stackFloors(6, floors, PALS.green);
  const prog = parts.reduce((s, p) => s + p, 0) / Math.max(1, parts.length);
  return (
    <>
      <PlotPad e={2.1} />
      <Box gx={-2.0} gy={-1.4} w={4.0} d={2.8} z={0} h={6} pal={PALS.rock} frac={base} />
      {nodes}
      {crown.map((f, i) => (
        <g key={`v${i}`}><Vault gx={-1.7 + i * 1.2} gy={-0.4} zBase={topZ} w={1.1} frac={f} lit={lit} /></g>
      ))}
      <Tree gx={-1.9} gy={1.2} frac={prog} lit={lit} />
      <Tree gx={1.7} gy={1.1} frac={prog} lit={lit} />
      {lit && groundGlow()}
    </>
  );
}

/** Reactor — a containment stack topped by a cylinder tank flanked by fins. */
function reactor(parts: number[]): ReactNode {
  const { base, floors, crown } = splitParts(parts, 3);
  const lit = parts.every((p) => p >= 0.999);
  const { nodes, topZ } = stackFloors(7, floors, PALS.titan);
  return (
    <>
      <PlotPad e={1.7} />
      <Box gx={-1.5} gy={-1.5} w={3.0} d={3.0} z={0} h={7} pal={PALS.titan} frac={base} />
      {nodes}
      <TankPart gx={0} gy={0} zBase={topZ} r={22} h={40} frac={crown[0] ?? 0} lit={lit} />
      <Box gx={-1.75} gy={-0.3} w={0.5} d={1.1} z={topZ} h={24} pal={PALS.slate} frac={crown[1] ?? 0} />
      <Box gx={1.25} gy={-0.3} w={0.5} d={1.1} z={topZ} h={24} pal={PALS.slate} frac={crown[2] ?? 0} />
      {lit && groundGlow("ncHeat")}
    </>
  );
}

/** Spire — a tall, thin, windowed tower with a mast + beacon. */
function spire(parts: number[]): ReactNode {
  const { base, floors, crown } = splitParts(parts, 1);
  const lit = parts.every((p) => p >= 0.999);
  const { nodes, topZ } = stackFloors(7, floors, PALS.frostglass, true);
  const cf = clamp01(crown[0] ?? 0);
  const a = proj(0, 0, topZ + 10);
  const mastTop = a.y - 24 * Math.max(0.3, cf);
  return (
    <>
      <PlotPad e={1.4} />
      <Box gx={-1.2} gy={-1.2} w={2.4} d={2.4} z={0} h={7} pal={PALS.titan} frac={base} />
      {nodes}
      <Box gx={-0.5} gy={-0.5} w={1.0} d={1.0} z={topZ} h={10} pal={PALS.silver} frac={crown[0] ?? 0} />
      {cf > 0.02 && <line x1={a.x} y1={a.y} x2={a.x} y2={mastTop} stroke="#cbd6e6" strokeWidth={2} opacity={0.5 + 0.5 * cf} />}
      {cf >= 0.999 && <circle cx={a.x} cy={mastTop} r={5} fill="url(#ncCyan)" />}
      {lit && groundGlow()}
    </>
  );
}

function drawBuilding(kind: BuildingKind, parts: number[]): ReactNode {
  switch (kind) {
    case "observatory":
      return observatory(parts);
    case "civic":
      return civic(parts);
    case "greenhouse":
      return greenhouse(parts);
    case "reactor":
      return reactor(parts);
    case "spire":
      return spire(parts);
    case "habitat":
    default:
      return habitat(parts);
  }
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
    const { kind } = buildingStyle(sub, i);
    const parts = sub.topics.map((t) => (mounted ? masteryBuckets(concepts[t.slug]).learn / 100 : 0));
    const built = parts.filter((p) => p >= 0.999).length;
    const nextTopic = sub.topics.find((t, idx) => t.hasLesson && parts[idx] < 0.999);
    return { sub, kind, pos: layout[i], parts, built, total: sub.topics.length, nextSlug: nextTopic?.slug };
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
            <linearGradient id="ncGlass" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#d9f2f5" />
              <stop offset="45%" stopColor="#a7d6e2" />
              <stop offset="100%" stopColor="#5a97a8" />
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
