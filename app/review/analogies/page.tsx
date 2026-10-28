import type { Metadata } from "next";
import { AnalogyReview } from "@/components/analogy/AnalogyReview";

export const metadata: Metadata = {
  title: "Analogy review — Learning Lab",
  robots: { index: false, follow: false },
};

export default function AnalogyReviewPage() {
  return <AnalogyReview />;
}
