# AI & ML lessons written as notes

Most AI & ML lessons are plain text in `data/ai-lessons/`, one Markdown file per track. The file is named after
the track, with "&" written as "and": *CNN & Computer Vision* is `cnn-and-computer-vision.md`.

`lib/ai-notes.ts` reads the files and `lib/notes/lesson.ts` turns each note into a lesson: a guess first, then the
idea, the parts to uncover, and a short check. The questions are made from the notes themselves, using the
neighbouring topics for the wrong answers.

## One lesson

```
## rag-chunking | rag/chunking
Idea: one or two plain sentences.
How it works:
 - a point
 - another point
Simple math: a small worked example with real numbers.
Think of it like: an everyday picture.
Remember: one short line.
```

- The heading is the topic's slug from `lib/topics.ts`. After `|` you can attach an interactive visualization as
  `kind/focus`. The kinds are the `case` names in `components/visualizations/TopicViz.tsx`. Only attach one that
  really shows the idea.
- It starts with `Idea` and ends with `Remember` (75 characters at most, because it is also used as an answer).
- At least two sections go in between. Their labels are up to you.
- Every `Remember` line and every `Think of it like` picture must be unique across all files. Some topics appear in
  several tracks, so write each one from that track's point of view.

## Adding a lesson

1. Add the topic to its subdomain in `lib/topics.ts` with `T(id, title, slug)`.
2. Write the note in the track's file.
3. Run `npx vitest run lib/ai-lessons.test.ts`, which checks all of the rules above.

The notes were written from general knowledge, not checked against sources line by line. Product names, prices and
"latest" models go out of date first.
