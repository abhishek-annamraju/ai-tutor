"use client";

import { motion } from "framer-motion";
import { ConceptCard } from "@/components/learn/ConceptCard";
import { CONCEPT_ORDER, type ConceptMeta } from "@/lib/concepts";

const fadeUp = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0 },
};

const stagger = {
  hidden: {},
  show: { transition: { staggerChildren: 0.06 } },
};

export function ConceptGrid({ concepts }: { concepts: ConceptMeta[] }) {
  return (
    <motion.div
      variants={stagger}
      initial="hidden"
      animate="show"
      className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3"
    >
      {concepts.map((c) => (
        <motion.div key={c.slug} variants={fadeUp}>
          <ConceptCard concept={c} index={CONCEPT_ORDER.indexOf(c.slug)} />
        </motion.div>
      ))}
    </motion.div>
  );
}
