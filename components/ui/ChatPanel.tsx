"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { Niv } from "@/components/ui/Niv";
import { TUTOR_NAME } from "@/lib/nivara";
import { useAnalogyStore } from "@/lib/analogy/store";

type Message = { role: "user" | "assistant"; content: string };

export function ChatPanel({ conceptSlug, suggestedQuestion }: { conceptSlug: string; suggestedQuestion?: string }) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // When a world is selected, the tutor explains follow-ups through that world (and ties back to the real concept).
  const world = useAnalogyStore((s) => s.world);

  async function send(question: string) {
    if (!question.trim() || loading) return;
    const nextMessages: Message[] = [...messages, { role: "user", content: question }];
    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    setError(null);

    try {
      const res = await fetch("/api/tutor", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ conceptSlug, question, history: messages, world: world === "off" ? undefined : world }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Something went wrong.");
      setMessages([...nextMessages, { role: "assistant", content: data.reply }]);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : `Couldn't reach ${TUTOR_NAME}. Make sure ANTHROPIC_API_KEY is configured.`
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center gap-2 border-b border-border pb-2">
        <Niv emotion={loading ? "thinking" : "happy"} size={52} bob={!loading} />
        <div className="leading-tight">
          <p className="text-sm font-semibold text-foreground">{TUTOR_NAME}</p>
          <p className="text-[11px] text-muted">your learning companion</p>
        </div>
      </div>

      {messages.length === 0 && suggestedQuestion && (
        <button
          onClick={() => send(suggestedQuestion)}
          className="w-fit rounded-full border border-border bg-surface-2 px-3 py-1.5 text-left text-xs text-muted transition-colors hover:text-foreground"
        >
          Try asking: &ldquo;{suggestedQuestion}&rdquo;
        </button>
      )}

      <div className="flex max-h-80 flex-col gap-3 overflow-y-auto">
        <AnimatePresence initial={false}>
          {messages.map((m, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className={
                m.role === "user"
                  ? "ml-auto max-w-[85%] rounded-2xl rounded-br-sm bg-accent px-4 py-2 text-sm text-[#062430]"
                  : "mr-auto max-w-[85%] rounded-2xl rounded-bl-sm bg-surface-2 px-4 py-2 text-sm"
              }
            >
              {m.content}
            </motion.div>
          ))}
        </AnimatePresence>
        {loading && (
          <div className="mr-auto flex gap-1 rounded-2xl rounded-bl-sm bg-surface-2 px-4 py-3">
            {[0, 1, 2].map((i) => (
              <motion.span
                key={i}
                className="size-1.5 rounded-full bg-muted"
                animate={{ opacity: [0.3, 1, 0.3] }}
                transition={{ repeat: Infinity, duration: 1, delay: i * 0.15 }}
              />
            ))}
          </div>
        )}
      </div>

      {error && <p className="text-xs text-danger">{error}</p>}

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex gap-2"
      >
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={`Ask ${TUTOR_NAME} about this concept…`}
          className="min-w-0 flex-1 rounded-full border border-border bg-background px-4 py-2 text-sm outline-none focus:ring-2 focus:ring-accent"
        />
        <Button type="submit" disabled={loading || !input.trim()}>
          Ask
        </Button>
      </form>
    </div>
  );
}
