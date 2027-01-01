"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  BatteryCharging,
  CheckCircle2,
  Cpu,
  Gauge,
  Languages,
  Navigation,
  ShieldAlert,
  Smartphone,
  Store,
  Truck,
  Wallet,
} from "lucide-react";

type PersonaKey = "DRIVERS" | "PARTNERS" | "FLEET";

const PERSONAS: Record<
  PersonaKey,
  {
    label: string;
    tag: string;
    headline: string;
    desc: string;
    image: string;
    imageAlt: string;
    statValue: string;
    statLabel: string;
    ctaLabel: string;
    ctaHref: string;
    bullets: { icon: React.ComponentType<{ className?: string }>; title: string; detail: string }[];
  }
> = {
  DRIVERS: {
    label: "For Drivers",
    tag: "2-Minute Swap Experience",
    headline: "Zero charging wait. Up to 40% lower upfront EV cost.",
    desc: "Battery Smart keeps commercial e-rickshaw and delivery riders earning continuously—and VoltGuard's Driver Shield ensures they never ride into a faulted station.",
    image: "/images/drivers-swap.jpg",
    imageAlt: "Happy Indian delivery rider and e-rickshaw driver swapping a glowing green battery pack",
    statValue: "2 min",
    statLabel: "Average swap turnaround",
    ctaLabel: "See Driver Shield Live",
    ctaHref: "/console",
    bullets: [
      {
        icon: Navigation,
        title: "Driver Shield Auto-Rerouting",
        detail: "Redirects approaching riders to the nearest healthy hub with priority credits before queues build.",
      },
      {
        icon: Wallet,
        title: "Driver Khata & Predictable Swaps",
        detail: "Pay only per swap with transparent digital balance tracking and zero battery replacement worry.",
      },
      {
        icon: BatteryCharging,
        title: "Verified 54V Healthy Packs",
        detail: "Every pack passes automated Proof-of-Charge checks so riders always leave with full range.",
      },
    ],
  },
  PARTNERS: {
    label: "For Station Partners",
    tag: "Smartpreneur Safety-First Ops",
    headline: "Run a swap hub without electrical guesswork.",
    desc: "Plug-and-play SMB stations paired with our vernacular mobile companion: single-step safe checks, native Hindi voice guidance, and hard-coded high-voltage lockouts.",
    image: "/images/partner-store.jpg",
    imageAlt: "Friendly Indian shopkeeper Smartpreneur standing beside a solar-powered battery swapping station",
    statValue: "0 DIY Risk",
    statLabel: "Hard-coded HV safety gate",
    ctaLabel: "Open Partner Mobile View",
    ctaHref: "/partner",
    bullets: [
      {
        icon: Languages,
        title: "English & Hindi Voice Guidance",
        detail: "Crystal-clear native Hindi step-by-step instructions designed for busy ground operators.",
      },
      {
        icon: ShieldAlert,
        title: "Hard-Coded Safety Gate Lockout",
        detail: "Smoke or temp spikes ≥ 70°C immediately disable DIY checks and dispatch an L3 HV technician.",
      },
      {
        icon: Smartphone,
        title: "Snap LED Photo Escalation",
        detail: "One tap attaches bay status proof directly to the command console ticket and chat.",
      },
    ],
  },
  FLEET: {
    label: "For Fleet & Ops",
    tag: "Autonomous Command Center",
    headline: "Take station faults from first alert to verified fix in minutes.",
    desc: "Replace slow phone trees and guesswork dispatch with XGBoost root-cause prediction, Parts-in-Bag technician kits, and Proof-of-Charge closure locks.",
    image: "/images/fleet-tech.jpg",
    imageAlt: "EV fleet technician with tool bag inspecting a green battery swap cabinet beside delivery scooters",
    statValue: "98.2%",
    statLabel: "Autonomous uptime target",
    ctaLabel: "Launch Ops Console",
    ctaHref: "/console",
    bullets: [
      {
        icon: Cpu,
        title: "XGBoost Fault Classification",
        detail: "Separates relay failure, grid sag, and BMS lockout instantly with calibrated probabilities.",
      },
      {
        icon: Truck,
        title: "Parts-in-Bag First-Visit Fix",
        detail: "Pre-packs exact spares (40A Relay, Multimeter, Thermal Pad) matched to the predicted root cause.",
      },
      {
        icon: Gauge,
        title: "Proof-of-Charge Closure Lock",
        detail: "Blocks premature ticket closure until live telemetry sustains steady 54V / 18A output.",
      },
    ],
  },
};

const STORY_CARDS: {
  key: PersonaKey;
  title: string;
  subtitle: string;
  image: string;
  alt: string;
  href: string;
  cta: string;
}[] = [
  {
    key: "DRIVERS",
    title: "Drivers & Riders",
    subtitle: "Swap in 2 minutes, save up to 40% upfront, and get auto-rerouted around downtime.",
    image: "/images/drivers-swap.jpg",
    alt: "Drivers completing a 2-minute battery swap",
    href: "/console",
    cta: "View Driver Shield",
  },
  {
    key: "PARTNERS",
    title: "Station Partners",
    subtitle: "Grow monthly storefront income with zero-guesswork Hindi voice guided station ops.",
    image: "/images/partner-store.jpg",
    alt: "Station partner Smartpreneur storefront",
    href: "/partner",
    cta: "Open Partner App",
  },
  {
    key: "FLEET",
    title: "Technicians & Ops",
    subtitle: "XGBoost root-cause diagnosis, Parts-in-Bag kits, and 54V / 18A verified closures.",
    image: "/images/fleet-tech.jpg",
    alt: "EV technician inspecting battery swap cabinet",
    href: "/console",
    cta: "Launch Console",
  },
];

export function LandingEcosystemSection() {
  const [persona, setPersona] = useState<PersonaKey>("DRIVERS");
  const [fleetSize, setFleetSize] = useState(40);
  const [dailySwaps, setDailySwaps] = useState(140);

  const active = PERSONAS[persona];

  const monthlyHoursSaved = Math.round(fleetSize * 3.5 * 26);
  const reroutesSaved = Math.round(dailySwaps * 0.08 * 30);
  const monthlyPartnerRevenue = Math.round(dailySwaps * 18 * 30);

  return (
    <div className="space-y-20">
      {/* 3-Column Illustrated People & World Cards */}
      <section className="space-y-8">
        <div className="text-center">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
            Meet the Network
          </span>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
            Designed Around Real People on India&apos;s Roads
          </h2>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {STORY_CARDS.map((card) => (
            <div
              key={card.key}
              className="group flex flex-col overflow-hidden rounded-3xl border border-[#E2E8E5] bg-white shadow-[0_8px_30px_-14px_rgba(15,23,42,0.08)] transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_18px_42px_-16px_rgba(34,197,94,0.22)]"
            >
              <div className="relative aspect-[4/3] w-full overflow-hidden bg-white p-2">
                <img
                  src={card.image}
                  alt={card.alt}
                  className="h-full w-full object-contain transition duration-500 group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-lg font-bold tracking-tight text-slate-900">
                    {card.title}
                  </h3>
                  <p className="mt-1.5 text-[13px] leading-relaxed text-slate-600">
                    {card.subtitle}
                  </p>
                </div>
                <Link
                  href={card.href}
                  onClick={() => setPersona(card.key)}
                  className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-emerald-700 hover:text-emerald-800"
                >
                  {card.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Interactive 3-Sided Ecosystem Deep-Dive with Illustration */}
      <section id="ecosystem" className="scroll-mt-28">
        <div className="mb-8 flex flex-col items-start justify-between gap-5 md:flex-row md:items-end">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              One Connected Ecosystem
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
              Explore How Every Role Wins
            </h2>
          </div>

          <div className="inline-flex rounded-full border border-[#E2E8E5] bg-white p-1 shadow-sm">
            {(
              [
                { key: "DRIVERS", label: "Drivers", icon: Navigation },
                { key: "PARTNERS", label: "Partners", icon: Store },
                { key: "FLEET", label: "Fleet & Ops", icon: Truck },
              ] as {
                key: PersonaKey;
                label: string;
                icon: React.ComponentType<{ className?: string }>;
              }[]
            ).map((tab) => {
              const Icon = tab.icon;
              const isSelected = persona === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setPersona(tab.key)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                    isSelected
                      ? "bg-[#22C55E] text-white shadow-[0_4px_14px_rgba(34,197,94,0.3)]"
                      : "text-slate-600 hover:text-slate-900"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid items-center gap-8 rounded-3xl border border-[#E2E8E5] bg-white p-6 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.08)] sm:p-8 lg:grid-cols-12">
          <div className="overflow-hidden rounded-2xl border border-[#EEF2F0] bg-white p-2 lg:col-span-5">
            <img
              src={active.image}
              alt={active.imageAlt}
              className="aspect-[4/3] h-full w-full object-contain"
            />
          </div>

          <div className="flex flex-col justify-between lg:col-span-7">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-semibold text-emerald-700">
                <CheckCircle2 className="h-3 w-3" />
                {active.tag}
              </span>
              <h3 className="mt-3 text-2xl font-bold leading-snug tracking-tight text-slate-900 sm:text-[26px]">
                {active.headline}
              </h3>
              <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                {active.desc}
              </p>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                {active.bullets.map((b) => {
                  const Icon = b.icon;
                  return (
                    <div
                      key={b.title}
                      className="rounded-2xl border border-[#EAEFEE] bg-[#F9FBFA] p-3.5"
                    >
                      <Icon className="h-4 w-4 text-emerald-600" />
                      <div className="mt-2 text-xs font-bold text-slate-900">{b.title}</div>
                      <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                        {b.detail}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-[#EAEFEE] pt-4">
              <div className="flex items-baseline gap-2">
                <span className="font-mono text-2xl font-bold tabular-nums text-emerald-600">
                  {active.statValue}
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {active.statLabel}
                </span>
              </div>
              <Link
                href={active.ctaHref}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-5 py-2.5 text-xs font-semibold text-white transition hover:bg-slate-800"
              >
                {active.ctaLabel}
                <ArrowRight className="h-3.5 w-3.5 text-[#22C55E]" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Uptime & Savings Calculator */}
      <section className="rounded-3xl border border-[#E2E8E5] bg-white p-6 shadow-[0_12px_40px_-16px_rgba(15,23,42,0.06)] sm:p-9">
        <div className="grid items-center gap-8 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
              Impact Estimator
            </span>
            <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              Model Your Network Uptime
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              See how 2-minute swaps plus autonomous fault recovery protect driver hours and
              partner throughput every month.
            </p>

            <div className="mt-6 space-y-5">
              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Active Fleet EVs</span>
                  <span className="font-mono text-sm text-slate-900 tabular-nums">
                    {fleetSize} vehicles
                  </span>
                </div>
                <input
                  type="range"
                  min={10}
                  max={250}
                  step={5}
                  value={fleetSize}
                  onChange={(e) => setFleetSize(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E5ECE8] accent-[#22C55E]"
                />
              </div>

              <div>
                <div className="mb-2 flex items-center justify-between text-xs font-semibold">
                  <span className="text-slate-600">Daily Swaps at Hub</span>
                  <span className="font-mono text-sm text-slate-900 tabular-nums">
                    {dailySwaps} swaps/day
                  </span>
                </div>
                <input
                  type="range"
                  min={50}
                  max={350}
                  step={10}
                  value={dailySwaps}
                  onChange={(e) => setDailySwaps(Number(e.target.value))}
                  className="h-2 w-full cursor-pointer appearance-none rounded-full bg-[#E5ECE8] accent-[#22C55E]"
                />
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
            <div className="rounded-2xl border border-[#EAEFEE] bg-[#F7FAF8] p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Charging Wait Saved
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-emerald-600">
                {monthlyHoursSaved.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 text-xs text-slate-500">hrs / month vs. plug-in</div>
            </div>

            <div className="rounded-2xl border border-[#EAEFEE] bg-[#F7FAF8] p-5">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-slate-500">
                Queues Protected
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums text-slate-900">
                {reroutesSaved.toLocaleString("en-IN")}
              </div>
              <div className="mt-1 text-xs text-slate-500">swaps saved / month</div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-[#22C55E] to-[#16A34A] p-5 text-white shadow-sm">
              <div className="text-[11px] font-semibold uppercase tracking-wider text-emerald-100">
                Est. Partner Margin
              </div>
              <div className="mt-2 font-mono text-3xl font-bold tabular-nums">
                ₹{(monthlyPartnerRevenue / 1000).toFixed(1)}K
              </div>
              <div className="mt-1 text-xs text-emerald-50">illustrative / month</div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
