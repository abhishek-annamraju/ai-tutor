"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { CONCEPT_ORDER, getConcept, type ConceptSlug } from "@/lib/concepts";
import { NIVARA_PLOTS, getBuildStage, type NivaraArchetype } from "@/lib/nivara";
import { MASTERY_THRESHOLD, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";
import { useActivePlanet } from "@/lib/planet-store";
import { PlanetBackdrop } from "@/components/ui/PlanetBackdrop";

// The scene now composites over a photoreal Nivara panorama (2000×667) as its base
// layer; the SVG viewBox matches the image so structure and path coordinates map 1:1.
const VIEW_W = 2000;
const VIEW_H = 667;

// Where each concept's structure sits on the ice plain, in the panorama's coordinate
// space. Tuned to the flat mid-band of /nivara/colony.webp, receding left→right toward
// the established colony on the horizon (the learner's destination).
const POS: Record<ConceptSlug, { x: number; y: number; scale: number }> = {
  vectors: { x: 262, y: 500, scale: 0.62 },
  matrices: { x: 404, y: 476, scale: 0.58 },
  "dot-product": { x: 540, y: 458, scale: 0.55 },
  derivatives: { x: 676, y: 472, scale: 0.53 },
  "probability-distributions": { x: 806, y: 446, scale: 0.5 },
  "loss-functions": { x: 930, y: 430, scale: 0.48 },
  "gradient-descent": { x: 1048, y: 440, scale: 0.46 },
  "linear-regression": { x: 1158, y: 422, scale: 0.44 },
  classification: { x: 1258, y: 408, scale: 0.42 },
  overfitting: { x: 1346, y: 414, scale: 0.4 },
  "neural-networks": { x: 1424, y: 400, scale: 0.39 },
  backpropagation: { x: 1494, y: 390, scale: 0.38 },
};

// Local isometric projection (origin at each structure's ground point).
const TW = 28;
const TH = 14;
type P = { x: number; y: number };
function proj(gx: number, gy: number, z: number): P {
  return { x: (gx - gy) * TW, y: (gx + gy) * TH - z };
}
const pts = (a: P[]) => a.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");

type Pal = { top: string; left: string; right: string; ghost: string };
const PALS: Record<string, Pal> = {
  rock: { top: "#3a4c54", left: "#26343b", right: "#18232a", ghost: "#3a4c54" }, // dark structural metal / rock
  slate: { top: "#4a6472", left: "#33505e", right: "#22333d", ghost: "#4a6472" },
  silver: { top: "#dbeef2", left: "#a9bcc2", right: "#71858d", ghost: "#a9bcc2" }, // cool silver
  titan: { top: "#b7c8cd", left: "#8a9aa1", right: "#59696f", ghost: "#8a9aa1" }, // titanium grey
  iceblue: { top: "#9cc7d6", left: "#6ba0b3", right: "#487d90", ghost: "#6ba0b3" },
  frostglass: { top: "#cfeef4", left: "#9fcede", right: "#6aa3b6", ghost: "#9fcede" },
  frost: { top: "#eaf4f7", left: "#c3d8de", right: "#93aab2", ghost: "#c3d8de" },
  green: { top: "#a6d98b", left: "#7bb56a", right: "#5a9c78", ghost: "#78bfa3" },
};

function IsoBox({
  gx,
  gy,
  w,
  d,
  z,
  h,
  pal,
  built,
}: {
  gx: number;
  gy: number;
  w: number;
  d: number;
  z: number;
  h: number;
  pal: Pal;
  built: boolean;
}) {
  const top = z + h;
  const At = proj(gx, gy, top);
  const Bt = proj(gx + w, gy, top);
  const Ct = proj(gx + w, gy + d, top);
  const Dt = proj(gx, gy + d, top);
  const Bb = proj(gx + w, gy, z);
  const Cb = proj(gx + w, gy + d, z);
  const Db = proj(gx, gy + d, z);
  if (!built) {
    return <polygon points={pts([At, Bt, Ct, Dt])} fill="none" stroke={pal.ghost} strokeWidth={1} strokeDasharray="4 4" opacity={0.4} />;
  }
  return (
    <>
      <polygon points={pts([At, Bt, Ct, Dt])} fill={pal.top} stroke="rgba(6,20,32,0.28)" strokeWidth={1} />
      <polygon points={pts([At, Bt, Ct, Dt])} fill="url(#ncSheen)" />
      <polygon points={pts([Dt, Ct, Cb, Db])} fill={pal.left} />
      <polygon points={pts([Dt, Ct, Cb, Db])} fill="url(#ncShadeL)" />
      <polygon points={pts([Bt, Ct, Cb, Bb])} fill={pal.right} />
      <polygon points={pts([Bt, Ct, Cb, Bb])} fill="url(#ncShadeR)" />
      <polyline points={pts([Dt, At, Bt])} fill="none" stroke="#eaf7fa" strokeWidth={1} opacity={0.45} />
    </>
  );
}

function Dome({ gx, gy, zBase, r, grad, lit, glowId = "ncCyan" }: { gx: number; gy: number; zBase: number; r: number; grad: string; lit: boolean; glowId?: string }) {
  const c = proj(gx, gy, zBase);
  const cx = c.x;
  const cy = c.y;
  const ry = r * 0.5;
  const dh = r * 1.05;
  const body = `M ${cx - r} ${cy} C ${cx - r} ${cy - dh * 0.92} ${cx - r * 0.4} ${cy - dh} ${cx} ${cy - dh} C ${cx + r * 0.4} ${cy - dh} ${cx + r} ${cy - dh * 0.92} ${cx + r} ${cy} A ${r} ${ry} 0 0 1 ${cx - r} ${cy} Z`;
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={r} ry={ry} fill="rgba(6,20,32,0.3)" />
      <path d={body} fill={grad} stroke="rgba(11,29,42,0.4)" strokeWidth={1} />
      <ellipse cx={cx - r * 0.34} cy={cy - dh * 0.58} rx={r * 0.22} ry={dh * 0.16} fill="#ffffff" opacity={0.5} />
      {lit && <circle cx={cx} cy={cy - dh * 0.4} r={r * 0.5} fill={`url(#${glowId})`} opacity={0.6} />}
    </>
  );
}

/** A cylinder (drum / tank / reactor) drawn from a local grid center. */
function Cylinder({ gx, gy, zBase, r, h, fill, capFill }: { gx: number; gy: number; zBase: number; r: number; h: number; fill: string; capFill: string }) {
  const c = proj(gx, gy, zBase);
  const cx = c.x;
  const by = c.y;
  const ty = by - h;
  const ry = r * 0.5;
  return (
    <>
      <ellipse cx={cx} cy={by} rx={r} ry={ry} fill="rgba(6,20,32,0.35)" />
      <path d={`M ${cx - r} ${ty} L ${cx - r} ${by} A ${r} ${ry} 0 0 0 ${cx + r} ${by} L ${cx + r} ${ty} A ${r} ${ry} 0 0 1 ${cx - r} ${ty} Z`} fill={fill} />
      <ellipse cx={cx} cy={ty} rx={r} ry={ry} fill={capFill} />
      <line x1={cx - r * 0.5} y1={ty} x2={cx - r * 0.5} y2={by} stroke="#ffffff" strokeWidth={2} opacity={0.35} />
    </>
  );
}

const glow = (cx: number, cy: number, r: number, o: number, id = "ncCyan") => (
  <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} opacity={o} />
);

/** Each archetype draws at its local origin; `stage` (1–3) controls how much is built. */
function drawStructure(archetype: NivaraArchetype, stage: number): ReactNode {
  const lit = stage >= 3;
  switch (archetype) {
    case "habitat":
      return (
        <>
          <IsoBox gx={-1.7} gy={-1.1} w={3.4} d={2.2} z={0} h={9} pal={PALS.rock} built={stage >= 1} />
          <IsoBox gx={-1.4} gy={-0.85} w={2.8} d={1.7} z={9} h={7} pal={PALS.slate} built={stage >= 1} />
          {stage >= 1 && <Dome gx={-0.55} gy={-0.1} zBase={16} r={26} grad="url(#ncGlass)" lit={lit} />}
          {stage >= 2 && <Dome gx={0.55} gy={-0.45} zBase={16} r={19} grad="url(#ncGlassWhite)" lit={lit} />}
          {stage >= 3 && <Dome gx={0.2} gy={0.55} zBase={16} r={16} grad="url(#ncGlass)" lit={lit} />}
        </>
      );
    case "hangar":
      return (
        <>
          <IsoBox gx={-1.9} gy={-1.2} w={3.8} d={2.4} z={0} h={8} pal={PALS.rock} built={stage >= 1} />
          <IsoBox gx={-1.1} gy={-1.0} w={1.7} d={2.0} z={8} h={40} pal={PALS.silver} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={0.6} gy={-0.9} w={1.0} d={1.8} z={8} h={32} pal={PALS.titan} built />}
          {stage >= 2 && <IsoBox gx={-1.75} gy={-0.9} w={0.6} d={1.8} z={8} h={30} pal={PALS.titan} built />}
          {stage >= 2 && <path d={`M ${proj(-0.3, 1.0, 8).x} ${proj(-0.3, 1.0, 8).y} q 0 -22 14 -22 q 14 0 14 22 Z`} fill="#0b1d2a" />}
          {lit && glow(proj(0, 1.0, 8).x + 14, proj(0, 1.0, 8).y - 14, 16, 0.7)}
        </>
      );
    case "observatory":
      return (
        <>
          <IsoBox gx={-1.3} gy={-1.3} w={2.6} d={2.6} z={0} h={9} pal={PALS.rock} built={stage >= 1} />
          <IsoBox gx={-0.6} gy={-0.6} w={1.2} d={1.2} z={9} h={40} pal={PALS.iceblue} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={-0.5} gy={-0.5} w={1.0} d={1.0} z={49} h={30} pal={PALS.silver} built />}
          {stage >= 2 && <Dome gx={0} gy={0} zBase={79} r={22} grad="url(#ncGlassWhite)" lit={lit} />}
          {stage >= 3 && <line x1={proj(0, 0, 79).x} y1={proj(0, 0, 79).y - 22} x2={proj(0, 0, 79).x} y2={proj(0, 0, 79).y - 44} stroke="#cbd6e6" strokeWidth={2} />}
          {stage >= 3 && glow(proj(0, 0, 79).x, proj(0, 0, 79).y - 44, 5, 1)}
        </>
      );
    case "reactor":
      return (
        <>
          <IsoBox gx={-1.3} gy={-1.3} w={2.6} d={2.6} z={0} h={9} pal={PALS.titan} built={stage >= 1} />
          {stage >= 1 && <Cylinder gx={0} gy={0} zBase={9} r={22} h={stage >= 2 ? 54 : 26} fill="url(#ncTank)" capFill="#dfe7f0" />}
          {stage >= 2 && <rect x={proj(0, 0, 9).x - 22} y={proj(0, 0, 9).y - 32} width={44} height={6} fill="#f3b562" opacity={lit ? 1 : 0.55} />}
          {stage >= 3 && glow(proj(0, 0, 9).x, proj(0, 0, 9).y - 30, 26, 0.75, "ncHeat")}
        </>
      );
    case "greenhouse": {
      const vault = (gx: number, gy: number, built: boolean, alive: boolean) => {
        const b = {
          At: proj(gx, gy, 16),
          Bt: proj(gx + 1.4, gy, 16),
          Ct: proj(gx + 1.4, gy + 0.8, 16),
          Dt: proj(gx, gy + 0.8, 16),
        };
        const lR = { x: (b.At.x + b.Dt.x) / 2, y: (b.At.y + b.Dt.y) / 2 - 22 };
        const rR = { x: (b.Bt.x + b.Ct.x) / 2, y: (b.Bt.y + b.Ct.y) / 2 - 22 };
        if (!built) return <polygon points={pts([b.At, b.Bt, b.Ct, b.Dt])} fill="none" stroke={PALS.green.ghost} strokeDasharray="4 4" strokeWidth={1} opacity={0.4} />;
        // Frosted glass until the colony is thriving; green life only shows late.
        const front = alive ? "url(#ncGlassG)" : "url(#ncGlassWhite)";
        const back = alive ? "url(#ncGlassGback)" : "url(#ncGlass)";
        return (
          <>
            <polygon points={pts([lR, rR, b.Bt, b.At])} fill={back} />
            <polygon points={pts([b.At, lR, b.Dt])} fill={back} />
            <polygon points={pts([lR, rR, b.Ct, b.Dt])} fill={front} />
            <polygon points={pts([b.Bt, rR, b.Ct])} fill={front} />
          </>
        );
      };
      return (
        <>
          <IsoBox gx={-2.0} gy={-1.2} w={4.0} d={2.6} z={0} h={16} pal={PALS.rock} built={stage >= 1} />
          {vault(-1.7, -0.9, stage >= 1, stage >= 3)}
          {vault(-1.7, 0.0, stage >= 2, stage >= 3)}
          {vault(0.2, -0.9, stage >= 3, stage >= 3)}
        </>
      );
    }
    case "solar": {
      const panel = (gx: number, gy: number, built: boolean) => {
        const c = proj(gx, gy, 8);
        if (!built) return <ellipse cx={c.x} cy={c.y} rx={16} ry={8} fill="none" stroke="#6aa3b6" strokeDasharray="4 4" opacity={0.4} />;
        const top = { x: c.x, y: c.y - 20 };
        const right = { x: c.x + 18, y: c.y - 8 };
        const bottom = { x: c.x, y: c.y - 2 };
        const left = { x: c.x - 18, y: c.y - 14 };
        return (
          <>
            <line x1={c.x} y1={c.y} x2={c.x} y2={c.y - 10} stroke="#6c7a8c" strokeWidth={3} />
            <polygon points={pts([top, right, bottom, left])} fill="url(#ncPanel)" stroke="rgba(6,20,32,0.5)" strokeWidth={1} />
          </>
        );
      };
      return (
        <>
          <IsoBox gx={-2.0} gy={-1.3} w={4.0} d={2.6} z={0} h={8} pal={PALS.titan} built={stage >= 1} />
          {panel(-1.3, -0.6, stage >= 1)}
          {panel(-0.2, -0.6, stage >= 1)}
          {panel(-1.3, 0.4, stage >= 2)}
          {panel(-0.2, 0.4, stage >= 2)}
          {panel(0.9, -0.1, stage >= 3)}
          {stage >= 1 && <Cylinder gx={1.5} gy={0.8} zBase={8} r={12} h={stage >= 3 ? 34 : 20} fill="url(#ncTank)" capFill="#dfe7f0" />}
        </>
      );
    }
    case "skyscraper": {
      const floors = (p: { gx: number; gy: number; w: number; d: number; z: number; h: number }, n: number) => {
        const out: ReactNode[] = [];
        for (let i = 0; i < n; i++) {
          const f0 = (i + 0.3) / n;
          const f1 = (i + 0.78) / n;
          const q = (fx0: number, fx1: number, fz0: number, fz1: number) =>
            pts([
              proj(p.gx + fx0 * p.w, p.gy + p.d, p.z + fz1 * p.h),
              proj(p.gx + fx1 * p.w, p.gy + p.d, p.z + fz1 * p.h),
              proj(p.gx + fx1 * p.w, p.gy + p.d, p.z + fz0 * p.h),
              proj(p.gx + fx0 * p.w, p.gy + p.d, p.z + fz0 * p.h),
            ]);
          out.push(<polygon key={i} points={q(0.14, 0.86, f0, f1)} fill="#7adcf2" opacity={lit ? 0.6 : 0.28} />);
        }
        return out;
      };
      const t = { gx: -0.55, gy: -0.55, w: 1.1, d: 1.1, z: 8, h: stage >= 3 ? 96 : stage >= 2 ? 60 : 28 };
      return (
        <>
          <IsoBox gx={-1.2} gy={-1.2} w={2.4} d={2.4} z={0} h={8} pal={PALS.titan} built={stage >= 1} />
          <IsoBox {...t} pal={PALS.frostglass} built={stage >= 1} />
          {stage >= 1 && floors(t, stage >= 3 ? 6 : stage >= 2 ? 4 : 2)}
        </>
      );
    }
    case "civic":
      return (
        <>
          <IsoBox gx={-1.7} gy={-1.7} w={3.4} d={3.4} z={0} h={9} pal={PALS.rock} built={stage >= 1} />
          <IsoBox gx={-1.4} gy={-1.4} w={2.8} d={2.8} z={9} h={7} pal={PALS.slate} built={stage >= 1} />
          <IsoBox gx={-1.0} gy={-1.0} w={2.0} d={2.0} z={16} h={34} pal={PALS.frost} built={stage >= 1} />
          {stage >= 2 &&
            [0, 1, 2, 3, 4].map((i) => {
              const X = -0.8 + i * 0.4;
              const b = proj(X, 1.0, 16);
              const tp = proj(X, 1.0, 46);
              return <line key={i} x1={b.x} y1={b.y} x2={tp.x} y2={tp.y} stroke="#dbe9ee" strokeWidth={5} />;
            })}
          {stage >= 2 && <Dome gx={0} gy={0} zBase={50} r={30} grad="url(#ncGlassWhite)" lit={lit} />}
          {stage >= 3 && <line x1={proj(0, 0, 50).x} y1={proj(0, 0, 50).y - 30} x2={proj(0, 0, 50).x} y2={proj(0, 0, 50).y - 52} stroke="#cbd6e6" strokeWidth={2} />}
          {stage >= 3 && <path d={`M ${proj(0, 0, 50).x} ${proj(0, 0, 50).y - 52} q 14 3 22 7 q -8 4 -22 7 Z`} fill="#5de0e6" />}
        </>
      );
    case "hospital":
      return (
        <>
          <IsoBox gx={-1.6} gy={-1.3} w={3.2} d={2.6} z={0} h={9} pal={PALS.titan} built={stage >= 1} />
          <IsoBox gx={-1.0} gy={-0.9} w={1.7} d={1.7} z={9} h={44} pal={PALS.silver} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={0.7} gy={-0.6} w={0.9} d={1.3} z={9} h={30} pal={PALS.titan} built />}
          {stage >= 1 && (
            <>
              <polygon
                points={pts([proj(-0.15, 0.8, 40), proj(0.15, 0.8, 40), proj(0.15, 0.8, 28), proj(-0.15, 0.8, 28)])}
                fill="#e87575"
              />
              <polygon
                points={pts([proj(-0.35, 0.8, 36), proj(0.35, 0.8, 36), proj(0.35, 0.8, 32), proj(-0.35, 0.8, 32)])}
                fill="#e87575"
              />
            </>
          )}
          {stage >= 3 && glow(proj(-0.15, -0.05, 53).x, proj(-0.15, -0.05, 53).y, 16, 0.85, "ncRed")}
        </>
      );
    case "school":
      return (
        <>
          <IsoBox gx={-1.7} gy={-1.3} w={3.4} d={2.6} z={0} h={9} pal={PALS.titan} built={stage >= 1} />
          <IsoBox gx={-1.4} gy={-0.9} w={1.6} d={1.6} z={9} h={30} pal={PALS.frost} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={0.5} gy={-0.7} w={0.5} d={0.5} z={9} h={62} pal={PALS.frost} built />}
          {stage >= 2 && <circle cx={proj(0.5, -0.2, 60).x} cy={proj(0.5, -0.2, 60).y} r={7} fill="#eaf7fa" stroke="#3d91a8" strokeWidth={1.5} />}
          {stage >= 3 && <Dome gx={-0.6} gy={-0.1} zBase={39} r={20} grad="url(#ncGlassWhite)" lit={lit} />}
        </>
      );
    case "arena":
      return (
        <>
          <IsoBox gx={-2.0} gy={-1.6} w={4.0} d={3.2} z={0} h={9} pal={PALS.titan} built={stage >= 1} />
          <IsoBox gx={-1.5} gy={-1.5} w={3.0} d={3.0} z={9} h={22} pal={PALS.iceblue} built={stage >= 1} />
          {stage >= 1 && <Dome gx={0} gy={0} zBase={31} r={stage >= 2 ? 58 : 40} grad="url(#ncGlass)" lit={lit} />}
          {stage >= 3 && glow(proj(0, 0, 31).x, proj(0, 0, 31).y - 46, 42, 0.55, "ncArena")}
        </>
      );
    case "spaceport": {
      const cx = proj(0, 0, 20).x;
      const baseY = proj(0, 0, 20).y;
      const bodyH = stage >= 2 ? 96 : 0;
      const topY = baseY - bodyH;
      return (
        <>
          <IsoBox gx={-1.6} gy={-1.6} w={3.2} d={3.2} z={0} h={12} pal={PALS.rock} built={stage >= 1} />
          <IsoBox gx={-1.2} gy={-1.2} w={2.4} d={2.4} z={12} h={8} pal={PALS.titan} built={stage >= 1} />
          {stage >= 1 &&
            [
              [-0.6, 0.5],
              [-0.9, 0.2],
            ].map((g, i) => {
              const gb = proj(g[0], g[1], 20);
              return <line key={i} x1={gb.x} y1={gb.y} x2={gb.x} y2={gb.y - 118} stroke="#8f9dae" strokeWidth={4} />;
            })}
          {stage >= 2 && (
            <>
              <ellipse cx={cx} cy={baseY} rx={18} ry={7} fill="#8a95a8" />
              <path d={`M ${cx - 18} ${topY} L ${cx - 18} ${baseY} L ${cx + 18} ${baseY} L ${cx + 18} ${topY} Z`} fill="url(#ncRocket)" />
              <ellipse cx={cx} cy={topY} rx={18} ry={7} fill="#eef2f7" />
            </>
          )}
          {stage >= 3 && (
            <>
              <path d={`M ${cx - 18} ${topY} Q ${cx} ${topY - 40} ${cx + 18} ${topY} Z`} fill="#d7dde6" />
              <polygon points={pts([{ x: cx - 18, y: baseY - 4 }, { x: cx - 32, y: baseY + 14 }, { x: cx - 18, y: baseY - 26 }])} fill="#e87575" />
              <polygon points={pts([{ x: cx + 18, y: baseY - 4 }, { x: cx + 32, y: baseY + 14 }, { x: cx + 18, y: baseY - 26 }])} fill="#b85a5a" />
              {glow(cx, baseY + 8, 22, 0.9, "ncHeat")}
            </>
          )}
        </>
      );
    }
    default:
      return null;
  }
}

function FootprintGhost() {
  const d = 1.6;
  return (
    <polygon
      points={pts([proj(-d, -d, 0), proj(d, -d, 0), proj(d, d, 0), proj(-d, d, 0)])}
      fill="rgba(216,238,243,0.05)"
      stroke="rgba(185,223,233,0.5)"
      strokeWidth={1}
      strokeDasharray="5 5"
    />
  );
}

/** Catmull-Rom → cubic-bezier smooth path through the milestone ground points. */
function smoothPath(points: { x: number; y: number }[]): string {
  if (points.length < 2) return "";
  let d = `M ${points[0].x} ${points[0].y}`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[i - 1] ?? points[i];
    const p1 = points[i];
    const p2 = points[i + 1];
    const p3 = points[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

export function NivaraColony({ nextUpSlug }: { nextUpSlug: ConceptSlug }) {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);
  const planet = useActivePlanet();

  const plots = CONCEPT_ORDER.map((slug) => {
    const meta = NIVARA_PLOTS[slug];
    const pos = POS[slug];
    const overall = mounted ? concepts[slug]?.overall ?? 0 : 0;
    const stage = getBuildStage(overall);
    // Merge the archetype/name (from NIVARA_PLOTS) with the panorama coordinates (POS).
    return { slug, plot: { ...meta, ...pos }, overall, stage, concept: getConcept(slug)! };
  });

  const builtCount = plots.filter((p) => p.overall >= MASTERY_THRESHOLD).length;
  const integrity = plots.length ? Math.round((builtCount / plots.length) * 100) : 0;
  const nextIndex = CONCEPT_ORDER.indexOf(nextUpSlug);
  const nextPlot = plots[nextIndex];

  // The journey path threads the plots in curriculum order; the leading stretch
  // (up to and including the current build) lights up as an energized trail.
  const pathPoints = plots.map((p) => ({ x: p.plot.x, y: p.plot.y }));
  const fullPath = smoothPath(pathPoints);
  const litPath = smoothPath(pathPoints.slice(0, Math.max(2, nextIndex + 1)));

  // Draw structures back-to-front (smaller y first).
  const drawOrder = [...plots].sort((a, b) => a.plot.y - b.plot.y);

  return (
    <div className="relative overflow-hidden rounded-2xl border border-border bg-[#05121d]">
      <div className="relative aspect-[2000/667] w-full">
        {/* Photoreal planet base layer (falls back to the planet gradient if no photo yet) */}
        <PlanetBackdrop
          image={planet.colony.image}
          gradient={planet.gradient}
          alt={`The surface of ${planet.name}, with the distant colony on the horizon`}
        />
        {/* Legibility scrim: darken top and bottom so the cards read against bright ice */}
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
            <linearGradient id="ncSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#071522" />
              <stop offset="55%" stopColor="#0b2033" />
              <stop offset="100%" stopColor="#244b60" />
            </linearGradient>
            <linearGradient id="ncGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9ec6d4" />
              <stop offset="100%" stopColor="#dcecef" />
            </linearGradient>
            <radialGradient id="ncAurora" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#5de0e6" stopOpacity="0.16" />
              <stop offset="100%" stopColor="#5de0e6" stopOpacity="0" />
            </radialGradient>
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
            <linearGradient id="ncGlassG" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor="#dff2d6" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#78bfa3" stopOpacity="0.8" />
            </linearGradient>
            <linearGradient id="ncGlassGback" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bfe6b8" stopOpacity="0.6" />
              <stop offset="100%" stopColor="#5a9c78" stopOpacity="0.5" />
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
            <linearGradient id="ncRocket" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#e4e9f0" />
              <stop offset="100%" stopColor="#9aa6ba" />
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
            <radialGradient id="ncRed" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#e87575" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#e87575" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="ncArena" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#7adcf2" stopOpacity="0.85" />
              <stop offset="100%" stopColor="#5de0e6" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* journey path: dim full trail + energized leading stretch */}
          <path d={fullPath} fill="none" stroke="rgba(216,250,255,0.18)" strokeWidth={3} strokeLinecap="round" />
          <path d={litPath} fill="none" stroke="#7adcf2" strokeWidth={3.2} strokeLinecap="round" opacity={0.9} filter="url(#ncPathGlow)" />
          <path
            d={litPath}
            fill="none"
            stroke="#d8faff"
            strokeWidth={1.4}
            strokeLinecap="round"
            strokeDasharray="1 12"
            opacity={0.9}
            className="nivara-flow"
          />

          {/* structures, back to front */}
          {drawOrder.map(({ slug, plot, stage }) => (
            <g key={slug} transform={`translate(${plot.x} ${plot.y}) scale(${plot.scale})`}>
              {stage === 0 ? <FootprintGhost /> : drawStructure(plot.archetype, stage)}
            </g>
          ))}
        </svg>

        {/* interaction overlays */}
        {plots.map(({ slug, plot, stage, overall, concept }) => {
          const isNext = slug === nextUpSlug;
          const done = overall >= MASTERY_THRESHOLD;
          return (
            <Link
              key={slug}
              href={`/learn/${slug}`}
              className="group absolute z-10 flex -translate-x-1/2 -translate-y-full flex-col items-center"
              style={{ left: `${(plot.x / VIEW_W) * 100}%`, top: `${(plot.y / VIEW_H) * 100}%` }}
            >
              <span className="relative">
                {isNext && <span className="absolute inset-0 -m-1 animate-ping rounded-full motion-reduce:animate-none" style={{ background: "rgba(93,224,230,0.5)" }} />}
                <span
                  className="relative grid size-7 place-items-center rounded-full border-2 text-xs font-bold shadow-md transition-transform group-hover:scale-110"
                  style={
                    done
                      ? { borderColor: "#eaf4f7", background: "#78bfa3", color: "#062430" }
                      : isNext
                        ? { borderColor: "#eaf4f7", background: "#5de0e6", color: "#062430" }
                        : stage > 0
                          ? { borderColor: "rgba(234,244,247,0.7)", background: "#33505e", color: "#eaf4f7" }
                          : { borderColor: "rgba(234,244,247,0.4)", background: "rgba(11,29,42,0.8)", color: "rgba(234,244,247,0.5)" }
                  }
                >
                  {done ? "✓" : concept.emoji}
                </span>
              </span>
              <span className="pointer-events-none mt-1 max-w-[110px] rounded-md bg-[#04121d]/80 px-1.5 py-0.5 text-center text-[10px] font-medium leading-tight text-frost opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100" style={{ color: "#eaf4f7" }}>
                {plot.name}
                <span className="block" style={{ color: "#9db6c4" }}>
                  {done ? "operational" : stage > 0 ? `building · ${overall}%` : "unclaimed site"}
                </span>
              </span>
            </Link>
          );
        })}

        {/* systems readout (hidden on phones — the hero already shows the same stats) */}
        <div className="absolute right-3 top-3 z-10 hidden items-center gap-2.5 rounded-xl border border-[#7adcf2]/25 bg-[#091826]/60 px-3 py-2 backdrop-blur sm:flex">
          <div
            className="grid size-9 place-items-center rounded-full text-[10px] font-bold text-frost"
            style={{ background: `conic-gradient(#7adcf2 ${integrity}%, rgba(255,255,255,0.12) 0)` }}
          >
            <span className="grid size-6 place-items-center rounded-full bg-[#0b2033]">{integrity}</span>
          </div>
          <div className="leading-tight">
            <p className="text-sm font-semibold text-frost">
              {builtCount}
              <span className="text-xs text-muted">/{plots.length}</span>
            </p>
            <p className="text-[10px] uppercase tracking-[0.16em] text-muted">systems online</p>
          </div>
        </div>

        {/* Veda companion */}
        {nextPlot && (
          <div className="absolute bottom-3 left-3 z-10 flex max-w-[min(78%,420px)] items-center gap-3 rounded-xl border border-[#7adcf2]/25 bg-[#091826]/60 px-3 py-2.5 backdrop-blur">
            <span className="relative size-8 shrink-0 rounded-full" style={{ background: "radial-gradient(circle at 34% 32%, #eafcff, #7adcf2 42%, #1c6f86 100%)", boxShadow: "0 0 14px rgba(122,220,242,0.6)" }}>
              <span className="nivara-orb absolute inset-[-4px] rounded-full border border-[#7adcf2]/40" />
            </span>
            <div className="leading-snug">
              <p className="text-[10px] uppercase tracking-[0.22em] text-[#7adcf2]">Veda</p>
              <p className="text-xs text-frost sm:text-[13px]">
                {builtCount === plots.length ? (
                  <>Every system is online — <b className="font-semibold text-[#d8faff]">Nivara is alive</b>.</>
                ) : (
                  <>
                    Master <b className="font-semibold text-[#d8faff]">{nextPlot.concept.title}</b> to raise the{" "}
                    <b className="font-semibold text-[#d8faff]">{nextPlot.plot.name}</b>.
                  </>
                )}
              </p>
            </div>
          </div>
        )}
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
