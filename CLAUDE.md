@AGENTS.md

# Learning Lab — Product & UX Principles

Apply these automatically to any UI/UX or product work in this repo, not just when explicitly reminded.

**Core loop:** every concept should move the learner through
CURIOUS → PREDICT → INTERACT → DISCOVER → UNDERSTAND → APPLY → MASTER → PROGRESS.
Prefer QUESTION → THINK → PREDICT → INTERACT → REVEAL → EXPLAIN → APPLY over HEADING → PARAGRAPH → CARD → PARAGRAPH.
Don't explain something the learner could discover through a well-designed interaction first.

**Design:** keep the existing light, clean visual identity and design system (`lib/theme.ts`, `Card`/`Pill`/`Button`).
Don't reach for more cards/gradients/shadows/color to fix a boring screen — first ask whether the learner should
discover, predict, manipulate, see a transformation, solve, get feedback, or hit a milestone instead. One primary
cognitive task at a time. Progressive disclosure over showing everything at once.

**Visualizations** are the product's strongest asset — treat them as interactive experiments, not illustrations,
and as the hero when they're the best way to teach something. Real computation only, never faked. Where it fits:
question → prediction → manipulation → real computation → animated result → explanation.

**Gamification:** sophisticated, for adult learners. Discovery, prediction, experimentation, challenges, mastery,
progression, meaningful milestones. No badges/points/coins/random rewards. The learner should feel their
capability increasing, not that they're playing a kids' app.

**Motion:** communicates transformation, causality, feedback, state, progression, or achievement — never added
because a screen "looks empty." Micro-interactions for ordinary actions, stronger animation for learning moments,
stronger feedback for mastery, real celebration only for meaningful milestones. Framer Motion for component/UI
animation, CSS/SVG for continuous environmental animation — no new animation library. Always respect
`prefers-reduced-motion`, scoped to the animating element, never a blanket rule (a past blanket
`prefers-reduced-motion` + global `MotionConfig` regression once killed every animation in the app — see git
history around that revert).

**Use it / application:** should feel like MISSION → THINK → COMMIT → REVEAL → EXPLAIN → NEXT, testing whether
the learner can actually use the concept — not four things to read.

**Journey path:** a living representation of progress, not decoration. Completed / current / mastery / checkpoint
/ cluster-milestone states should feel meaningfully different. The learner should always know where they are,
what they've done, what they're working toward, and what's next.

**AI tutor:** integrated into the learning moment (clarify misconceptions, hints, Socratic questions, connect to
the current visualization) — not a generic chatbot bolted onto the page. Keep answers short.

**Consistency:** inspect and reuse existing components, tokens, animation patterns, visualization patterns, the
theme system, and the mastery system before creating anything new. No duplicate components or one-off patterns
without a real reason.

**Accessibility & responsiveness:** everything must work with animation off, via keyboard, with visible focus,
semantic HTML, and without relying on color alone. Mobile is first-class — don't just shrink desktop layouts;
visualizations, flips, and challenges need their own touch-friendly treatment.

**Engineering quality:** don't trade code quality for polish. Run lint, typecheck, and build after meaningful
changes; fix failures rather than skip them.

**Before adding anything, ask:** "Does this make learning more interesting, understandable, interactive,
memorable, or rewarding?" If not, don't add it. And don't redesign blindly — inspect what's already working
(real-computation visualizations, the learning loop, journey path, mastery system, AI tutor, checkpoints,
challenges, interview mode) before changing it.
