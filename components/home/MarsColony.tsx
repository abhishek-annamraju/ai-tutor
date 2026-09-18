"use client";

import { type ReactNode } from "react";
import Link from "next/link";
import { CONCEPT_ORDER, getConcept, type ConceptSlug } from "@/lib/concepts";
import { MARS_PLOTS, getBuildStage, type MarsArchetype } from "@/lib/mars";
import { MASTERY_THRESHOLD, useMasteryStore } from "@/lib/mastery";
import { useHasMounted } from "@/lib/useHasMounted";

const VIEW_W = 1200;
const VIEW_H = 560;
const HORIZON = 172;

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
  rust: { top: "#c9764f", left: "#a85a38", right: "#833f24", ghost: "#a85a38" },
  sand: { top: "#f2cf8f", left: "#e0b26a", right: "#bd8c43", ghost: "#e0b26a" },
  steel: { top: "#e0e7ef", left: "#aab6c4", right: "#7f8ea0", ghost: "#aab6c4" },
  steel2: { top: "#c7d2e0", left: "#96a4b6", right: "#6c7a8c", ghost: "#96a4b6" },
  violet: { top: "#cdb9f7", left: "#9a7ad9", right: "#7c5ec2", ghost: "#9a7ad9" },
  glassblue: { top: "#bfe0ff", left: "#7fb0e0", right: "#4f7fc0", ghost: "#7fb0e0" },
  marble: { top: "#f4ecdc", left: "#d8c9ad", right: "#b39c78", ghost: "#d8c9ad" },
  warm: { top: "#f5c9a0", left: "#e0a06a", right: "#bd7a3e", ghost: "#e0a06a" },
  rose: { top: "#e79aa6", left: "#c76b7a", right: "#a5546a", ghost: "#c76b7a" },
  teal: { top: "#7fd8c6", left: "#4fb3a0", right: "#39897b", ghost: "#4fb3a0" },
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
      <polygon points={pts([At, Bt, Ct, Dt])} fill={pal.top} stroke="rgba(0,0,0,0.16)" strokeWidth={1} />
      <polygon points={pts([At, Bt, Ct, Dt])} fill="url(#mcSheen)" />
      <polygon points={pts([Dt, Ct, Cb, Db])} fill={pal.left} />
      <polygon points={pts([Dt, Ct, Cb, Db])} fill="url(#mcShadeL)" />
      <polygon points={pts([Bt, Ct, Cb, Bb])} fill={pal.right} />
      <polygon points={pts([Bt, Ct, Cb, Bb])} fill="url(#mcShadeR)" />
      <polyline points={pts([Dt, At, Bt])} fill="none" stroke="#fff6ea" strokeWidth={1} opacity={0.4} />
    </>
  );
}

function Dome({ gx, gy, zBase, r, grad, lit }: { gx: number; gy: number; zBase: number; r: number; grad: string; lit: boolean }) {
  const c = proj(gx, gy, zBase);
  const cx = c.x;
  const cy = c.y;
  const ry = r * 0.5;
  const dh = r * 1.05;
  const body = `M ${cx - r} ${cy} C ${cx - r} ${cy - dh * 0.92} ${cx - r * 0.4} ${cy - dh} ${cx} ${cy - dh} C ${cx + r * 0.4} ${cy - dh} ${cx + r} ${cy - dh * 0.92} ${cx + r} ${cy} A ${r} ${ry} 0 0 1 ${cx - r} ${cy} Z`;
  return (
    <>
      <ellipse cx={cx} cy={cy} rx={r} ry={ry} fill="rgba(20,12,26,0.3)" />
      <path d={body} fill={grad} stroke="rgba(30,20,40,0.4)" strokeWidth={1} />
      <ellipse cx={cx - r * 0.34} cy={cy - dh * 0.58} rx={r * 0.22} ry={dh * 0.16} fill="#ffffff" opacity={0.5} />
      {lit && <circle cx={cx} cy={cy - dh * 0.4} r={r * 0.5} fill="url(#mcWin)" opacity={0.55} />}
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
      <ellipse cx={cx} cy={by} rx={r} ry={ry} fill="rgba(20,12,26,0.35)" />
      <path d={`M ${cx - r} ${ty} L ${cx - r} ${by} A ${r} ${ry} 0 0 0 ${cx + r} ${by} L ${cx + r} ${ty} A ${r} ${ry} 0 0 1 ${cx - r} ${ty} Z`} fill={fill} />
      <ellipse cx={cx} cy={ty} rx={r} ry={ry} fill={capFill} />
      <line x1={cx - r * 0.5} y1={ty} x2={cx - r * 0.5} y2={by} stroke="#ffffff" strokeWidth={2} opacity={0.35} />
    </>
  );
}

const glow = (cx: number, cy: number, r: number, o: number, id = "mcWin") => (
  <circle cx={cx} cy={cy} r={r} fill={`url(#${id})`} opacity={o} />
);

/** Each archetype draws at its local origin; `stage` (1–3) controls how much is built. */
function drawStructure(archetype: MarsArchetype, stage: number): ReactNode {
  const lit = stage >= 3;
  switch (archetype) {
    case "habitat":
      return (
        <>
          <IsoBox gx={-1.7} gy={-1.1} w={3.4} d={2.2} z={0} h={9} pal={PALS.rust} built={stage >= 1} />
          <IsoBox gx={-1.4} gy={-0.85} w={2.8} d={1.7} z={9} h={7} pal={PALS.sand} built={stage >= 1} />
          {stage >= 1 && <Dome gx={-0.55} gy={-0.1} zBase={16} r={26} grad="url(#mcGlassTeal)" lit={lit} />}
          {stage >= 2 && <Dome gx={0.55} gy={-0.45} zBase={16} r={19} grad="url(#mcGlassWhite)" lit={lit} />}
          {stage >= 3 && <Dome gx={0.2} gy={0.55} zBase={16} r={16} grad="url(#mcGlassTeal)" lit={lit} />}
        </>
      );
    case "hangar":
      return (
        <>
          <IsoBox gx={-1.9} gy={-1.2} w={3.8} d={2.4} z={0} h={8} pal={PALS.rust} built={stage >= 1} />
          <IsoBox gx={-1.1} gy={-1.0} w={1.7} d={2.0} z={8} h={40} pal={PALS.steel} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={0.6} gy={-0.9} w={1.0} d={1.8} z={8} h={32} pal={PALS.steel2} built />}
          {stage >= 2 && <IsoBox gx={-1.75} gy={-0.9} w={0.6} d={1.8} z={8} h={30} pal={PALS.steel2} built />}
          {stage >= 2 && <path d={`M ${proj(-0.3, 1.0, 8).x} ${proj(-0.3, 1.0, 8).y} q 0 -22 14 -22 q 14 0 14 22 Z`} fill="#160f22" />}
          {lit && glow(proj(0, 1.0, 8).x + 14, proj(0, 1.0, 8).y - 14, 16, 0.7)}
        </>
      );
    case "observatory":
      return (
        <>
          <IsoBox gx={-1.3} gy={-1.3} w={2.6} d={2.6} z={0} h={9} pal={PALS.rust} built={stage >= 1} />
          <IsoBox gx={-0.6} gy={-0.6} w={1.2} d={1.2} z={9} h={40} pal={PALS.violet} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={-0.5} gy={-0.5} w={1.0} d={1.0} z={49} h={30} pal={PALS.steel} built />}
          {stage >= 2 && <Dome gx={0} gy={0} zBase={79} r={22} grad="url(#mcGlassWhite)" lit={lit} />}
          {stage >= 3 && <line x1={proj(0, 0, 79).x} y1={proj(0, 0, 79).y - 22} x2={proj(0, 0, 79).x} y2={proj(0, 0, 79).y - 44} stroke="#cbd6e6" strokeWidth={2} />}
          {stage >= 3 && glow(proj(0, 0, 79).x, proj(0, 0, 79).y - 44, 5, 1)}
        </>
      );
    case "reactor":
      return (
        <>
          <IsoBox gx={-1.3} gy={-1.3} w={2.6} d={2.6} z={0} h={9} pal={PALS.steel2} built={stage >= 1} />
          {stage >= 1 && <Cylinder gx={0} gy={0} zBase={9} r={22} h={stage >= 2 ? 54 : 26} fill="url(#mcTank)" capFill="#dfe7f0" />}
          {stage >= 2 && <rect x={proj(0, 0, 9).x - 22} y={proj(0, 0, 9).y - 32} width={44} height={6} fill="#ffc23a" opacity={lit ? 1 : 0.5} />}
          {stage >= 3 && glow(proj(0, 0, 9).x, proj(0, 0, 9).y - 30, 26, 0.7, "mcHeat")}
        </>
      );
    case "greenhouse": {
      const vault = (gx: number, gy: number, built: boolean) => {
        const b = {
          At: proj(gx, gy, 16),
          Bt: proj(gx + 1.4, gy, 16),
          Ct: proj(gx + 1.4, gy + 0.8, 16),
          Dt: proj(gx, gy + 0.8, 16),
        };
        const lR = { x: (b.At.x + b.Dt.x) / 2, y: (b.At.y + b.Dt.y) / 2 - 22 };
        const rR = { x: (b.Bt.x + b.Ct.x) / 2, y: (b.Bt.y + b.Ct.y) / 2 - 22 };
        if (!built) return <polygon points={pts([b.At, b.Bt, b.Ct, b.Dt])} fill="none" stroke={PALS.teal.ghost} strokeDasharray="4 4" strokeWidth={1} opacity={0.4} />;
        return (
          <>
            <polygon points={pts([lR, rR, b.Bt, b.At])} fill="url(#mcGlassGback)" />
            <polygon points={pts([b.At, lR, b.Dt])} fill="url(#mcGlassGback)" />
            <polygon points={pts([lR, rR, b.Ct, b.Dt])} fill="url(#mcGlassG)" />
            <polygon points={pts([b.Bt, rR, b.Ct])} fill="url(#mcGlassG)" />
          </>
        );
      };
      return (
        <>
          <IsoBox gx={-2.0} gy={-1.2} w={4.0} d={2.6} z={0} h={16} pal={PALS.rust} built={stage >= 1} />
          {vault(-1.7, -0.9, stage >= 1)}
          {vault(-1.7, 0.0, stage >= 2)}
          {vault(0.2, -0.9, stage >= 3)}
        </>
      );
    }
    case "solar": {
      const panel = (gx: number, gy: number, built: boolean) => {
        const c = proj(gx, gy, 8);
        if (!built) return <ellipse cx={c.x} cy={c.y} rx={16} ry={8} fill="none" stroke="#3d6fd6" strokeDasharray="4 4" opacity={0.4} />;
        const top = { x: c.x, y: c.y - 20 };
        const right = { x: c.x + 18, y: c.y - 8 };
        const bottom = { x: c.x, y: c.y - 2 };
        const left = { x: c.x - 18, y: c.y - 14 };
        return (
          <>
            <line x1={c.x} y1={c.y} x2={c.x} y2={c.y - 10} stroke="#6c7a8c" strokeWidth={3} />
            <polygon points={pts([top, right, bottom, left])} fill="url(#mcPanel)" stroke="rgba(10,20,50,0.5)" strokeWidth={1} />
          </>
        );
      };
      return (
        <>
          <IsoBox gx={-2.0} gy={-1.3} w={4.0} d={2.6} z={0} h={8} pal={PALS.steel2} built={stage >= 1} />
          {panel(-1.3, -0.6, stage >= 1)}
          {panel(-0.2, -0.6, stage >= 1)}
          {panel(-1.3, 0.4, stage >= 2)}
          {panel(-0.2, 0.4, stage >= 2)}
          {panel(0.9, -0.1, stage >= 3)}
          {stage >= 1 && <Cylinder gx={1.5} gy={0.8} zBase={8} r={12} h={stage >= 3 ? 34 : 20} fill="url(#mcTank)" capFill="#dfe7f0" />}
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
          out.push(<polygon key={i} points={q(0.14, 0.86, f0, f1)} fill="#ffe6a6" opacity={lit ? 0.6 : 0.3} />);
        }
        return out;
      };
      const t = { gx: -0.55, gy: -0.55, w: 1.1, d: 1.1, z: 8, h: stage >= 3 ? 96 : stage >= 2 ? 60 : 28 };
      return (
        <>
          <IsoBox gx={-1.2} gy={-1.2} w={2.4} d={2.4} z={0} h={8} pal={PALS.steel2} built={stage >= 1} />
          <IsoBox {...t} pal={PALS.glassblue} built={stage >= 1} />
          {stage >= 1 && floors(t, stage >= 3 ? 6 : stage >= 2 ? 4 : 2)}
        </>
      );
    }
    case "civic":
      return (
        <>
          <IsoBox gx={-1.7} gy={-1.7} w={3.4} d={3.4} z={0} h={9} pal={PALS.rust} built={stage >= 1} />
          <IsoBox gx={-1.4} gy={-1.4} w={2.8} d={2.8} z={9} h={7} pal={PALS.sand} built={stage >= 1} />
          <IsoBox gx={-1.0} gy={-1.0} w={2.0} d={2.0} z={16} h={34} pal={PALS.marble} built={stage >= 1} />
          {stage >= 2 &&
            [0, 1, 2, 3, 4].map((i) => {
              const X = -0.8 + i * 0.4;
              const b = proj(X, 1.0, 16);
              const tp = proj(X, 1.0, 46);
              return <line key={i} x1={b.x} y1={b.y} x2={tp.x} y2={tp.y} stroke="#efe6d2" strokeWidth={5} />;
            })}
          {stage >= 2 && <Dome gx={0} gy={0} zBase={50} r={30} grad="url(#mcGlassWhite)" lit={lit} />}
          {stage >= 3 && <line x1={proj(0, 0, 50).x} y1={proj(0, 0, 50).y - 30} x2={proj(0, 0, 50).x} y2={proj(0, 0, 50).y - 52} stroke="#cbd6e6" strokeWidth={2} />}
          {stage >= 3 && <path d={`M ${proj(0, 0, 50).x} ${proj(0, 0, 50).y - 52} q 14 3 22 7 q -8 4 -22 7 Z`} fill="#e0724f" />}
        </>
      );
    case "hospital":
      return (
        <>
          <IsoBox gx={-1.6} gy={-1.3} w={3.2} d={2.6} z={0} h={9} pal={PALS.steel2} built={stage >= 1} />
          <IsoBox gx={-1.0} gy={-0.9} w={1.7} d={1.7} z={9} h={44} pal={PALS.steel} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={0.7} gy={-0.6} w={0.9} d={1.3} z={9} h={30} pal={PALS.steel2} built />}
          {stage >= 1 && (
            <>
              <polygon
                points={pts([proj(-0.15, 0.8, 40), proj(0.15, 0.8, 40), proj(0.15, 0.8, 28), proj(-0.15, 0.8, 28)])}
                fill="#e0473a"
              />
              <polygon
                points={pts([proj(-0.35, 0.8, 36), proj(0.35, 0.8, 36), proj(0.35, 0.8, 32), proj(-0.35, 0.8, 32)])}
                fill="#e0473a"
              />
            </>
          )}
          {stage >= 3 && glow(proj(-0.15, -0.05, 53).x, proj(-0.15, -0.05, 53).y, 16, 0.85, "mcRed")}
        </>
      );
    case "school":
      return (
        <>
          <IsoBox gx={-1.7} gy={-1.3} w={3.4} d={2.6} z={0} h={9} pal={PALS.steel2} built={stage >= 1} />
          <IsoBox gx={-1.4} gy={-0.9} w={1.6} d={1.6} z={9} h={30} pal={PALS.marble} built={stage >= 1} />
          {stage >= 2 && <IsoBox gx={0.5} gy={-0.7} w={0.5} d={0.5} z={9} h={62} pal={PALS.marble} built />}
          {stage >= 2 && <circle cx={proj(0.5, -0.2, 60).x} cy={proj(0.5, -0.2, 60).y} r={7} fill="#fff7ea" stroke="#7a5a2a" strokeWidth={1.5} />}
          {stage >= 3 && <Dome gx={-0.6} gy={-0.1} zBase={39} r={20} grad="url(#mcGlassWhite)" lit={lit} />}
        </>
      );
    case "arena":
      return (
        <>
          <IsoBox gx={-2.0} gy={-1.6} w={4.0} d={3.2} z={0} h={9} pal={PALS.steel2} built={stage >= 1} />
          <IsoBox gx={-1.5} gy={-1.5} w={3.0} d={3.0} z={9} h={22} pal={PALS.violet} built={stage >= 1} />
          {stage >= 1 && <Dome gx={0} gy={0} zBase={31} r={stage >= 2 ? 58 : 40} grad="url(#mcGlassTeal)" lit={lit} />}
          {stage >= 3 && glow(proj(0, 0, 31).x, proj(0, 0, 31).y - 46, 40, 0.5, "mcArena")}
        </>
      );
    case "spaceport": {
      const cx = proj(0, 0, 20).x;
      const baseY = proj(0, 0, 20).y;
      const bodyH = stage >= 2 ? 96 : 0;
      const topY = baseY - bodyH;
      return (
        <>
          <IsoBox gx={-1.6} gy={-1.6} w={3.2} d={3.2} z={0} h={12} pal={PALS.rust} built={stage >= 1} />
          <IsoBox gx={-1.2} gy={-1.2} w={2.4} d={2.4} z={12} h={8} pal={PALS.steel2} built={stage >= 1} />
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
              <path d={`M ${cx - 18} ${topY} L ${cx - 18} ${baseY} L ${cx + 18} ${baseY} L ${cx + 18} ${topY} Z`} fill="url(#mcRocket)" />
              <ellipse cx={cx} cy={topY} rx={18} ry={7} fill="#eef2f7" />
            </>
          )}
          {stage >= 3 && (
            <>
              <path d={`M ${cx - 18} ${topY} Q ${cx} ${topY - 40} ${cx + 18} ${topY} Z`} fill="#d7dde6" />
              <polygon points={pts([{ x: cx - 18, y: baseY - 4 }, { x: cx - 32, y: baseY + 14 }, { x: cx - 18, y: baseY - 26 }])} fill="#c0483a" />
              <polygon points={pts([{ x: cx + 18, y: baseY - 4 }, { x: cx + 32, y: baseY + 14 }, { x: cx + 18, y: baseY - 26 }])} fill="#9a3327" />
              {glow(cx, baseY + 8, 22, 0.9, "mcHeat")}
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
      fill="rgba(255,255,255,0.04)"
      stroke="rgba(255,235,210,0.5)"
      strokeWidth={1}
      strokeDasharray="5 5"
    />
  );
}

export function MarsColony({ nextUpSlug }: { nextUpSlug: ConceptSlug }) {
  const mounted = useHasMounted();
  const concepts = useMasteryStore((s) => s.concepts);

  const plots = CONCEPT_ORDER.map((slug) => {
    const plot = MARS_PLOTS[slug];
    const overall = mounted ? concepts[slug]?.overall ?? 0 : 0;
    const stage = getBuildStage(overall);
    return { slug, plot, overall, stage, concept: getConcept(slug)! };
  });

  // Rover trail from the crash site through every plot, in curriculum order.
  const landing = { x: 80, y: 496 };
  const trail =
    `M ${landing.x} ${landing.y} ` +
    plots.map((p) => `L ${p.plot.x} ${p.plot.y}`).join(" ");

  // Draw structures back-to-front (smaller y first).
  const drawOrder = [...plots].sort((a, b) => a.plot.y - b.plot.y);

  return (
    <div className="relative overflow-hidden rounded-2xl">
      <div className="relative aspect-[1200/560] w-full">
        <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="absolute inset-0 h-full w-full" preserveAspectRatio="xMidYMid slice">
          <defs>
            <linearGradient id="mcSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#1a1030" />
              <stop offset="42%" stopColor="#3d2446" />
              <stop offset="76%" stopColor="#8a4a4a" />
              <stop offset="100%" stopColor="#c9764f" />
            </linearGradient>
            <linearGradient id="mcGround" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#a85e3a" />
              <stop offset="100%" stopColor="#5f3320" />
            </linearGradient>
            <radialGradient id="mcSun" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd9a0" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#ffd9a0" stopOpacity="0" />
            </radialGradient>
            <linearGradient id="mcSheen" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#ffffff" stopOpacity="0.3" />
              <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="mcShadeL" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#000000" stopOpacity="0" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id="mcShadeR" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#000000" stopOpacity="0.06" />
              <stop offset="100%" stopColor="#000000" stopOpacity="0.36" />
            </linearGradient>
            <linearGradient id="mcGlassTeal" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#d7fbf1" />
              <stop offset="45%" stopColor="#8fe0d0" />
              <stop offset="100%" stopColor="#3f9f90" />
            </linearGradient>
            <linearGradient id="mcGlassWhite" x1="0" y1="0" x2="0.4" y2="1">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#cdd8ec" />
              <stop offset="100%" stopColor="#8494b3" />
            </linearGradient>
            <linearGradient id="mcGlassG" x1="0" y1="0" x2="0.3" y2="1">
              <stop offset="0%" stopColor="#e9fbe6" stopOpacity="0.92" />
              <stop offset="100%" stopColor="#5fb56a" stopOpacity="0.72" />
            </linearGradient>
            <linearGradient id="mcGlassGback" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#bfe6b8" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#4f9a5a" stopOpacity="0.5" />
            </linearGradient>
            <linearGradient id="mcTank" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#dfe7f0" />
              <stop offset="50%" stopColor="#9fb0c6" />
              <stop offset="100%" stopColor="#6c7d94" />
            </linearGradient>
            <linearGradient id="mcPanel" x1="0" y1="0" x2="0.5" y2="1">
              <stop offset="0%" stopColor="#7fb3ff" />
              <stop offset="100%" stopColor="#1f3f9e" />
            </linearGradient>
            <linearGradient id="mcRocket" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#ffffff" />
              <stop offset="45%" stopColor="#e4e9f0" />
              <stop offset="100%" stopColor="#9aa6ba" />
            </linearGradient>
            <radialGradient id="mcWin" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#fff0c0" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#ffb84a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mcHeat" cx="50%" cy="30%" r="70%">
              <stop offset="0%" stopColor="#ffe27a" stopOpacity="1" />
              <stop offset="100%" stopColor="#ff7a2a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mcRed" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ff6a5a" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ff3a2a" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="mcArena" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#ffd0f0" stopOpacity="0.9" />
              <stop offset="100%" stopColor="#c04ad0" stopOpacity="0" />
            </radialGradient>
          </defs>

          <rect x="0" y="0" width={VIEW_W} height={HORIZON + 20} fill="url(#mcSky)" />
          <circle cx="1000" cy="96" r="120" fill="url(#mcSun)" />
          {STARS.map((s, i) => (
            <circle key={i} cx={s.x} cy={s.y} r={s.r} fill="#fff" opacity={s.o} />
          ))}
          {/* distant ridge line at the horizon */}
          <path d={`M0,${HORIZON} L120,128 L260,166 L420,116 L560,162 L720,122 L900,166 L1080,120 L1200,160 L1200,${HORIZON + 14} L0,${HORIZON + 14} Z`} fill="#6e3a34" opacity="0.6" />
          {/* Martian surface fills the scene */}
          <path d={`M0,${HORIZON} Q300,${HORIZON - 12} 600,${HORIZON} T1200,${HORIZON - 4} L1200,${VIEW_H} L0,${VIEW_H} Z`} fill="url(#mcGround)" />
          {/* rover trail */}
          <path d={trail} fill="none" stroke="#3a2016" strokeWidth={7} strokeLinecap="round" opacity="0.5" />
          <path d={trail} fill="none" stroke="#ffd24a" strokeWidth={2} strokeLinecap="round" strokeDasharray="6 12" opacity="0.55" />

          {/* crashed landing pod at the origin */}
          <g transform={`translate(${landing.x} ${landing.y})`}>
            <ellipse cx="0" cy="6" rx="34" ry="9" fill="#120a07" opacity="0.4" />
            <path d="M -26 4 Q -30 -20 0 -22 Q 30 -20 26 4 Z" fill="#c7cfda" />
            <path d="M -26 4 Q -30 -20 0 -22 L 0 4 Z" fill="#9aa6b6" />
            <circle cx="-4" cy="-8" r="6" fill="#8fc0e8" stroke="#5f7290" strokeWidth="1.5" />
            <path d="M 14 2 L 40 -18 M 20 6 L 46 0" stroke="#8a6a5a" strokeWidth="2.5" />
          </g>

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
                {isNext && <span className="absolute inset-0 -m-1 animate-ping rounded-full bg-amber-300/60" />}
                <span
                  className={`relative grid size-7 place-items-center rounded-full border-2 text-xs font-bold shadow-md transition-transform group-hover:scale-110 ${
                    done
                      ? "border-white bg-emerald-500 text-white"
                      : isNext
                        ? "border-white bg-amber-400 text-stone-900"
                        : stage > 0
                          ? "border-white/70 bg-stone-700 text-white/90"
                          : "border-white/40 bg-stone-800/80 text-white/50"
                  }`}
                >
                  {done ? "✓" : concept.emoji}
                </span>
              </span>
              <span className="pointer-events-none mt-1 max-w-[110px] rounded-md bg-black/60 px-1.5 py-0.5 text-center text-[10px] font-medium leading-tight text-white opacity-0 shadow-sm backdrop-blur-sm transition-opacity group-hover:opacity-100">
                {plot.name}
                <span className="block text-white/60">
                  {done ? "operational" : stage > 0 ? `building · ${overall}%` : "locked plot"}
                </span>
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}

const STARS = [
  { x: 60, y: 60, r: 1.4, o: 0.8 },
  { x: 180, y: 40, r: 1, o: 0.6 },
  { x: 320, y: 90, r: 1.5, o: 0.9 },
  { x: 460, y: 50, r: 1.1, o: 0.7 },
  { x: 620, y: 30, r: 1.3, o: 0.85 },
  { x: 760, y: 80, r: 1, o: 0.5 },
  { x: 880, y: 44, r: 1.5, o: 0.9 },
  { x: 1040, y: 60, r: 1.1, o: 0.6 },
  { x: 1150, y: 100, r: 1.2, o: 0.7 },
  { x: 120, y: 150, r: 1, o: 0.5 },
  { x: 540, y: 120, r: 1, o: 0.6 },
  { x: 700, y: 160, r: 1.1, o: 0.5 },
];
