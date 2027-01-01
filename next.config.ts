import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // The tutor reads the lesson text at request time, so it has to ship with that function.
  outputFileTracingIncludes: {
    "/api/tutor": ["./data/ai-lessons/*.md", "./data/biotech-curriculum.csv"],
  },
};

export default nextConfig;
