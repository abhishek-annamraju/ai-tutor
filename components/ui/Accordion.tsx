"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { clsx } from "clsx";

export function Accordion({
  items,
}: {
  items: { label: string; body: string }[];
}) {
  const [open, setOpen] = useState<number[]>([0]);

  const toggle = (i: number) =>
    setOpen((o) => (o.includes(i) ? o.filter((x) => x !== i) : [...o, i]));

  return (
    <div className="space-y-2">
      {items.map((item, i) => {
        const isOpen = open.includes(i);
        return (
          <div key={item.label} className="overflow-hidden rounded-xl border border-border">
            <button
              onClick={() => toggle(i)}
              className="flex w-full items-center justify-between gap-4 bg-surface px-4 py-3 text-left transition-colors hover:bg-surface-2"
            >
              <span className="flex items-center gap-2.5 text-sm font-medium">
                <span className="grid size-5 place-items-center rounded-full bg-accent-soft text-[10px] font-bold text-accent">
                  {i + 1}
                </span>
                {item.label}
              </span>
              <motion.span
                animate={{ rotate: isOpen ? 45 : 0 }}
                className="text-lg text-muted"
              >
                +
              </motion.span>
            </button>
            <AnimatePresence initial={false}>
              {isOpen && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                  className={clsx("bg-background/40")}
                >
                  <p className="whitespace-pre-line px-4 py-4 text-sm leading-relaxed text-muted">
                    {item.body}
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        );
      })}
    </div>
  );
}
