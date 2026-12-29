import { redirect } from "next/navigation";

/**
 * Everything is free, so there is nothing to sell: old links to the pricing page go Home. The plans and
 * checkout preview (components/pricing/PricingView.tsx, lib/pricing.ts) are kept in case that changes.
 */
export default function PricingPage() {
  redirect("/");
}
