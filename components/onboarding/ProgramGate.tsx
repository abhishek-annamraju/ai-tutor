"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Niv } from "@/components/ui/Niv";
import { ProgressBar } from "@/components/ui/ProgressBar";
import { useMasteryStore } from "@/lib/mastery";
import { usePlanetStore } from "@/lib/planet-store";
import { useProgramStore } from "@/lib/program-store";
import { PROGRAMS, PROGRAM_IDS, isLearned, lessonsInProgram, programForPath, type ProgramId } from "@/lib/programs";
import { useHasMounted } from "@/lib/useHasMounted";

/**
 * "What do you want to learn?" — asked on Home once a planet is chosen, and reopened from the nav to
 * switch. Opening a page that belongs to a program (a shared lesson link, say) answers it by itself, so
 * the app around a lesson always matches the lesson.
 */
export function ProgramGate() {
  const mounted = useHasMounted();
  const pathname = usePathname();
  const landed = usePlanetStore((s) => s.chosen);
  const program = useProgramStore((s) => s.program);
  const switching = useProgramStore((s) => s.switching);

  useEffect(() => {
    const here = programForPath(pathname);
    const { program, setProgram } = useProgramStore.getState();
    if (here && here !== program) setProgram(here);
  }, [pathname]);

  if (!mounted || !landed) return null;
  if (!switching && (program || pathname !== "/")) return null;
  return <Chooser current={program} />;
}

function Chooser({ current }: { current: ProgramId | null }) {
  const router = useRouter();
  const dialog = useRef<HTMLDialogElement>(null);
  const setProgram = useProgramStore((s) => s.setProgram);
  const close = useProgramStore((s) => s.closeSwitcher);
  const concepts = useMasteryStore((s) => s.concepts);
  const lessons = useMemo(() => PROGRAM_IDS.map((id) => ({ id, slugs: lessonsInProgram(id) })), []);

  useEffect(() => dialog.current?.showModal(), []);

  function pick(id: ProgramId) {
    if (id === current) return close();
    setProgram(id);
    router.push("/"); // the page underneath may belong to the other program
  }

  return (
    <dialog
      ref={dialog}
      aria-labelledby="program-title"
      onCancel={(e) => {
        e.preventDefault();
        if (current) close();
      }}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none overflow-y-auto bg-[#04070c] p-0 text-foreground backdrop:bg-transparent"
    >
      <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col justify-center px-4 py-8 sm:py-10">
        <div>
          <button
            type="button"
            onClick={() => (current ? close() : usePlanetStore.setState({ chosen: false }))}
            className="-ml-2 rounded-full px-3 py-2 text-sm text-muted hover:text-foreground"
          >
            {current ? `← Back to ${PROGRAMS[current].short}` : "← Choose a different planet"}
          </button>
        </div>
        <div className="mt-2 flex flex-col items-center text-center">
          <Niv emotion="curious" size={104} decorative={false} />
          <h2 id="program-title" className="mt-3 text-3xl font-semibold tracking-tight text-balance sm:text-4xl">
            What do you want to learn?
          </h2>
          <p className="mt-3 max-w-xl text-muted text-balance">
            I&apos;ll show you only those lessons. You can switch from the top bar anytime, and your progress in both is kept.
          </p>
        </div>

        <div className="mt-8 grid gap-4 sm:grid-cols-2">
          {lessons.map(({ id, slugs }) => {
            const p = PROGRAMS[id];
            const learned = slugs.filter((s) => isLearned(concepts, s)).length;
            const here = id === current;
            return (
              <button
                key={id}
                type="button"
                onClick={() => pick(id)}
                aria-current={here || undefined}
                className={`flex flex-col rounded-2xl border-2 bg-surface p-5 text-left transition-colors hover:border-accent focus:outline-none focus-visible:ring-2 focus-visible:ring-accent sm:p-6 ${here ? "border-accent" : "border-border"}`}
              >
                <span className="text-4xl" aria-hidden="true">{p.emoji}</span>
                <span className="mt-4 text-xl font-semibold text-balance">{p.name}</span>
                <span className="mt-2 text-sm text-muted">{p.blurb}</span>
                <span className="mt-auto block w-full pt-5">
                  {learned > 0 && <ProgressBar value={(learned / slugs.length) * 100} className="mb-2" />}
                  <span className="block text-sm">
                    {learned > 0 ? `${learned.toLocaleString("en-US")} of ${slugs.length.toLocaleString("en-US")} learned` : `${slugs.length.toLocaleString("en-US")} lessons`}
                    {here && <span className="text-accent"> · you&apos;re here</span>}
                  </span>
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </dialog>
  );
}
