"use client";

import React, { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Navigation,
  Store,
  Truck,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

type JoinRole = "station-partner" | "fleet-partner" | "driver" | "careers";

const ROLE_DATA: Record<
  JoinRole,
  {
    label: string;
    badge: string;
    title: string;
    subtitle: string;
    image: string;
    highlights: string[];
    metrics: { value: string; label: string }[];
    cta: string;
  }
> = {
  "station-partner": {
    label: "Station Partner",
    badge: "Smartpreneur Franchise",
    title: "Turn Your Storefront into a VoltGuard Swap Hub",
    subtitle:
      "Asset-light, plug-and-play swapping stations with zero-guesswork Hindi voice operations, automatic maintenance alerts, and recurring monthly income.",
    image: "/images/partner-store.jpg",
    highlights: [
      "Plug-and-play cabinet installed in under 72 hours",
      "Native Hindi & English voice-guided daily checks",
      "Hard-coded Safety Gate protects staff from HV hazards",
      "Guaranteed steady uptime monitored by VoltGuard Ops",
    ],
    metrics: [
      { value: "1,500+", label: "Active partner hubs" },
      { value: "98.2%", label: "Target hub uptime" },
      { value: "₹45K+", label: "Illustrative monthly margin" },
    ],
    cta: "Apply as Station Partner",
  },
  "fleet-partner": {
    label: "Fleet Partner",
    badge: "B2B & Quick-Commerce",
    title: "Keep Every Commercial EV Moving All Shift",
    subtitle:
      "Built for delivery, e-commerce, and last-mile logistics fleets that cannot afford 4-hour charging downtime or dead swap stations.",
    image: "/images/fleet-tech.jpg",
    highlights: [
      "2-minute battery swaps across 80+ Indian cities",
      "Driver Shield auto-reroutes riders around any faulted hub",
      "Proof-of-Charge 54V / 18A quality assurance on every pack",
      "Real-time fleet SLA & incident audit console",
    ],
    metrics: [
      { value: "100M+", label: "Swaps completed" },
      { value: "40%", label: "Lower upfront EV cost" },
      { value: "24/7", label: "Autonomous monitoring" },
    ],
    cta: "Request Fleet Partnership",
  },
  driver: {
    label: "Driver",
    badge: "2-Min Swap Network",
    title: "Drive More, Wait Less, Earn Every Day",
    subtitle:
      "Switch to Battery-as-a-Service with zero battery ownership risk, transparent Driver Khata billing, and instant rerouting to ready stations.",
    image: "/images/drivers-swap.jpg",
    highlights: [
      "Zero hours lost waiting for plug-in charging",
      "No replacement cost for aging or degraded batteries",
      "Priority swap credits whenever Driver Shield redirects you",
      "24/7 voice support in Hindi and English",
    ],
    metrics: [
      { value: "100K+", label: "Monthly active drivers" },
      { value: "2 min", label: "Average swap time" },
      { value: "54V", label: "Verified healthy pack" },
    ],
    cta: "Register as a Driver",
  },
  careers: {
    label: "Careers",
    badge: "Build India's EV Backbone",
    title: "Join the Team Engineering Autonomous Energy",
    subtitle:
      "Work across ML fault classification, embedded BMS telemetry, field safety engineering, and delightful ground-partner software.",
    image: "/images/hero-world.jpg",
    highlights: [
      "ML Engineer — XGBoost & Time-Series Fault Diagnostics",
      "Embedded Systems — CAN-Bus & Proof-of-Charge Firmware",
      "Full-Stack Engineer — Next.js Ops Console & Voice Apps",
      "Field Safety Lead — High-Voltage SOPs & L3 Training",
    ],
    metrics: [
      { value: "80+", label: "Cities in operation" },
      { value: "4", label: "Open core teams" },
      { value: "Hybrid", label: "NCR · Mumbai · Bengaluru" },
    ],
    cta: "Submit Interest",
  },
};

function JoinNetworkContent() {
  const searchParams = useSearchParams();
  const roleParam = searchParams.get("role") as JoinRole | null;
  const [role, setRole] = useState<JoinRole>(
    roleParam && roleParam in ROLE_DATA ? roleParam : "station-partner"
  );
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("Mumbai / Thane");
  const [submitted, setSubmitted] = useState(false);

  useEffect(() => {
    if (roleParam && roleParam in ROLE_DATA) {
      setRole(roleParam);
      setSubmitted(false);
    }
  }, [roleParam]);

  const active = ROLE_DATA[role];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <main className="mx-auto max-w-6xl px-4 pb-20 pt-10 sm:px-6 sm:pt-14">
      <div className="mx-auto max-w-2xl text-center">
        <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
          Join Our Network · VoltGuard × Battery Smart
        </span>
        <h1 className="mt-4 text-4xl font-bold tracking-tight text-[#0D25A8] sm:text-5xl">
          Grow With India&apos;s{" "}
          <span className="text-[#16C762]">Smartest EV Grid</span>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-slate-600 sm:text-base">
          Choose how you want to partner with Battery Smart&apos;s 1,500+ swap station network
          powered by VoltGuard autonomous recovery.
        </p>
      </div>

      {/* Role Selector Pills */}
      <div className="mt-8 flex flex-wrap justify-center gap-2">
        {(
          [
            { key: "station-partner", label: "Station Partner", icon: Store },
            { key: "fleet-partner", label: "Fleet Partner", icon: Truck },
            { key: "driver", label: "Driver", icon: Navigation },
            { key: "careers", label: "Careers", icon: Briefcase },
          ] as {
            key: JoinRole;
            label: string;
            icon: React.ComponentType<{ className?: string }>;
          }[]
        ).map((tab) => {
          const Icon = tab.icon;
          const isSelected = role === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => {
                setRole(tab.key);
                setSubmitted(false);
              }}
              className={`inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-xs font-bold transition ${
                isSelected
                  ? "border-[#0D25A8] bg-[#0D25A8] text-white shadow-md"
                  : "border-[#E2E8E5] bg-white text-slate-700 hover:border-emerald-300"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Role Showcase + Application Form */}
      <div className="mt-10 grid items-start gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl bg-white p-2">
            <img
              src={active.image}
              alt={active.title}
              className="aspect-[16/10] w-full rounded-2xl object-contain"
            />
          </div>

          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#16C762]">
              {active.badge}
            </span>
            <h2 className="mt-1 text-2xl font-bold text-slate-900 sm:text-3xl">
              {active.title}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600">
              {active.subtitle}
            </p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            {active.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl border border-[#E6ECE9] bg-white p-4"
              >
                <div className="font-mono text-xl font-bold text-[#0D25A8] tabular-nums sm:text-2xl">
                  {m.value}
                </div>
                <div className="mt-0.5 text-[11px] text-slate-500">{m.label}</div>
              </div>
            ))}
          </div>

          <ul className="space-y-2.5">
            {active.highlights.map((item) => (
              <li key={item} className="flex items-start gap-2.5 text-sm text-slate-700">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#16C762]" />
                <span>{item}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* Clean Local Application Card */}
        <div className="rounded-3xl border border-[#E2E8E5] bg-white p-6 shadow-[0_14px_42px_-16px_rgba(13,37,168,0.1)] sm:p-7 lg:col-span-5">
          <h3 className="text-lg font-bold text-slate-900">{active.cta}</h3>
          <p className="mt-1 text-xs text-slate-500">
            Instant local demo submission — zero external API required.
          </p>

          {submitted ? (
            <div className="mt-6 rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-[#16C762]" />
              <div className="mt-2.5 text-sm font-bold text-slate-900">
                Application Logged!
              </div>
              <p className="mt-1 text-xs text-slate-600">
                Thanks {name || "partner"}! Our {city} onboarding desk has queued your{" "}
                <strong>{active.label}</strong> request.
              </p>
              <button
                onClick={() => setSubmitted(false)}
                className="mt-4 rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-emerald-700 border border-emerald-200 hover:bg-emerald-100"
              >
                Submit another
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Full Name
                </label>
                <input
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Ramesh Patil"
                  className="w-full rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0D25A8] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Phone Number
                </label>
                <input
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98204 11842"
                  className="w-full rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0D25A8] focus:bg-white"
                />
              </div>
              <div>
                <label className="mb-1.5 block text-xs font-semibold text-slate-600">
                  Preferred City / Corridor
                </label>
                <select
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full rounded-xl border border-[#DCE5DF] bg-[#F8FAF9] px-3.5 py-2.5 text-sm text-slate-900 outline-none focus:border-[#0D25A8] focus:bg-white"
                >
                  <option>Mumbai / Thane</option>
                  <option>Delhi NCR</option>
                  <option>Bengaluru</option>
                  <option>Hyderabad</option>
                  <option>Pune</option>
                  <option>Jaipur</option>
                </select>
              </div>
              <button
                type="submit"
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#16C762] py-3 text-sm font-bold text-white shadow-sm transition hover:bg-emerald-600"
              >
                {active.cta}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          )}

          <div className="mt-6 flex items-center justify-between border-t border-[#EAEFEE] pt-4 text-xs text-slate-500">
            <span>Already a partner?</span>
            <Link href="/partner" className="font-bold text-[#0D25A8] hover:underline">
              Open Partner App →
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}

export default function JoinPage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#FFFFFF_0%,_#F4F7FC_55%,_#EDF8F2_100%)] text-[#0F172A]">
      <Navbar />
      <Suspense fallback={<div className="p-16 text-center text-sm text-slate-500">Loading…</div>}>
        <JoinNetworkContent />
      </Suspense>
    </div>
  );
}
