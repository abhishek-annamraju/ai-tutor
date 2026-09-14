import { notFound } from "next/navigation";
import { getCheckpoint, CHECKPOINTS } from "@/lib/checkpoints";
import { CheckpointView } from "@/components/checkpoint/CheckpointView";

export function generateStaticParams() {
  return CHECKPOINTS.map((c) => ({ id: c.id }));
}

export default async function CheckpointPage({ params }: PageProps<"/checkpoint/[id]">) {
  const { id } = await params;
  const checkpoint = getCheckpoint(id);
  if (!checkpoint) notFound();
  return <CheckpointView checkpoint={checkpoint} />;
}
