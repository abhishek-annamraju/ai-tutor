import { notFound } from "next/navigation";
import { BiotechTrackView } from "@/components/biotech/BiotechTrackView";
import { BIOTECH_TRACKS, getBiotechTrack } from "@/lib/biotech/topics";

export function generateStaticParams() {
  return BIOTECH_TRACKS.map((t) => ({ track: t.slug }));
}

export async function generateMetadata({ params }: PageProps<"/biotech/[track]">) {
  const track = getBiotechTrack((await params).track);
  return { title: `${track?.name ?? "Biotech"} — Learning Lab` };
}

export default async function BiotechTrackPage({ params }: PageProps<"/biotech/[track]">) {
  const { track } = await params;
  if (!getBiotechTrack(track)) notFound();
  return <BiotechTrackView slug={track} />;
}
