import { notFound } from "next/navigation";
import { getChallenge, CHALLENGES } from "@/lib/challenges";
import { ChallengeView } from "@/components/challenge/ChallengeView";

export function generateStaticParams() {
  return CHALLENGES.map((c) => ({ id: c.id }));
}

export default async function ChallengePage({ params }: PageProps<"/challenge/[id]">) {
  const { id } = await params;
  const challenge = getChallenge(id);
  if (!challenge) notFound();
  return <ChallengeView challenge={challenge} />;
}
