import { notFound } from "next/navigation";
import { ProgramTrackView } from "@/components/program/ProgramTrackView";
import { TRACKS } from "@/lib/programs";

const tracks = TRACKS["biotech"];

export function generateStaticParams() {
  return tracks.map((t) => ({ track: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/biotech/[track]">) {
  const { track } = await params;
  return { title: `${tracks.find((t) => t.slug === track)?.name ?? "Track"} — Learning Lab` };
}

export default async function BiotechTrackPage({ params }: PageProps<"/biotech/[track]">) {
  const { track } = await params;
  if (!tracks.some((t) => t.slug === track)) notFound();
  return <ProgramTrackView program="biotech" slug={track} />;
}
