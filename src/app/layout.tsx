import type { Metadata } from "next";
import "./globals.css";
import { VoltGuardProvider } from "@/lib/context";

export const metadata: Metadata = {
  title: "VoltGuard Ops — Autonomous Station Recovery | Battery Smart",
  description:
    "Zero-guesswork, safety-first autonomous recovery command console for Battery Smart swap stations. HackSmart 2.0 · Track 3: Station Back in Service.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500;600&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        className="font-sans antialiased"
        style={{
          ["--font-inter" as string]: "'Inter'",
          ["--font-instrument-serif" as string]: "'Instrument Serif'",
          ["--font-jetbrains-mono" as string]: "'JetBrains Mono'",
        }}
      >
        <VoltGuardProvider>{children}</VoltGuardProvider>
      </body>
    </html>
  );
}
