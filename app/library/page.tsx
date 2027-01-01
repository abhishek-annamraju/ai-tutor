import { getCurriculum, getCurriculumStats } from "@/lib/curriculum";
import { LibraryExplorer } from "@/components/library/LibraryExplorer";
import { SUBDOMAINS } from "@/lib/topics";

export const metadata = { title: "Library — Learning Lab" };

const key = (track: string, title: string) => `${track}|${title.trim().toLowerCase()}`;

export default function LibraryPage() {
  const rows = getCurriculum();
  const stats = getCurriculumStats();
  const tracks = Array.from(new Set(rows.map((r) => r.track)));

  // Matched by name, since a few lessons are numbered differently from the source rows.
  const slugs = new Map(
    SUBDOMAINS.flatMap((s) => s.topics.filter((t) => t.hasLesson).map((t) => [key(s.track, t.title), t.slug] as const))
  );
  const lessons = Object.fromEntries(rows.flatMap((r) => (slugs.has(key(r.track, r.topic)) ? [[r.id, slugs.get(key(r.track, r.topic))!]] : [])));

  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <p className="text-sm text-muted">The AI &amp; Machine Learning curriculum</p>
      <h1 className="mt-1 text-3xl font-semibold tracking-tight text-balance">
        {stats.totalTopics.toLocaleString()} topics, {stats.totalTracks} tracks.
      </h1>
      <p className="mt-3 max-w-2xl text-muted">
        Search every topic in the source curriculum and read its original notes. Where a lesson is ready, you can open it
        from here.
      </p>

      <div className="mt-8">
        <LibraryExplorer rows={rows} tracks={tracks} lessons={lessons} />
      </div>
    </div>
  );
}
