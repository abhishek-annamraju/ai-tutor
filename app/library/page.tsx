import { getCurriculum, getCurriculumStats } from "@/lib/curriculum";
import { LibraryExplorer } from "@/components/library/LibraryExplorer";

export const metadata = { title: "Library — Learning Lab" };

export default function LibraryPage() {
  const rows = getCurriculum();
  const stats = getCurriculumStats();
  const tracks = Array.from(new Set(rows.map((r) => r.track)));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">The AI &amp; Machine Learning curriculum</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">
        {stats.totalTopics.toLocaleString()} topics, {stats.totalTracks} tracks.
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        This is the source curriculum the 12 concepts in <em>Learn</em> were pulled from — everything from linear
        algebra to LLMOps to frontier AI interview questions. It&apos;s a reference for now; each entry becomes a
        fully interactive lesson as the Learning Lab grows past V0.
      </p>

      <div className="mt-8">
        <LibraryExplorer rows={rows} tracks={tracks} />
      </div>
    </div>
  );
}
