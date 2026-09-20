import type { Metadata } from "next";
import { PricingView } from "@/components/pricing/PricingView";

export const metadata: Metadata = {
  title: "Pricing — Learning Lab",
  description: "Unlock more tracks and redeem your Discovery Credits for up to 50% off.",
};

export default function PricingPage() {
  return <PricingView />;
}
