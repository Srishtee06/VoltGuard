import React from "react";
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
import { BrandMark } from "@/components/BrandMark";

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
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#EFFAF4_0%,_#F6FBF8_42%,_#FFFFFF_100%)] text-[#0F172A]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
        {/* Hero Copy */}
        <div className="mx-auto max-w-3xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200/90 bg-white/95 px-3.5 py-1 text-xs font-semibold text-emerald-800 shadow-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E]" />
            India&apos;s Largest EV Battery-Swapping Network · Upgraded with VoltGuard Ops
          </div>

          <h1 className="text-[44px] font-bold leading-[1.04] tracking-[-0.035em] text-[#0F172A] sm:text-[66px]">
            Powering Every Ride
            <span className="mt-1 block font-serif text-[50px] font-normal italic tracking-[-0.02em] text-transparent bg-clip-text bg-gradient-to-r from-[#16A34A] via-[#22C55E] to-[#10B981] sm:text-[74px]">
              in Just 2 Minutes
            </span>
          </h1>

          <p className="mx-auto mt-5 max-w-xl text-[16px] leading-relaxed text-slate-600 sm:text-[17px]">
            A vibrant, neighborhood-powered EV world backed by autonomous fault diagnosis,
            hard-coded safety lockouts, and verified{" "}
            <span className="font-mono text-[14px] font-semibold text-slate-900">
              54V / 18A
            </span>{" "}
            station uptime.
          </p>

          <div className="mt-7 flex flex-wrap items-center justify-center gap-3.5">
            <Link
              href="/console"
              className="group inline-flex items-center gap-2 rounded-full bg-[#22C55E] px-7 py-3.5 text-[14px] font-bold text-white shadow-[0_12px_36px_-8px_rgba(34,197,94,0.55)] transition-all hover:-translate-y-0.5 hover:bg-emerald-600 active:translate-y-0"
            >
              Open Live Command Center
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/partner"
              className="inline-flex items-center gap-2 rounded-full border border-[#DCE5DF] bg-white px-6 py-3.5 text-[14px] font-semibold text-slate-800 shadow-sm transition hover:border-emerald-300"
            >
              Try Partner Mobile View
            </Link>
          </div>
        </div>

        {/* Panoramic 3D Isometric Battery Smart World Banner with Interactive Floating Callouts */}
        <div className="relative mx-auto mt-10 max-w-6xl">
          <div
            className="pointer-events-none absolute -inset-4 rounded-[44px] bg-gradient-to-r from-emerald-200/35 via-blue-200/25 to-emerald-200/35 blur-3xl"
            aria-hidden="true"
          />
          <div className="relative overflow-hidden rounded-[32px] border border-[#E2E8E5] bg-white p-2 shadow-[0_24px_80px_-22px_rgba(15,23,42,0.16)] sm:p-3">
            <div className="relative aspect-[16/9] w-full overflow-hidden rounded-[24px] bg-white">
              <img
                src="/images/hero-world.jpg"
                alt="3D isometric Battery Smart EV city diorama featuring swap stations, HQ hub, e-rickshaws, scooters, solar panels, and wind turbines"
                className="h-full w-full object-cover"
              />

              {/* Crisp clickable floating callouts matching Battery Smart's 3D world */}
              <Link
                href="/partner"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8E5] bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-emerald-300 absolute left-[12%] top-[30%]"
              >
                <span className="h-2 w-2 rounded-full bg-[#22C55E]" />
                Partner App
              </Link>

              <Link
                href="/console"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8E5] bg-white/95 px-3.5 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-emerald-300 absolute left-1/2 -translate-x-1/2 top-[7%]"
              >
                <Zap className="h-3.5 w-3.5 fill-[#22C55E] text-[#22C55E]" />
                Quick battery swapping
              </Link>

              <Link
                href="/console"
                className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-[#E2E8E5] bg-white/95 px-3 py-1.5 text-[11px] font-bold text-[#0F172A] shadow-[0_8px_24px_rgba(15,23,42,0.12)] backdrop-blur-md transition hover:-translate-y-0.5 hover:border-emerald-300 absolute right-[28%] bottom-[22%]"
              >
                <span className="h-2 w-2 rounded-full bg-[#0D25A8]" />
                Driver App
              </Link>

              <Link
                href="/console"
                className="absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-[#E2E8E5] bg-white/95 px-4 py-2 text-xs font-bold text-slate-900 shadow-lg backdrop-blur-md transition hover:scale-[1.03]"
              >
                <span className="h-2 w-2 rounded-full bg-[#22C55E] animate-pulse" />
                <Activity className="h-3.5 w-3.5 text-emerald-600" />
                98.2% Network Uptime
                <ArrowRight className="h-3.5 w-3.5 text-emerald-600" />
              </Link>
            </div>
          </div>
        </div>

        {/* Real Battery Smart Scale Stats */}
        <section className="mx-auto mt-12 max-w-5xl">
          <div className="grid grid-cols-2 gap-4 rounded-3xl border border-[#E2E8E5] bg-white p-6 shadow-sm sm:grid-cols-4 sm:p-8">
            {NETWORK_STATS.map((s) => (
              <div key={s.label} className="text-center sm:text-left">
                <div className="font-mono text-3xl font-bold tracking-tight tabular-nums text-slate-900 sm:text-4xl">
                  {s.value}
                </div>
                <div className="mt-1 text-xs font-medium text-slate-500">{s.label}</div>
              </div>
            ))}
          </div>
        </section>

        {/* Illustrated People & World Cards + Ecosystem Deep Dive + Impact Calculator */}
        <div className="mx-auto mt-20 max-w-5xl">
          <LandingEcosystemSection />
        </div>

        {/* Live Ops Console Preview */}
        <section className="mx-auto mt-24 max-w-5xl">
          <div className="text-center">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              Behind the Scenes · VoltGuard Ops
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Autonomous Recovery Keeping Every Hub Online
            </h2>
            <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
              Every station in the illustrated network reports live telemetry into one calm,
              zero-guesswork command console.
            </p>
          </div>
          <LandingDashboardPreview />
        </section>

        {/* Capabilities Grid */}
        <section id="features" className="mx-auto mt-24 max-w-5xl scroll-mt-28">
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
              href="/architecture"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
            >
              Inspect architecture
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
                    <span className="rounded-full bg-[#F2F5F4] px-2.5 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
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
        <section className="mx-auto mt-20 max-w-5xl rounded-3xl border border-emerald-900/20 bg-[#0F172A] px-6 py-10 text-white shadow-2xl sm:px-10">
          <div className="flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
            <div>
              <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#22C55E]">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Offline / Local Demo Mode Ready
              </div>
              <h2 className="mt-2 text-2xl font-bold tracking-tight sm:text-3xl">
                Walk through a full station recovery in under 60 seconds
              </h2>
              <p className="mt-1.5 text-sm text-slate-400">
                Pre-seeded with 8 Mumbai/Thane &amp; Delhi-NCR hubs, Driver Shield rerouting, and
                clear Hindi voice guidance.
              </p>
            </div>
            <Link
              href="/console"
              className="shrink-0 inline-flex items-center gap-2 rounded-full bg-[#22C55E] px-6 py-3 text-sm font-bold text-white transition hover:bg-emerald-500"
            >
              Launch Console
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#E2E8E5] bg-white/70 py-8">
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
