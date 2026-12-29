"use client";

import { type ReactNode, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { STRUCTURE_TRACKS, isComingSoon, subdomainsForTrack, type Subdomain } from "@/lib/topics";
import { buildingLayout, buildingStyle, getActiveArea, type BuildingKind } from "@/lib/nivara";
import { masteryBuckets, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { useActivePlanet } from "@/lib/planet-store";
import { PlanetBackdrop } from "@/components/ui/PlanetBackdrop";
import { Niv } from "@/components/ui/Niv";
import { TUTOR_NAME } from "@/lib/nivara";
import { PROGRAMS, tracksInProgram } from "@/lib/programs";
import { isBiotechTrack } from "@/lib/biotech/topics";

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
};

// Dashed outline + translucent fill for the always-drawn ghost silhouette, so an unbuilt building still
// reads as its archetype (dome cluster, reactor, spire…) over the bright panorama — never a bare slab.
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

/** An isometric box: dashed translucent ghost at frac≈0, height/opacity growing with frac, detailed when solid. */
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
        {windows && f >= 0.999 && <rect x={fcx - 2.5} y={fcy - 3} width={5} height={6} rx={1} fill="#7adcf2" opacity={0.9} />}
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

/** A glass dome. */
function Dome({ gx, gy, zBase, r, grad, frac, lit }: { gx: number; gy: number; zBase: number; r: number; grad: string; frac: number; lit: boolean }) {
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
          const rr = r * Math.max(0.45, f);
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

/** A cylinder tank / drum. */
function Tank({ gx, gy, zBase, r, h, frac, lit, glowId = "ncCyan" }: { gx: number; gy: number; zBase: number; r: number; h: number; frac: number; lit: boolean; glowId?: string }) {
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
              {lit && <circle cx={cx} cy={ty} r={r * 0.7} fill={`url(#${glowId})`} opacity={0.7} />}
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
  const len = 30;
  const ang = -0.7;
  const f = clamp01(frac);
  const x2 = x1 + Math.cos(ang) * len * Math.max(0.3, f);
  const y2 = y1 + Math.sin(ang) * len * Math.max(0.3, f);
  return (
    <>
      {f < 0.999 && <line x1={x1} y1={y1} x2={x1 + Math.cos(ang) * len} y2={y1 + Math.sin(ang) * len} stroke={GHOST} strokeWidth={1} strokeDasharray="3 3" opacity={0.6} />}
      {f > 0.02 && (
        <g opacity={0.55 + 0.45 * f}>
          <line x1={x1} y1={y1} x2={x2} y2={y2} stroke="#cbd6e6" strokeWidth={6} strokeLinecap="round" />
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
  const H = 38;
  const topY = b.y - H * Math.max(0.3, f);
  return (
    <>
      {f < 0.999 && <line x1={b.x} y1={b.y} x2={b.x} y2={b.y - H} stroke={GHOST} strokeWidth={0.8} strokeDasharray="3 3" opacity={0.6} />}
      {f > 0.02 && (
        <g opacity={0.55 + 0.45 * f}>
          <line x1={b.x} y1={b.y} x2={b.x} y2={topY} stroke="#cbd6e6" strokeWidth={2} />
          <path d={`M ${b.x} ${topY} q 16 3 22 7 q -6 4 -22 7 Z`} fill={lit ? "#5de0e6" : "#8aa0ab"} />
        </g>
      )}
    </>
  );
}

/** A tilted solar panel on a short post. */
function Panel({ gx, gy, frac }: { gx: number; gy: number; frac: number }) {
  const c = proj(gx, gy, 8);
  const f = clamp01(frac);
  const top = { x: c.x, y: c.y - 20 };
  const right = { x: c.x + 18, y: c.y - 8 };
  const bottom = { x: c.x, y: c.y - 2 };
  const left = { x: c.x - 18, y: c.y - 14 };
  return (
    <>
      {f < 0.999 && <polygon points={pts([top, right, bottom, left])} fill={GHOST_FILL} stroke={GHOST} strokeWidth={0.8} strokeDasharray="3 3" opacity={0.7} />}
      {f > 0.02 && (
        <g opacity={0.55 + 0.45 * f}>
          <line x1={c.x} y1={c.y} x2={c.x} y2={c.y - 10} stroke="#6c7a8c" strokeWidth={3} />
          <polygon points={pts([top, right, bottom, left])} fill="url(#ncPanel)" stroke="rgba(6,20,32,0.5)" strokeWidth={1} />
        </g>
      )}
    </>
  );
}

function groundGlow(id = "ncCyan"): ReactNode {
  const g = proj(0, 0, 0);
  return <ellipse key="glow" cx={g.x} cy={g.y} rx={58} ry={17} fill={`url(#${id})`} opacity={0.32} />;
}

// ————————————————————————————— rich archetypes (parts fill each real structure piece by piece) —————————————————————————————

/** Habitat — a module block crowned by a growing cluster of glass domes (+ a few pods). */
function habitat(parts: number[]): ReactNode {
  const lit = parts.every((p) => p >= 0.999);
  const base = parts[0] ?? 0;
  const block = parts[1] ?? 0;
  const rest = parts.slice(2);
  const domeCount = Math.min(6, rest.length);
  const spots: [number, number, number][] = [
    [-0.55, -0.1, 26],
    [0.55, -0.45, 20],
    [0.15, 0.5, 17],
    [-1.0, 0.45, 15],
    [1.05, 0.3, 14],
    [-0.15, -0.65, 13],
  ];
  const pods: [number, number][] = [
    [-1.5, -0.4],
    [1.4, -0.6],
    [-1.3, 1.0],
    [1.3, 1.0],
    [0.0, 1.1],
    [-0.7, -1.1],
    [0.8, -1.1],
  ];
  return (
    <>
      <PlotPad e={1.9} />
      <Box gx={-1.7} gy={-1.1} w={3.4} d={2.2} z={0} h={9} pal={PALS.rock} frac={base} />
      <Box gx={-1.4} gy={-0.85} w={2.8} d={1.7} z={9} h={7} pal={PALS.slate} frac={block} />
      {rest.map((f, i) =>
        i < domeCount ? (
          <g key={`d${i}`}>
            <Dome gx={spots[i][0]} gy={spots[i][1]} zBase={16} r={spots[i][2]} grad={i % 2 ? "url(#ncGlassWhite)" : "url(#ncGlass)"} frac={f} lit={lit} />
          </g>
        ) : (
          <g key={`pod${i}`}>
            <Box gx={pods[i - domeCount]?.[0] ?? -1.4} gy={pods[i - domeCount]?.[1] ?? 1.0} w={0.6} d={0.6} z={9} h={7} pal={PALS.silver} frac={f} />
          </g>
        )
      )}
      {lit && groundGlow()}
    </>
  );
}

/** Observatory — a tower rising to a dome and a tilted scope. */
function observatory(parts: number[]): ReactNode {
  const n = parts.length;
  const lit = parts.every((p) => p >= 0.999);
  const base = parts[0] ?? 0;
  const towers = parts.slice(1, Math.max(1, n - 2));
  const domeP = parts[n - 2] ?? 0;
  const scopeP = parts[n - 1] ?? 0;
  const seg = Math.max(12, Math.min(24, Math.round(72 / Math.max(1, towers.length))));
  let z = 9;
  const towerNodes = towers.map((f, k) => {
    const w = 1.3 - (k / Math.max(1, towers.length)) * 0.35;
    const node = (
      <g key={`t${k}`}>
        <Box gx={-w / 2} gy={-w / 2} w={w} d={w} z={z} h={seg} pal={k % 2 ? PALS.silver : PALS.iceblue} frac={f} />
      </g>
    );
    z += seg;
    return node;
  });
  return (
    <>
      <PlotPad e={1.5} />
      <Box gx={-1.3} gy={-1.3} w={2.6} d={2.6} z={0} h={9} pal={PALS.rock} frac={base} />
      {towerNodes}
      <Dome gx={0} gy={0} zBase={z} r={22} grad="url(#ncGlassWhite)" frac={domeP} lit={lit} />
      <Scope zBase={z + 8} frac={scopeP} lit={lit} />
      {lit && groundGlow()}
    </>
  );
}

/** Civic hall — stacked tiers, a colonnade, a central dome and a flag. */
function civic(parts: number[]): ReactNode {
  const n = parts.length;
  const lit = parts.every((p) => p >= 0.999);
  const base = parts[0] ?? 0;
  const body = parts.slice(1, Math.max(1, n - 3));
  const colP = clamp01(parts[n - 3] ?? 0);
  const domeP = parts[n - 2] ?? 0;
  const flagP = parts[n - 1] ?? 0;
  const seg = Math.max(8, Math.min(16, Math.round(58 / Math.max(1, body.length))));
  let z = 9;
  const tierNodes = body.map((f, k) => {
    const w = 2.8 - (k / Math.max(1, body.length)) * 1.0;
    const node = (
      <g key={`c${k}`}>
        <Box gx={-w / 2} gy={-w / 2} w={w} d={w} z={z} h={seg} pal={k % 2 ? PALS.slate : PALS.frost} frac={f} />
      </g>
    );
    z += seg;
    return node;
  });
  return (
    <>
      <PlotPad e={2.1} />
      <Box gx={-1.7} gy={-1.7} w={3.4} d={3.4} z={0} h={9} pal={PALS.rock} frac={base} />
      {tierNodes}
      {colP > 0.02
        ? [0, 1, 2, 3, 4].map((i) => {
            const X = -0.8 + i * 0.4;
            const b = proj(X, 1.0, z);
            const t = proj(X, 1.0, z + 16 * Math.max(0.3, colP));
            return <line key={`col${i}`} x1={b.x} y1={b.y} x2={t.x} y2={t.y} stroke="#dbe9ee" strokeWidth={5} opacity={0.5 + 0.5 * colP} />;
          })
        : gline(proj(-0.8, 1.0, z), proj(0.8, 1.0, z), 0.5)}
      <Dome gx={0} gy={0} zBase={z + 16} r={30} grad="url(#ncGlassWhite)" frac={domeP} lit={lit} />
      <Flag gx={0} gy={0} zBase={z + 16} frac={flagP} lit={lit} />
      {lit && groundGlow()}
    </>
  );
}

/** Solar farm — a field of panels growing across the plot, plus a storage tank. */
function solar(parts: number[]): ReactNode {
  const n = parts.length;
  const lit = parts.every((p) => p >= 0.999);
  const base = parts[0] ?? 0;
  const tankP = parts[n - 1] ?? 0;
  const panels = parts.slice(1, Math.max(1, n - 1));
  const cols = Math.max(2, Math.ceil(Math.sqrt(panels.length)));
  return (
    <>
      <PlotPad e={2.1} />
      <Box gx={-2.0} gy={-1.3} w={4.0} d={2.6} z={0} h={8} pal={PALS.titan} frac={base} />
      {panels.map((f, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        return (
          <g key={`p${i}`}>
            <Panel gx={-1.4 + c * 0.95} gy={-0.7 + r * 0.8} frac={f} />
          </g>
        );
      })}
      <Tank gx={1.7} gy={1.0} zBase={8} r={12} h={30} frac={tankP} lit={lit} />
      {lit && groundGlow()}
    </>
  );
}

/** Reactor — containment modules ringing a tall glowing tank and a coolant drum. */
function reactor(parts: number[]): ReactNode {
  const n = parts.length;
  const lit = parts.every((p) => p >= 0.999);
  const base = parts[0] ?? 0;
  const mods = parts.slice(1, Math.max(1, n - 2));
  const tankP = parts[n - 2] ?? 0;
  const drumP = parts[n - 1] ?? 0;
  const spots: [number, number][] = [
    [-1.5, -0.35],
    [-1.5, 0.85],
    [-0.35, 1.1],
    [-0.35, -1.5],
    [0.9, -1.4],
    [-1.4, -1.4],
    [1.0, 1.0],
    [0.4, -0.4],
  ];
  return (
    <>
      <PlotPad e={1.8} />
      <Box gx={-1.6} gy={-1.6} w={3.2} d={3.2} z={0} h={9} pal={PALS.titan} frac={base} />
      {mods.map((f, i) => (
        <g key={`m${i}`}>
          <Box gx={spots[i]?.[0] ?? -1.4 + (i % 3) * 0.9} gy={spots[i]?.[1] ?? 1.0} w={0.7} d={0.7} z={9} h={16} pal={PALS.slate} frac={f} />
        </g>
      ))}
      <Tank gx={0} gy={0} zBase={9} r={22} h={50} frac={tankP} lit={lit} glowId="ncHeat" />
      <Tank gx={1.35} gy={0.9} zBase={9} r={11} h={26} frac={drumP} lit={lit} glowId="ncHeat" />
      {lit && groundGlow("ncHeat")}
    </>
  );
}

/** Skyscraper — a glass spire whose windowed floors light up one per topic. */
function skyscraper(parts: number[]): ReactNode {
  const lit = parts.every((p) => p >= 0.999);
  const base = parts[0] ?? 0;
  const floors = parts.slice(1);
  const FH = Math.max(5, Math.min(12, Math.round(120 / Math.max(1, floors.length))));
  const w = 1.3;
  let z = 8;
  const floorNodes = floors.map((f, k) => {
    const node = (
      <g key={`fl${k}`}>
        <Box gx={-w / 2} gy={-w / 2} w={w} d={w} z={z} h={FH} pal={PALS.frostglass} frac={f} windows />
      </g>
    );
    z += FH;
    return node;
  });
  const a = proj(0, 0, z);
  return (
    <>
      <PlotPad e={1.4} />
      <Box gx={-1.2} gy={-1.2} w={2.4} d={2.4} z={0} h={8} pal={PALS.titan} frac={base} />
      {floorNodes}
      {lit && (
        <>
          <line x1={a.x} y1={a.y} x2={a.x} y2={a.y - 22} stroke="#cbd6e6" strokeWidth={2} />
          <circle cx={a.x} cy={a.y - 22} r={5} fill="url(#ncCyan)" />
          {groundGlow()}
        </>
      )}
    </>
  );
}

function drawBuilding(kind: BuildingKind, parts: number[]): ReactNode {
  switch (kind) {
    case "observatory":
      return observatory(parts);
    case "civic":
      return civic(parts);
    case "solar":
      return solar(parts);
    case "reactor":
      return reactor(parts);
    case "skyscraper":
      return skyscraper(parts);
    case "habitat":
    default:
      return habitat(parts);
  }
}

/**
 * The apex height (scene units above the ground anchor) of a building's ghost silhouette, so the marker
 * label can float just above the structure. Mirrors the height math in the builder functions above
 * (observatory / civic / skyscraper grow with topic count; habitat / solar / reactor are ~constant), so
 * keep this in sync if those change.
 */
function apexZ(kind: BuildingKind, n: number): number {
  const clampN = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  switch (kind) {
    case "observatory": {
      const towers = Math.max(1, n - 3);
      const seg = clampN(Math.round(72 / towers), 12, 24);
      return 9 + towers * seg + 22; // + dome radius
    }
    case "civic": {
      const body = Math.max(1, n - 4);
      const seg = clampN(Math.round(58 / body), 8, 16);
      return 9 + body * seg + 54; // + dome (z+16, r30) & flag (z+16, h38)
    }
    case "skyscraper": {
      const floors = Math.max(1, n - 1);
      const fh = clampN(Math.round(120 / floors), 5, 12);
      return 8 + floors * fh + 22; // + spire/antenna
    }
    case "reactor":
      return 59; // tank h50 on zBase 9
    case "habitat":
      return 42; // domes at zBase 16 + max radius 26
    case "solar":
    default:
      return 38; // tank h30 on zBase 8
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
  label: string;
  pos: { x: number; y: number; scale: number };
  parts: number[];
  built: number;
  total: number;
  nextSlug?: string;
  /** topics with a written lesson — the parts that can be raised today */
  ready: number;
  soon: boolean;
};

/**
 * The "Current area" control in the colony's top-left. Shows the active track and, when more than one
 * track is activated, lets the learner switch which area the colony scene renders — a dropdown listbox.
 */
function AreaSwitcher({ area, onPick }: { area: string; onPick: (track: string) => void }) {
  const tracks = [...STRUCTURE_TRACKS];
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const glass = "rounded-lg border border-[#7adcf2]/25 bg-[#091826]/85 backdrop-blur";

  // Only one activated track: keep the plain, non-interactive label.
  if (tracks.length < 2) {
    return (
      <div className={`absolute left-3 top-3 z-10 ${glass} px-2.5 py-1.5`}>
        <p className="text-[10px] uppercase tracking-[0.18em] text-[#7adcf2]">Current area</p>
        <p className="text-xs font-semibold text-frost sm:text-sm">{area}</p>
      </div>
    );
  }

  return (
    <div ref={ref} className={`absolute left-3 top-3 ${open ? "z-30" : "z-10"}`}>
      <button
        type="button"
        data-tour="colony-area"
        onClick={() => setOpen((o) => !o)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Current area: ${area}. Change area`}
        className={`flex items-center gap-2 ${glass} px-2.5 py-1.5 text-left transition-colors hover:border-[#7adcf2]/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#7adcf2]/70`}
      >
        <span>
          <span className="block text-[10px] uppercase tracking-[0.18em] text-[#7adcf2]">Current area</span>
          <span className="block text-xs font-semibold text-frost sm:text-sm">{area}</span>
        </span>
        <svg
          viewBox="0 0 12 12"
          aria-hidden="true"
          className={`size-3 shrink-0 text-[#7adcf2] transition-transform ${open ? "rotate-180" : ""}`}
        >
          <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth={1.4} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          aria-label="Choose area"
          ref={(list) => {
            // Open at the current track — the list is long.
            const on = list?.querySelector<HTMLElement>('[aria-selected="true"]');
            if (list && on) list.scrollTop = on.offsetTop - list.clientHeight / 2;
          }}
          className={`absolute left-0 top-[calc(100%+6px)] max-h-[150px] lg:max-h-[250px] w-[min(78vw,300px)] overflow-y-auto overscroll-contain ${glass} py-1 shadow-lg`}
        >
          {PROGRAMS.map((program) => (
            <div key={program.id} role="group" aria-label={program.name}>
              <p aria-hidden="true" className="sticky top-0 bg-[#091826] px-2.5 py-1.5 text-[11px] font-semibold text-[#7adcf2]">{program.name}</p>
              {tracksInProgram(program.id).map((track) => {
                const on = track === area;
                return (
                  <button
                    key={track}
                    type="button"
                    role="option"
                    aria-selected={on}
                    onClick={() => {
                      onPick(track);
                      setOpen(false);
                    }}
                    className={`flex w-full items-center gap-2 px-2.5 py-1.5 text-left text-xs transition-colors focus:outline-none focus-visible:bg-[#7adcf2]/15 ${
                      on ? "text-frost" : "text-[#b9d4de] hover:bg-[#7adcf2]/10 hover:text-frost"
                    }`}
                  >
                    <svg viewBox="0 0 12 12" aria-hidden="true" className={`size-3 shrink-0 ${on ? "text-[#7adcf2]" : "text-transparent"}`}>
                      <path d="M2.5 6.5 5 9l4.5-5.5" fill="none" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                    <span className="font-semibold">{track}</span>
                  </button>
                );
              })}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export function NivaraColony({ justBuilt }: { justBuilt?: string } = {}) {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const lastSlug = useMasteryStore((s) => s.lastConceptSlug);
  const planet = useActivePlanet();

  // The area follows the last-visited topic by default; a manual pick (via the switcher) overrides it
  // for this Home visit. Navigating to a /learn page remounts the panel and clears the pick, so opening
  // a topic still sets the persistent last-visited area.
  const [picked, setPicked] = useState<string | null>(null);
  const area = picked ?? getActiveArea(mounted ? lastSlug : undefined);
  const subs = subdomainsForTrack(area);
  const layout = buildingLayout(subs.length);

  const buildings: BuildingData[] = subs.map((sub, i) => {
    const { kind, label } = buildingStyle(sub, i);
    const parts = sub.topics.map((t) => (mounted ? masteryBuckets(concepts[t.slug]).learn / 100 : 0));
    const built = parts.filter((p) => p >= 0.999).length;
    const nextTopic = sub.topics.find((t, idx) => t.hasLesson && parts[idx] < 0.999);
    return { sub, kind, label, pos: layout[i], parts, built, total: sub.topics.length, nextSlug: nextTopic?.slug, ready: sub.topics.filter((t) => t.hasLesson).length, soon: isComingSoon(sub) };
  });

  // Only parts with a written lesson count toward the area's "parts online" readout.
  const totalParts = buildings.reduce((s, b) => s + b.ready, 0);
  const builtParts = buildings.reduce((s, b) => s + b.built, 0);
  const integrity = totalParts ? Math.round((builtParts / totalParts) * 100) : 0;

  // The next building to work on: the first with a lesson still to do (drives the ping + Niv's hint).
  const nextIdx = buildings.findIndex((b) => b.nextSlug);
  const nextBuilding = nextIdx >= 0 ? buildings[nextIdx] : undefined;

  // The building whose part was just raised (learner arrived here right after "Mark as understood").
  const builtBuilding = justBuilt ? buildings.find((b) => b.sub.topics.some((t) => t.slug === justBuilt)) : undefined;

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
              <linearGradient id="ncPanel" x1="0" y1="0" x2="0.5" y2="1">
                <stop offset="0%" stopColor="#bfe0e9" />
                <stop offset="100%" stopColor="#285b70" />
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
            const href = b.nextSlug ? `/learn/${b.nextSlug}` : isBiotechTrack(area) ? "/biotech" : "/library";
            const place = {
              left: `${(b.pos.x / VIEW_W) * 100}%`,
              // Anchor above the structure's own apex (not its ground point) so the label clears the
              // building whatever its archetype/height. +6 scene units of breathing room.
              top: `${((b.pos.y - (apexZ(b.kind, b.total) * b.pos.scale + 6)) / VIEW_H) * 100}%`,
            };
            const marker = (
              <>
                <span className="relative">
                  {isNext && <span className="absolute inset-0 -m-1 animate-ping rounded-full motion-reduce:animate-none" style={{ background: "rgba(93,224,230,0.5)" }} />}
                  <span
                    className="relative grid h-6 min-w-[2.4rem] place-items-center rounded-full border-2 px-1.5 text-[11px] font-bold shadow-md transition-transform group-hover:scale-110"
                    style={
                      b.soon
                        ? { borderColor: "rgba(234,244,247,0.35)", background: "rgba(11,29,42,0.85)", color: "rgba(234,244,247,0.7)" }
                        : done
                          ? { borderColor: "#eaf4f7", background: "#78bfa3", color: "#062430" }
                          : isNext
                            ? { borderColor: "#eaf4f7", background: "#5de0e6", color: "#062430" }
                            : b.built > 0
                              ? { borderColor: "rgba(234,244,247,0.7)", background: "#33505e", color: "#eaf4f7" }
                              : { borderColor: "rgba(234,244,247,0.4)", background: "rgba(11,29,42,0.8)", color: "rgba(234,244,247,0.6)" }
                    }
                  >
                    {b.soon ? "Soon" : done ? "✓ done" : `${b.built}/${b.total}`}
                  </span>
                </span>
                {/* Always-visible label naming what the structure is (the subdomain + its archetype). */}
                <span className="pointer-events-none mt-1 max-w-[150px] rounded-md border border-[#7adcf2]/25 bg-[#04121d]/85 px-2 py-0.5 text-center leading-tight shadow-sm backdrop-blur-sm">
                  <span className="block text-[11px] font-semibold text-frost">{b.sub.name}</span>
                  <span className="block text-[9px] uppercase tracking-[0.12em] text-[#8fb6c6]">{b.soon ? "Coming soon" : b.label}</span>
                </span>
              </>
            );
            const cls = "group absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center";
            // Nothing to open yet, so a "coming soon" building isn't a link.
            return b.soon ? (
              <div key={b.sub.slug} className={cls} style={place}>{marker}</div>
            ) : (
              <Link key={b.sub.slug} href={href} className={cls} style={place}>{marker}</Link>
            );
          })}

          {/* area switcher */}
          <AreaSwitcher area={area} onPick={setPicked} />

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

          {/* Niv companion */}
          <div className="absolute bottom-3 left-3 z-10 flex max-w-[min(78%,440px)] items-center gap-3 rounded-xl border border-[#7adcf2]/25 bg-[#091826]/60 px-3 py-2.5 backdrop-blur">
            <Niv emotion={builtBuilding ? "celebrate" : "greeting"} size={60} className="shrink-0" />
            <div className="leading-snug">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#7adcf2]">{TUTOR_NAME}</p>
              <p className="text-xs text-frost sm:text-[13px]">
                {builtBuilding ? (
                  <>
                    🎉 A new part of <b className="font-semibold text-[#d8faff]">{builtBuilding.sub.name}</b> just rose — {builtBuilding.built}/{builtBuilding.total} parts online.{" "}
                    {nextBuilding && nextBuilding.sub.slug !== builtBuilding.sub.slug ? (
                      <>Next up: <b className="font-semibold text-[#d8faff]">{nextBuilding.sub.name}</b>.</>
                    ) : builtBuilding.built < builtBuilding.total ? (
                      <>Finish another topic to raise more.</>
                    ) : (
                      <>This structure is complete!</>
                    )}
                  </>
                ) : nextBuilding ? (
                  <>
                    Finish a topic in <b className="font-semibold text-[#d8faff]">{nextBuilding.sub.name}</b> to raise the next part of its structure.
                  </>
                ) : buildings.some((b) => b.ready < b.total) ? (
                  <>You&apos;ve finished every lesson written so far in <b className="font-semibold text-[#d8faff]">{area}</b>. More are coming.</>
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
