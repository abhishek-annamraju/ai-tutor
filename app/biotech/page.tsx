import type { Metadata } from "next";
import { ProgramHome } from "@/components/program/ProgramHome";

export const metadata: Metadata = {
  title: "Biotech & Drug Discovery — Learning Lab",
  description: "1,900 plain-language lessons from DNA to approved medicines.",
};

export default function BiotechPage() {
  return <ProgramHome program="biotech" />;
}
