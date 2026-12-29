import type { Metadata } from "next";
import { BiotechHome } from "@/components/biotech/BiotechHome";

export const metadata: Metadata = {
  title: "Biotech & Drug Discovery — Learning Lab",
  description: "1,900 plain-language lessons from DNA to approved medicines.",
};

export default function BiotechPage() {
  return <BiotechHome />;
}
