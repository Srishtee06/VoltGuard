"use client";

import React from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  ArrowUpRight,
  Navigation,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { useVoltGuard } from "@/lib/context";

export function LandingDashboardPreview() {
  const { stations } = useVoltGuard();
  const activeAlerts = stations.filter(
    (s) => s.status === "FAULTED" || s.status === "SAFETY_LOCK" || s.status === "TECH_EN_ROUTE"
  ).length;
  const reroutedCount = stations.reduce(
    (acc, s) => acc + (s.driverReroute?.driversRerouted ?? 0),
    0
  );

  // Clean voltage curve points for compact sparkline preview
  const voltagePoints = [53.9, 54.0, 53.6, 47.2, 42.1, 48.8, 53.8, 54.1, 54.0, 54.2];
  const minV = 38;
  const maxV = 56;
  const svgPath = voltagePoints
    .map((v, i) => {
      const x = (i / (voltagePoints.length - 1)) * 280;
      const y = 76 - ((v - minV) / (maxV - minV)) * 62;
      return `${i === 0 ? "M" : "L"}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(" ");
  const areaPath = `${svgPath} L280,82 L0,82 Z`;

  return (
    <div className="relative mx-auto mt-12 max-w-5xl">
      {/* Soft ambient emerald glow behind floating preview card */}
      <div
        className="pointer-events-none absolute -inset-x-8 -top-6 bottom-6 rounded-[40px] bg-gradient-to-r from-emerald-200/40 via-green-200/35 to-teal-200/30 blur-3xl"
        aria-hidden="true"
      />

      <div className="relative overflow-hidden rounded-[28px] border border-[#E2E8E5] bg-white/95 p-3 shadow-[0_24px_80px_-20px_rgba(15,23,42,0.13)] backdrop-blur-xl sm:p-5">
        {/* Top Window Chrome */}
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3 border-b border-[#EAEFEE] pb-3.5 px-1">
          <div className="flex items-center gap-2.5">
            <div className="flex items-center gap-1.5">
              <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
              <span className="h-2.5 w-2.5 rounded-full bg-slate-200" />
            </div>
            <span className="ml-2 font-mono text-[11px] font-medium text-slate-500">
              voltguard.batterysmart.in/console · Mumbai–Thane
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
              <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
              Live Telemetry Sim
            </span>
            <Link
              href="/console"
              className="inline-flex items-center gap-1 rounded-full bg-[#0F172A] px-3 py-1 text-[11px] font-semibold text-white transition hover:bg-slate-800"
            >
              Open Full Console
              <ArrowUpRight className="h-3 w-3 text-[#22C55E]" />
            </Link>
          </div>
        </div>

        {/* Crisp Light-Mode Console Preview matching our real /console */}
        <div className="rounded-2xl border border-[#EAEFEE] bg-[#F2F5F4] p-4 sm:p-5">
          {/* KPI Row */}
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl border border-[#E6ECE9] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Station Uptime</span>
                <Activity className="h-3.5 w-3.5 text-[#22C55E]" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="tabular-nums text-2xl font-bold tracking-tight text-slate-900">
                  98.2%
                </span>
                <span className="text-[11px] font-semibold text-emerald-600">+1.4%</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6ECE9] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Active Faults</span>
                <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="tabular-nums text-2xl font-bold tracking-tight text-slate-900">
                  {activeAlerts}
                </span>
                <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                  1 Safety Lock
                </span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6ECE9] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Driver Shield</span>
                <Navigation className="h-3.5 w-3.5 text-emerald-600" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="tabular-nums text-2xl font-bold tracking-tight text-slate-900">
                  {reroutedCount}
                </span>
                <span className="text-[11px] text-slate-500">rerouted</span>
              </div>
            </div>

            <div className="rounded-2xl border border-[#E6ECE9] bg-white p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)]">
              <div className="flex items-center justify-between text-[11px] text-slate-500">
                <span>Proof-of-Charge</span>
                <ShieldCheck className="h-3.5 w-3.5 text-[#22C55E]" />
              </div>
              <div className="mt-1.5 flex items-baseline gap-2">
                <span className="tabular-nums text-2xl font-bold tracking-tight text-slate-900">
                  54.0V
                </span>
                <span className="text-[11px] font-semibold text-emerald-600">18A Gate</span>
              </div>
            </div>
          </div>

          {/* Lower Split: Voltage Recovery + Light Route Map Snippet */}
          <div className="mt-3.5 grid gap-3.5 md:grid-cols-12">
            <div className="flex flex-col justify-between rounded-2xl border border-[#E6ECE9] bg-white p-4 shadow-[0_2px_10px_rgba(15,23,42,0.03)] md:col-span-7">
              <div className="flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-900">
                      BS-THN-042
                    </span>
                    <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                      RELAY 78%
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500">
                    Live DC bus voltage recovery trace · Proof-of-Charge threshold 54V
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 font-mono text-xs font-bold text-emerald-600 tabular-nums">
                  <Zap className="h-3.5 w-3.5" />
                  54.2V
                </span>
              </div>

              <div className="mt-3">
                <svg
                  viewBox="0 0 280 86"
                  className="h-24 w-full overflow-visible"
                  role="img"
                  aria-label="Voltage telemetry chart"
                >
                  <defs>
                    <linearGradient id="previewGreenGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22C55E" stopOpacity="0.28" />
                      <stop offset="100%" stopColor="#22C55E" stopOpacity="0" />
                    </linearGradient>
                  </defs>
                  <line
                    x1="0"
                    y1="21"
                    x2="280"
                    y2="21"
                    stroke="#16A34A"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                    opacity="0.55"
                  />
                  <text
                    x="278"
                    y="16"
                    textAnchor="end"
                    className="fill-emerald-700 text-[8px] font-mono font-semibold"
                  >
                    54V target
                  </text>
                  <path d={areaPath} fill="url(#previewGreenGrad)" />
                  <path
                    d={svgPath}
                    fill="none"
                    stroke="#22C55E"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                  <circle cx="280" cy="20" r="4" fill="#22C55E" stroke="#FFFFFF" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            {/* Compact Light Map Snippet */}
            <div className="relative overflow-hidden rounded-2xl border border-[#E6ECE9] bg-[#F1F4F4] p-3.5 shadow-[0_2px_10px_rgba(15,23,42,0.03)] md:col-span-5">
              <div className="relative z-10 mb-1 flex items-center justify-between">
                <span className="text-[11px] font-bold text-slate-900">
                  Driver Shield Live Arc
                </span>
                <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-semibold text-emerald-700 shadow-sm">
                  Thane Corridor
                </span>
              </div>
              <svg viewBox="0 0 280 124" className="h-28 w-full">
                {/* Water & Park hints */}
                <path d="M 148 0 C 138 40, 162 80, 150 124 L 166 124 C 176 80, 152 40, 162 0 Z" fill="#D5E8F7" />
                <path d="M 18 16 C 50 8, 86 24, 78 62 C 62 78, 22 68, 18 40 Z" fill="#E1F1E6" />
                <path d="M 205 56 C 236 44, 272 60, 266 96 C 244 114, 206 102, 200 76 Z" fill="#E1F1E6" />
                {/* Arterial roads */}
                <path d="M 0 88 Q 110 72 280 54" stroke="#FFFFFF" strokeWidth="5" fill="none" />
                <path d="M 30 124 Q 120 60 220 0" stroke="#FFFFFF" strokeWidth="4.5" fill="none" />
                {/* Reroute Arc */}
                <path
                  d="M 88 80 Q 134 30 198 48"
                  fill="none"
                  stroke="#FFFFFF"
                  strokeWidth="6.5"
                  strokeLinecap="round"
                />
                <path
                  d="M 88 80 Q 134 30 198 48"
                  fill="none"
                  stroke="#22C55E"
                  strokeWidth="3.2"
                  strokeDasharray="6 5"
                  strokeLinecap="round"
                  className="animate-dash-flow"
                />
                {/* Faulted Hub */}
                <circle cx="88" cy="80" r="10" fill="none" stroke="#F59E0B" strokeWidth="1.5" className="animate-pulse-ring" />
                <circle cx="88" cy="80" r="7" fill="#EF4444" stroke="#FFFFFF" strokeWidth="2" />
                <text x="88" y="102" textAnchor="middle" className="fill-slate-700 text-[8.5px] font-mono font-bold">
                  042
                </text>
                {/* Destination Hub */}
                <circle cx="198" cy="48" r="7" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2" />
                <text x="198" y="34" textAnchor="middle" className="fill-emerald-700 text-[8.5px] font-mono font-bold">
                  019
                </text>
              </svg>
              <div className="relative z-10 mt-1 flex items-center justify-between rounded-xl border border-[#E6ECE9] bg-white px-2.5 py-1.5 text-[10px] shadow-sm">
                <span className="truncate font-mono font-semibold text-emerald-700">
                  Rerouting 6 drivers → #019
                </span>
                <span className="tabular-nums font-semibold text-slate-600">+3m ETA</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
