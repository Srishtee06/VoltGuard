"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  Activity,
  ArrowRight,
  CheckCircle2,
  Cpu,
  Languages,
  Lock,
  Navigation,
  ShieldAlert,
  Wrench,
  Zap,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { LandingDashboardPreview } from "@/components/LandingDashboardPreview";
import { LandingEcosystemSection } from "@/components/LandingEcosystemSection";
import { ScrollJourneySection } from "@/components/ScrollJourneySection";
import { BrandMark, VoltGuardLogoIcon } from "@/components/BrandMark";

const NETWORK_STATS = [
  { value: "100M+", label: "Battery Swaps Completed" },
  { value: "1,500+", label: "Swap Stations Across India" },
  { value: "80+", label: "Tier-1, 2 & 3 Cities" },
  { value: "100K+", label: "Monthly Active Drivers" },
];

const FEATURES = [
  {
    icon: Cpu,
    title: "XGBoost Fault Classifier",
    badge: "XGB-FaultNet v2.4",
    desc: "Pinpoints Charger Relay Failure (78%), Grid Dip (15%), or BMS Lockout (7%) in under a second with transparent feature importances.",
    tone: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
  },
  {
    icon: ShieldAlert,
    title: "Hard-Coded Safety Gate",
    badge: "Zero LLM Override",
    desc: "Deterministic rules permanently lock out partner DIY checks whenever smoke, burning smell, or IR temp ≥ 70°C triggers.",
    tone: "text-red-600 bg-red-50 border-red-200/70",
  },
  {
    icon: Languages,
    title: "Vernacular Partner Flow",
    badge: "EN / हिंदी + Voice",
    desc: "Mobile-first single-step guided checks with clear native Hindi voice prompts and instant LED photo capture.",
    tone: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
  },
  {
    icon: Navigation,
    title: "Driver Shield Rerouting",
    badge: "Proactive Queue",
    desc: "Redirects approaching swap drivers to nearby healthy Battery Smart hubs with priority credits before queues form.",
    tone: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
  },
  {
    icon: Wrench,
    title: "Parts-in-Bag Dispatch",
    badge: "First-Visit Fix",
    desc: "Matches certified technicians by fault class and pre-packs exact spares (40A Relay, Multimeter, Thermal Pad) before departure.",
    tone: "text-amber-700 bg-amber-50 border-amber-200/70",
  },
  {
    icon: Lock,
    title: "Proof-of-Charge Lock",
    badge: "54V / 18A Verified",
    desc: "Ticket closure stays strictly locked until live telemetry sustains a steady 54V / 18A charge cycle across 3 consecutive ticks.",
    tone: "text-emerald-700 bg-emerald-50 border-emerald-200/70",
  },
];

export default function LandingPage() {
  const [heroParallax, setHeroParallax] = useState(0);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      window.cancelAnimationFrame(raf);
      raf = window.requestAnimationFrame(() => {
        setHeroParallax(Math.min(48, window.scrollY * 0.08));
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.cancelAnimationFrame(raf);
    };
  }, []);

  return (
    <div className="min-h-screen bg-white text-[#0F172A]">
      <Navbar />

      <main className="overflow-x-clip">
        {/* Hero Copy */}
        <section className="mx-auto max-w-4xl px-4 pt-12 text-center sm:px-6 sm:pt-16">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-emerald-50/60 px-3.5 py-1 text-xs font-semibold text-emerald-800">
            <span className="h-1.5 w-1.5 rounded-full bg-[#16C762]" />
            VoltGuard × Battery Smart · Track 3: Station Back in Service
          </div>

          <h1 className="text-[44px] font-bold leading-[1.04] tracking-[-0.035em] text-[#0D25A8] sm:text-[66px]">
            Powering Every Ride
            <span className="mt-1 block font-serif text-[50px] font-normal italic tracking-[-0.02em] text-transparent bg-clip-text bg-gradient-to-r from-[#16A34A] via-[#16C762] to-[#10B981] sm:text-[74px]">
              in Just 2 Minutes
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-slate-600 sm:text-[17px]">
            India&apos;s connected 3D EV swapping ecosystem backed by autonomous diagnostics,
            hard-coded safety gates, and verified{" "}
            <span className="font-mono text-[14px] font-semibold text-slate-900">
              54V / 18A
            </span>{" "}
            uptime.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/console"
              className="group inline-flex items-center gap-2 rounded-full bg-[#16C762] px-7 py-3.5 text-[14px] font-bold text-white shadow-[0_12px_36px_-8px_rgba(22,199,98,0.55)] transition-all hover:-translate-y-0.5 hover:bg-emerald-600"
            >
              Open Live Command Center
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/safety"
              className="inline-flex items-center gap-2 rounded-full border border-[#DCE5DF] bg-white px-6 py-3.5 text-[14px] font-semibold text-[#0D25A8] transition hover:border-[#0D25A8]"
            >
              Safety Center
            </Link>
          </div>
        </section>

        {/* FULL-BLEED BORDERLESS 3D ISOMETRIC WORLD — MELTS DIRECTLY INTO SCREEN */}
        <section
          className="relative mx-auto -mt-2 w-full max-w-[1440px] sm:-mt-6"
          style={{
            transform: `translateY(${heroParallax.toFixed(1)}px)`,
            transition: "transform 120ms linear",
          }}
        >
          <div className="relative aspect-[16/9] w-full">
            <img
              src="/images/hero-world.jpg"
              alt="Seamless 3D isometric VoltGuard Battery Smart EV city diorama"
              className="vg-world-blend h-full w-full object-cover"
            />

            {/* Crisp "VoltGuard" Sign Directly on Top of the HQ Building Roof */}
            <div
              className="pointer-events-none hidden sm:flex items-center gap-1.5 rounded-md bg-white/95 px-2.5 py-1 shadow-[0_6px_18px_rgba(13,37,168,0.18)] border border-[#DCE3F2] absolute left-[46%] top-[19%] -translate-x-1/2"
              style={{ transform: "translate(-50%, 0) rotate(-14deg) skewX(18deg)" }}
            >
              <VoltGuardLogoIcon size={15} />
              <span className="text-[11px] font-extrabold tracking-tight text-[#0D25A8]">
                VoltGuard
              </span>
            </div>

            {/* White Vertical Isometric "VoltGuard" Totem Poles with Official Logo */}
            <div className="pointer-events-none hidden md:flex h-24 w-8 flex-col items-center justify-center gap-2 rounded-sm border border-[#D8E1F2] bg-white shadow-[0_8px_20px_rgba(13,37,168,0.14)] border-t-4 border-t-[#18F24B] py-1.5 absolute left-[18%] top-[43%]">
              <VoltGuardLogoIcon size={15} />
              <span className="-rotate-90 whitespace-nowrap text-[7.5px] font-extrabold tracking-wide text-[#0D25A8] mt-3">
                VoltGuard
              </span>
            </div>
            <div className="pointer-events-none hidden md:flex h-24 w-8 flex-col items-center justify-center gap-2 rounded-sm border border-[#D8E1F2] bg-white shadow-[0_8px_20px_rgba(13,37,168,0.14)] border-t-4 border-t-[#18F24B] py-1.5 absolute right-[38%] bottom-[27%]">
              <VoltGuardLogoIcon size={15} />
              <span className="-rotate-90 whitespace-nowrap text-[7.5px] font-extrabold tracking-wide text-[#0D25A8] mt-3">
                VoltGuard
              </span>
            </div>

            {/* Crisp Interactive Callouts over 3D City */}
            <Link
              href="/partner"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8E5] bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-emerald-300 absolute left-[10%] top-[28%]"
            >
              <span className="h-2 w-2 rounded-full bg-[#16C762]" />
              Partner App
            </Link>

            <Link
              href="/console"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8E5] bg-white/95 px-3.5 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-emerald-300 absolute left-1/2 -translate-x-1/2 top-[6%]"
            >
              <Zap className="h-3.5 w-3.5 fill-[#16C762] text-[#16C762]" />
              Quick battery swapping
            </Link>

            <Link
              href="/console"
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8E5] bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-emerald-300 absolute right-[25%] bottom-[20%]"
            >
              <span className="h-2 w-2 rounded-full bg-[#0D25A8]" />
              Driver App
            </Link>

            <Link
              href="/console"
              className="absolute bottom-6 right-6 inline-flex items-center gap-2 rounded-full border border-[#E2E8E5] bg-white/95 px-4 py-2 text-xs font-bold text-slate-900 shadow-lg backdrop-blur-md transition hover:scale-[1.03]"
            >
              <span className="h-2 w-2 rounded-full bg-[#16C762] animate-pulse" />
              <Activity className="h-3.5 w-3.5 text-emerald-600" />
              98.2% Network Uptime
              <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
            </Link>
          </div>
        </section>

        {/* Real Battery Smart Scale Stats */}
        <section className="mx-auto mt-10 max-w-5xl px-4 sm:px-6">
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-[#E6ECE9] bg-white p-6 shadow-sm sm:grid-cols-4 sm:p-8">
            {NETWORK_STATS.map((s) => (
              <div key={s.label} className="text-center sm:text-left">
                <div className="font-mono text-3xl font-bold tracking-tight tabular-nums text-[#0D25A8] sm:text-4xl">
                  {s.value}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* SCROLL-DRIVEN E-RICKSHAW JOURNEY SECTION (matching Screenshot 3!) */}
        <div className="mt-16">
          <ScrollJourneySection />
        </div>

        {/* Illustrated People & World Cards + Ecosystem Deep Dive + Impact Calculator */}
        <div className="mx-auto mt-20 max-w-5xl px-4 sm:px-6">
          <LandingEcosystemSection />
        </div>

        {/* Live Ops Console Preview */}
        <section className="mx-auto mt-24 max-w-5xl px-4 sm:px-6">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              Behind the Scenes · VoltGuard Ops
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Autonomous Recovery Keeping Every Hub Online
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Every station in the 3D network reports live telemetry into one calm,
              zero-guesswork command console.
            </p>
          </div>
          <LandingDashboardPreview />
        </section>

        {/* Capabilities Grid */}
        <section id="features" className="mx-auto mt-24 max-w-5xl scroll-mt-28 px-4 sm:px-6">
          <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
                Safety &amp; Autonomy
              </span>
              <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                Built for Field Safety &amp; Zero Guesswork
              </h2>
            </div>
            <Link
              href="/safety"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0D25A8] hover:underline"
            >
              Visit Safety Center
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {FEATURES.map((f) => {
              const Icon = f.icon;
              return (
                <div
                  key={f.title}
                  className="rounded-2xl border border-[#E2E8E5] bg-white p-5 shadow-[0_6px_24px_-12px_rgba(15,23,42,0.07)] transition hover:border-emerald-200 hover:shadow-[0_12px_32px_-12px_rgba(34,197,94,0.18)]"
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl border ${f.tone}`}
                    >
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#F1F5FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0D25A8]">
                      {f.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-bold tracking-tight text-slate-900">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-[13px] leading-relaxed text-slate-600">
                    {f.desc}
                  </p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bottom CTA */}
        <section className="mx-auto mb-20 mt-20 max-w-5xl px-4 sm:px-6">
          <div className="rounded-3xl bg-[#0D25A8] px-6 py-10 text-white shadow-2xl sm:px-10">
            <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5EEAD4]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Join 1,500+ Swap Stations Nationwide
                </div>
                <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                  Ready to explore VoltGuard Ops live?
                </h2>
                <p className="mt-1.5 text-sm text-blue-100/85">
                  Launch the command console, test the Hindi partner flow, or join our network.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/join"
                  className="inline-flex items-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Join Our Network
                </Link>
                <Link
                  href="/console"
                  className="inline-flex items-center gap-2 rounded-full bg-[#16C762] px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
                >
                  Launch Console
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8E5] bg-white py-8">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 text-xs text-slate-500 sm:flex-row sm:px-6">
          <BrandMark variant="light" size={22} />
          <p>
            VoltGuard Ops × Battery Smart · HackSmart 2.0 (Track 3: Station Back in Service)
          </p>
        </div>
      </footer>
    </div>
  );
}
