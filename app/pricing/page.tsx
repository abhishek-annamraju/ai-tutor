import type { Metadata } from "next";
import { PricingView } from "@/components/pricing/PricingView";
import { getDistricts } from "@/lib/districts";

export const metadata: Metadata = {
  title: "Pricing — Learning Lab",
  description: "Unlock more tracks and redeem your Discovery Credits for up to 50% off.",
};

export default function PricingPage() {
  // All curriculum tracks (server-derived from the CSV), so single/bundle plans can pick which to unlock.
  const tracks = getDistricts().map((d) => ({ name: d.name, topics: d.topicCount }));
  return <PricingView tracks={tracks} />;
}
