import type { Block } from "@/lib/biotech/parse";

/**
 * Section text follows its "Label:" in the source, so it often starts in lower case; as a paragraph
 * under a heading it needs a capital. Leaves names like mRNA, p53 and pH alone.
 */
const capitalise = (s: string) => (/^(a|[a-z]{2,})(?=[\s,.;:!?'-]|$)/.test(s) ? s[0].toUpperCase() + s.slice(1) : s);

/** Renders one section of lesson text: paragraphs and lists exactly as written in the curriculum. */
export function LessonText({ blocks, className = "" }: { blocks: Block[]; className?: string }) {
  return (
    <div className={`max-w-[65ch] space-y-3 leading-relaxed ${className}`}>
      {blocks.map((b, i) => {
        if (b.kind === "text") return <p key={i}>{i === 0 ? capitalise(b.text) : b.text}</p>;
        const List = b.ordered ? "ol" : "ul";
        return (
          <List key={i} className={`space-y-1.5 pl-5 marker:text-accent ${b.ordered ? "list-decimal" : "list-disc"}`}>
            {b.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </List>
        );
      })}
    </div>
  );
}
