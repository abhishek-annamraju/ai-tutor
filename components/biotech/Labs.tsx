"use client";

import { useMemo, useState, type ReactNode } from "react";
import { Slider } from "@/components/ui/Slider";
import {
  drugLevel, hardyWeinberg, herdThreshold, mutationEffect, occupancy, pcrCopies, pcrCt, perGroup, screen, sir,
  transcribe, translate, type LabKind,
} from "@/lib/biotech/labs";

/** What to look for, shown above each lab. */
const PROMPT: Record<LabKind, { title: string; ask: string }> = {
  codon: { title: "Change one letter", ask: "Tap a DNA letter to mutate it. Can you find a change that does nothing, and one that cuts the protein short?" },
  pcr: { title: "Run the rounds", ask: "Start with 8 times more DNA. How many rounds earlier does it cross the line?" },
  binding: { title: "Fill the targets", ask: "How much drug fills half the targets? How much more to reach 90%?" },
  pk: { title: "Plan the doses", ask: "Can you keep the level between the two lines all day?" },
  screening: { title: "Who is really ill?", ask: "Keep the test just as good and make the disease rarer. What happens to a positive result?" },
  sir: { title: "Stop the wave", ask: "How many people need to be immune before the wave never starts?" },
  power: { title: "How many people?", ask: "Halve the effect. How many times more people do you need?" },
  hwe: { title: "Carriers and patients", ask: "When very few people are ill, how many carry the gene without knowing?" },
};

const num = (n: number, digits = 0) => n.toLocaleString("en-US", { maximumFractionDigits: digits });
const pct = (f: number, digits = 0) => `${(f * 100).toFixed(digits)}%`;

export default function Lab({ kind }: { kind: LabKind }) {
  const { title, ask } = PROMPT[kind];
  return (
    <div className="rounded-2xl border border-border bg-surface p-4 sm:p-6">
      <h3 className="text-base font-semibold">
        <span aria-hidden="true">🧪</span> {title}
      </h3>
      <p className="mt-1 text-sm text-muted">{ask}</p>
      <div className="mt-5">{LABS[kind]}</div>
    </div>
  );
}

const LABS: Record<LabKind, ReactNode> = {
  codon: <Codon />, pcr: <Pcr />, binding: <Binding />, pk: <Pk />, screening: <Screening />, sir: <Sir />, power: <Power />, hwe: <Hwe />,
};

/** The one-line takeaway under a lab, announced when it changes. */
function Result({ children }: { children: ReactNode }) {
  return (
    <p aria-live="polite" className="mt-4 rounded-xl bg-surface-2 px-4 py-3 text-sm leading-relaxed">
      {children}
    </p>
  );
}

function Controls({ children }: { children: ReactNode }) {
  return <div className="mt-5 grid gap-5 sm:grid-cols-2">{children}</div>;
}

const W = 600;
const H = 240;
const P = { l: 68, r: 12, t: 14, b: 30 };

// Font sizes are in SVG units: larger on phones, where the 600-unit canvas is drawn at about half size.
const TEXT = "text-[22px] sm:text-[13px]";
// A halo in the plot colour keeps labels readable where a curve passes behind them.
const HALO = { paintOrder: "stroke", stroke: "var(--surface-2)", strokeWidth: 6, strokeLinejoin: "round" } as const;

/** A small line plot: lines are point lists in data space, guides are labelled horizontal lines. */
function Plot({
  label, xMax, yMax, xLabel, yFmt, lines, guides = [], band, mark,
}: {
  label: string; xMax: number; yMax: number; xLabel: string; yFmt: (y: number) => string;
  lines: { pts: [number, number][]; color: string; name: string; dash?: string }[];
  guides?: { y: number; name: string; color: string; below?: boolean }[];
  band?: [number, number];
  mark?: { x: number; y: number };
}) {
  const x = (v: number) => P.l + (v / xMax) * (W - P.l - P.r);
  const y = (v: number) => H - P.b - (Math.min(v, yMax) / yMax) * (H - P.t - P.b);
  return (
    <figure>
      <svg viewBox={`0 0 ${W} ${H}`} className="w-full rounded-xl bg-surface-2" role="img" aria-label={label}>
        {band && <rect x={P.l} width={W - P.l - P.r} y={y(band[1])} height={y(band[0]) - y(band[1])} fill="var(--success)" opacity={0.14} />}
        {[0, 0.5, 1].map((f) => (
          <g key={f}>
            <line x1={P.l} x2={W - P.r} y1={y(f * yMax)} y2={y(f * yMax)} stroke="var(--border)" />
            <text x={P.l - 6} y={y(f * yMax) + 4} textAnchor="end" className={TEXT} fill="var(--muted)">{yFmt(f * yMax)}</text>
          </g>
        ))}
        {guides.map((g) => (
          <g key={g.name}>
            <line x1={P.l} x2={W - P.r} y1={y(g.y)} y2={y(g.y)} stroke={g.color} strokeDasharray="5 4" />
          </g>
        ))}
        {lines.map((l) => (
          <polyline key={l.name} points={l.pts.map(([a, b]) => `${x(a).toFixed(1)},${y(b).toFixed(1)}`).join(" ")} fill="none" stroke={l.color} strokeWidth={2.5} strokeDasharray={l.dash} strokeLinejoin="round" />
        ))}
        {guides.map((g) => (
          <text key={g.name} x={W - P.r - 4} y={y(g.y) + (g.below ? 20 : -7)} textAnchor="end" className={TEXT} fill={g.color} style={HALO}>{g.name}</text>
        ))}
        {mark && <circle cx={x(mark.x)} cy={y(mark.y)} r={6} fill="var(--accent)" stroke="var(--background)" strokeWidth={2} />}
        <text x={P.l} y={H - 8} className={TEXT} fill="var(--muted)">0</text>
        <text x={W - P.r} y={H - 8} textAnchor="end" className={TEXT} fill="var(--muted)">{xLabel}</text>
      </svg>
      {lines.length > 1 && (
        <figcaption className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted">
          {lines.map((l) => (
            <span key={l.name} className="inline-flex items-center gap-1.5">
              <svg width="20" height="4" aria-hidden="true"><line x1="0" x2="20" y1="2" y2="2" stroke={l.color} strokeWidth="3" strokeDasharray={l.dash} /></svg>
              {l.name}
            </span>
          ))}
        </figcaption>
      )}
    </figure>
  );
}

// The start of the human beta-globin coding sequence; codon 7 (GAG) is the one changed in sickle cell.
const HBB = "ATGGTGCATCTGACTCCTGAGGAG";
const LETTERS = "ACGT";

function Codon() {
  const [dna, setDna] = useState(HBB);
  const rna = transcribe(dna);
  const protein = translate(dna);
  const original = translate(HBB);
  const effect = mutationEffect(HBB, dna);
  const codons = Array.from({ length: dna.length / 3 }, (_, i) => i);
  const changed = [...dna].filter((c, i) => c !== HBB[i]).length;
  const say = {
    none: "This is the start of the instruction for haemoglobin. Nothing is changed yet.",
    silent: "Silent: the letters changed, but the protein is exactly the same. Several codons mean the same unit.",
    missense: "Missense: the protein has a different unit in it.",
    nonsense: "Nonsense: a stop codon appeared, so the protein is cut short.",
  }[effect];

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 min-[420px]:grid-cols-4 lg:grid-cols-8">
        {codons.map((c) => {
          const aa = protein[c];
          const differs = aa !== original[c];
          return (
            <div key={c} className={`rounded-xl border p-2 text-center ${differs ? "border-warning" : "border-border"}`}>
              <div className="flex justify-center gap-0.5">
                {[0, 1, 2].map((k) => {
                  const i = c * 3 + k;
                  const base = dna[i];
                  return (
                    <button
                      key={k}
                      type="button"
                      onClick={() => setDna(dna.slice(0, i) + LETTERS[(LETTERS.indexOf(base) + 1) % 4] + dna.slice(i + 1))}
                      aria-label={`DNA letter ${i + 1}, ${base}. Change it`}
                      className={`min-h-9 flex-1 rounded-md font-mono text-sm font-semibold transition-colors ${base === HBB[i] ? "bg-surface-2 hover:bg-accent-soft" : "bg-warning text-[#062430]"}`}
                    >
                      {base}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1.5 font-mono text-xs text-muted">{rna.slice(c * 3, c * 3 + 3)}</p>
              <p className={`mt-1 text-sm font-semibold ${aa === undefined ? "text-muted" : ""}`}>{aa ?? "—"}</p>
              {differs && <p className="text-[11px] text-warning">was {original[c]}</p>}
            </div>
          );
        })}
      </div>
      <p className="mt-2 text-xs text-muted">Top: DNA you can edit. Middle: the mRNA copy. Bottom: the protein unit it means.</p>
      <Result>{say}{dna === `${HBB.slice(0, 18)}GTG${HBB.slice(21)}` && " And this exact one, Glu to Val, is the change that causes sickle cell disease."}</Result>
      <div className="mt-3 flex flex-wrap gap-2 text-sm">
        <button type="button" onClick={() => setDna(`${HBB.slice(0, 18)}GTG${HBB.slice(21)}`)} className="rounded-full border border-border px-3 py-1.5 hover:border-accent/50">Show the sickle cell change</button>
        <button type="button" onClick={() => setDna(HBB)} disabled={changed === 0} className="rounded-full border border-border px-3 py-1.5 text-muted hover:text-foreground disabled:opacity-50">Reset</button>
      </div>
    </div>
  );
}

const THRESHOLD = 1e9;
function Pcr() {
  const [times, setTimes] = useState(1);
  const [eff, setEff] = useState(1);
  const base = 100;
  const lines = (start: number): [number, number][] =>
    Array.from({ length: 41 }, (_, c) => [c, Math.log10(pcrCopies(start, c, eff))]);
  const a = pcrCt(base, THRESHOLD, eff);
  const b = pcrCt(base * times, THRESHOLD, eff);
  return (
    <div>
      <Plot
        label="Copies of DNA by PCR round, on a scale where each step is ten times more"
        xMax={40} yMax={14} xLabel="round 40" yFmt={(v) => `10^${v}`}
        lines={[
          { pts: lines(base), color: "var(--muted)", name: "Sample B: 100 copies", dash: "6 4" },
          { pts: lines(base * times), color: "var(--accent)", name: `Sample A: ${num(base * times)} copies` },
        ]}
        guides={[{ y: 9, name: "glow is seen (1 billion)", color: "var(--warning)" }]}
      />
      <Controls>
        <Slider label="Sample A starts with" value={Math.log2(times)} min={0} max={10} step={1} onChange={(v) => setTimes(2 ** v)} valueLabel={`${num(times)}× more`} />
        <Slider label="Copied each round" value={eff} min={0.5} max={1} step={0.05} onChange={setEff} valueLabel={pct(eff)} />
      </Controls>
      <Result>
        {times === 1 ? (
          <>Same start, same moment: both are seen at round <b>{a.toFixed(1)}</b>.</>
        ) : (
          <>B is seen at round {a.toFixed(1)}, A at round {b.toFixed(1)}: <b>{(a - b).toFixed(1)} rounds earlier</b> for {num(times)} times more DNA.</>
        )}
        {eff < 1 && " Real reactions copy a little less than everything, so each round counts for less than a doubling."}
      </Result>
    </div>
  );
}

function Binding() {
  const [logKd, setLogKd] = useState(1);
  const [logC, setLogC] = useState(0);
  const kd = 10 ** logKd;
  const c = 10 ** logC;
  const f = occupancy(c, kd);
  const span = 7; // 0.01 nM … 100 µM
  const curve = (k: number): [number, number][] => Array.from({ length: 141 }, (_, i) => [(i / 140) * span, occupancy(10 ** ((i / 140) * span - 2), k)]);
  const show = (nM: number) => (nM >= 1000 ? `${num(nM / 1000, 1)} µM` : nM < 0.1 ? `${num(nM * 1000)} pM` : `${num(nM, 1)} nM`);
  return (
    <div>
      <Plot
        label={`Share of targets filled as the drug amount rises. At ${show(c)}, ${pct(f)} are filled.`}
        xMax={span} yMax={1} xLabel="more drug, each step 10× →" yFmt={(v) => pct(v)}
        lines={[{ pts: curve(kd), color: "var(--accent-2)", name: "Targets filled" }]}
        guides={[{ y: 0.5, name: "half filled", color: "var(--muted)" }]}
        mark={{ x: logC + 2, y: f }}
      />
      <Controls>
        <Slider label="Drug amount" value={logC} min={-2} max={5} step={0.05} onChange={setLogC} valueLabel={show(c)} />
        <Slider label="Kd (small = tight grip)" value={logKd} min={-2} max={5} step={0.5} onChange={setLogKd} valueLabel={show(kd)} accent="accent-2" />
      </Controls>
      <Result>
        <b>{pct(f, f > 0.99 || f < 0.01 ? 1 : 0)}</b> of targets are filled at {num(c / kd, c / kd < 1 ? 3 : 1)} times Kd.
        {Math.abs(c / kd - 1) < 0.13 && " That's Kd itself: half filled."}
        {c / kd > 20 && " Adding more drug hardly helps now. The targets are nearly full."}
      </Result>
      <button type="button" onClick={() => { setLogC(0); setLogKd(1); }} className="mt-3 rounded-full border border-border px-3 py-1.5 text-sm text-muted hover:text-foreground">Reset</button>
    </div>
  );
}

const LOW = 4;
const HIGH = 10;
function Pk() {
  const [dose, setDose] = useState(200);
  const [interval, setEvery] = useState(12);
  const [halfLife, setHalfLife] = useState(6);
  const hours = 72;
  const pts = useMemo<[number, number][]>(
    () => Array.from({ length: hours * 4 + 1 }, (_, i) => [i / 4, drugLevel(i / 4, { dose, interval, halfLife, doses: Math.ceil(hours / interval) })]),
    [dose, interval, halfLife]
  );
  const lastDay = pts.filter(([t]) => t >= hours - 24).map(([, c]) => c);
  const share = (ok: (c: number) => boolean) => lastDay.filter(ok).length / lastDay.length;
  const low = share((c) => c < LOW);
  const high = share((c) => c > HIGH);
  return (
    <div>
      <Plot
        label={`Drug level in the blood over ${hours} hours`}
        xMax={hours} yMax={16} xLabel={`${hours} hours`} yFmt={(v) => `${v}`} band={[LOW, HIGH]}
        lines={[{ pts, color: "var(--accent)", name: "Level in blood" }]}
        guides={[
          { y: HIGH, name: "above this it harms", color: "var(--danger)" },
          { y: LOW, name: "below this it does not work", color: "var(--warning)", below: true },
        ]}
      />
      <Controls>
        <Slider label="Dose" value={dose} min={50} max={800} step={50} onChange={setDose} valueLabel={`${dose} mg`} />
        <Slider label="Taken every" value={interval} min={4} max={24} step={2} onChange={setEvery} valueLabel={`${interval} hours`} />
        <Slider label="Half-life" value={halfLife} min={2} max={24} step={1} onChange={setHalfLife} valueLabel={`${halfLife} hours`} accent="accent-2" />
      </Controls>
      <Result>
        On day 3 the level is {low === 0 && high === 0 ? <b>between the lines all day. That plan works.</b> : <><b>too low {pct(low)}</b> and <b>too high {pct(high)}</b> of the time.</>}
        {low > 0 && high > 0 && " It swings both ways: try smaller doses, more often."}
      </Result>
      <p className="mt-2 text-xs text-muted">A made-up drug in a simple one-compartment model, for learning only. Not a guide to any real medicine.</p>
    </div>
  );
}

function Screening() {
  const [per100k, setPer100k] = useState(3); // exponent: 10^x per 100,000
  const [sens, setSens] = useState(0.99);
  const [spec, setSpec] = useState(0.99);
  const people = 100_000;
  const prevalence = 10 ** per100k / people;
  const r = screen(people, prevalence, sens, spec);
  const dots = 200;
  const real = Math.round(r.ppv * dots);
  return (
    <div>
      <p className="text-sm font-medium">Out of every {dots} people told “positive”</p>
      <div className="mt-2 grid grid-cols-[repeat(20,minmax(0,1fr))] gap-1 rounded-xl bg-surface-2 p-3 sm:grid-cols-[repeat(25,minmax(0,1fr))]" role="img" aria-label={`${real} of ${dots} positives are truly ill`}>
        {Array.from({ length: dots }, (_, i) => (
          <span key={i} className={`aspect-square rounded-full ${i < real ? "bg-danger" : "border border-muted/60"}`} />
        ))}
      </div>
      <p className="mt-2 flex flex-wrap gap-x-4 text-xs text-muted">
        <span><span className="mr-1.5 inline-block size-2.5 rounded-full bg-danger" aria-hidden="true" />truly ill: {real}</span>
        <span><span className="mr-1.5 inline-block size-2.5 rounded-full border border-muted" aria-hidden="true" />false alarm: {dots - real}</span>
      </p>
      <Controls>
        <Slider label="People who are ill" value={per100k} min={1} max={4.5} step={0.25} onChange={setPer100k} valueLabel={`1 in ${num(1 / prevalence)}`} />
        <Slider label="Ill people it catches (sensitivity)" value={sens} min={0.5} max={1} step={0.01} onChange={setSens} valueLabel={pct(sens)} />
        <Slider label="Healthy people it clears (specificity)" value={spec} min={0.5} max={1} step={0.005} onChange={setSpec} valueLabel={pct(spec, 1)} accent="accent-2" />
      </Controls>
      <Result>
        Test {num(people)} people: {num(r.sick)} are ill and {num(r.caught)} are caught, with {num(r.falseAlarms)} false alarms. So a positive result is right <b>{pct(r.ppv, r.ppv < 0.1 ? 1 : 0)}</b> of the time.
      </Result>
    </div>
  );
}

function Sir() {
  const [beta, setBeta] = useState(0.3);
  const [days, setDays] = useState(10);
  const [immune, setImmune] = useState(0);
  const span = 200;
  const run = useMemo(() => sir(beta, 1 / days, immune, span), [beta, days, immune]);
  const r0 = beta * days;
  const need = herdThreshold(r0);
  const peak = run.reduce((a, b) => (b.i > a.i ? b : a));
  const infected = run.at(-1)!.r - immune;
  const wave = r0 * (1 - immune) > 1;
  return (
    <div>
      <Plot
        label="Share of people who can be infected, are infectious, and have recovered or are immune, over 200 days"
        xMax={span} yMax={1} xLabel={`${span} days`} yFmt={(v) => pct(v)}
        lines={[
          { pts: run.map((p) => [p.day, p.s]), color: "var(--accent)", name: "Can be infected" },
          { pts: run.map((p) => [p.day, p.i]), color: "var(--danger)", name: "Infectious now" },
          { pts: run.map((p) => [p.day, p.r]), color: "var(--success)", name: "Immune or recovered", dash: "6 4" },
        ]}
      />
      <Controls>
        <Slider label="Spread per day (b)" value={beta} min={0.05} max={0.8} step={0.01} onChange={setBeta} valueLabel={beta.toFixed(2)} />
        <Slider label="Days infectious" value={days} min={2} max={20} step={1} onChange={setDays} valueLabel={`${days}`} />
        <Slider label="Already immune (vaccinated)" value={immune} min={0} max={0.95} step={0.01} onChange={setImmune} valueLabel={pct(immune)} accent="accent-2" />
      </Controls>
      <Result>
        R0 = <b>{r0.toFixed(1)}</b>, so <b>{pct(need)}</b> must be immune to stop it.{" "}
        {wave
          ? <>At {pct(immune)} the wave peaks on day {peak.day} with {pct(peak.i, 1)} ill at once, and {pct(infected)} of everyone is infected by day {span}.</>
          : r0 <= 1 ? "Each person infects fewer than one other, so it dies out by itself." : "Enough people are immune. The wave never starts."}
      </Result>
    </div>
  );
}

function Power() {
  const [d, setD] = useState(0.5);
  const n = perGroup(d);
  const curve = (shift: number): [number, number][] =>
    Array.from({ length: 121 }, (_, i) => { const x = i / 20; return [x, Math.exp(-((x - 2.5 - shift) ** 2) / 2)]; });
  return (
    <div>
      <Plot
        label={`Two overlapping groups whose averages differ by ${d} standard deviations`}
        xMax={6} yMax={1.05} xLabel="what you measure →" yFmt={() => ""}
        lines={[
          { pts: curve(0), color: "var(--muted)", name: "Without the drug", dash: "6 4" },
          { pts: curve(d), color: "var(--accent)", name: "With the drug" },
        ]}
      />
      <Controls>
        <Slider label="Size of the effect (d)" value={d} min={0.1} max={1.5} step={0.05} onChange={setD} valueLabel={d.toFixed(2)} />
      </Controls>
      <Result>
        16 / ({d.toFixed(2)} × {d.toFixed(2)}) = <b>{num(n)} people in each group</b>. Half this effect would need {num(perGroup(d / 2))}.
        {d < 0.3 && " The two hills almost sit on each other, so it takes a crowd to tell them apart."}
      </Result>
    </div>
  );
}

function Hwe() {
  const [q, setQ] = useState(0.1);
  const { AA, Aa, aa } = hardyWeinberg(q);
  const groups = [
    { name: "AA", note: "no copy", f: AA, cls: "bg-accent" },
    { name: "Aa", note: "carriers", f: Aa, cls: "bg-warning" },
    { name: "aa", note: "have the disease", f: aa, cls: "bg-danger" },
  ];
  return (
    <div>
      <div className="space-y-3">
        {groups.map((g) => (
          <div key={g.name}>
            <div className="flex justify-between text-sm"><span><b className="font-mono">{g.name}</b> <span className="text-muted">{g.note}</span></span><span className="font-mono">{pct(g.f, g.f < 0.01 ? 2 : 1)}</span></div>
            <div className="mt-1 h-4 overflow-hidden rounded-full bg-surface-2"><div className={`h-full rounded-full ${g.cls}`} style={{ width: pct(g.f, 3) }} /></div>
          </div>
        ))}
      </div>
      <Controls>
        <Slider label="How common version a is" value={q} min={0.01} max={0.99} step={0.01} onChange={setQ} valueLabel={pct(q)} />
      </Controls>
      <Result>
        1 in {num(1 / aa, 1 / aa < 10 ? 1 : 0)} have the disease, and 1 in {num(1 / Aa, 1 / Aa < 10 ? 1 : 0)} are carriers: <b>{num(Aa / aa, 1)} carriers for every patient</b>.
        {q <= 0.05 && " The rarer the disease, the more it hides in healthy carriers."}
      </Result>
    </div>
  );
}
