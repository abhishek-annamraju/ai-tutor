import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { MotionConfig } from "framer-motion";
import NavBar from "@/components/ui/NavBar";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Learning Lab — Understand ML/DL/AI",
  description:
    "An interactive learning engine for ML, DL, and AI: context, visuals, simulations, and an AI tutor that knows what you actually understand.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${geistSans.variable} ${geistMono.variable} h-full scroll-smooth`}>
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <MotionConfig reducedMotion="user">
          <NavBar />
          <main className="flex-1">{children}</main>
        </MotionConfig>
      </body>
    </html>
  );
}
