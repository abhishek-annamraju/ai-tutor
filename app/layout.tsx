import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import NavBar from "@/components/ui/NavBar";
import { PageTransition } from "@/components/ui/PageTransition";
import { CelebrationToast } from "@/components/ui/CelebrationToast";
import { CreditToast } from "@/components/credits/CreditToast";
import { PlanetSync } from "@/components/ui/PlanetSync";
import { PlanetGate } from "@/components/onboarding/PlanetGate";
import { ProgramGate } from "@/components/onboarding/ProgramGate";
import { TutorGuide } from "@/components/ui/TutorGuide";
import { SyncProvider } from "@/components/sync/SyncProvider";
import "./globals.css";

// Apply the saved planet theme before first paint so there's no flash of the default palette.
const PLANET_INIT = `try{var s=JSON.parse(localStorage.getItem('nivara-planet')||'null');var p=s&&s.state&&s.state.planet;if(p==='aeris'||p==='nivara')document.documentElement.dataset.planet=p;}catch(e){}`;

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
      <head>
        <script dangerouslySetInnerHTML={{ __html: PLANET_INIT }} />
      </head>
      <body className="min-h-full flex flex-col bg-background text-foreground antialiased">
        <PlanetSync />
        <SyncProvider />
        <NavBar />
        <main className="flex-1">
          <PageTransition>{children}</PageTransition>
        </main>
        <CelebrationToast />
        <CreditToast />
        <PlanetGate />
        <ProgramGate />
        <TutorGuide />
      </body>
    </html>
  );
}
