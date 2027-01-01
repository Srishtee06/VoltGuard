"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, MonitorSmartphone, RotateCcw } from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { PartnerMobileCard } from "@/components/PartnerMobileCard";
import { useVoltGuard } from "@/lib/context";

export default function PartnerPage() {
  const { stations, selectedStationId, selectStation, resetDemo } = useVoltGuard();

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#FFFFFF_0%,_#F3FAF5_55%,_#EBF5EF_100%)] text-[#0F172A]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-10 sm:px-6">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/90 px-3 py-1 text-[11px] font-semibold text-emerald-800">
              <MonitorSmartphone className="h-3.5 w-3.5 text-emerald-600" />
              Ground Staff Companion · EN / हिंदी + Voice
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
              Station Partner Mobile View
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-600">
              Guides station partners through one zero-contact safe check at a time. Every action
              syncs live with the Ops Command Console.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={resetDemo}
              className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo
            </button>
            <Link
              href="/console"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-slate-800"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Open Console
            </Link>
          </div>
        </div>

        {/* Station Selector Pills */}
        <div className="no-scrollbar mb-8 flex items-center gap-2 overflow-x-auto pb-1">
          {stations.map((s) => {
            const active = s.id === selectedStationId;
            return (
              <button
                key={s.id}
                onClick={() => selectStation(s.id)}
                className={`shrink-0 rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold transition ${
                  active
                    ? "border-slate-900 bg-slate-900 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-700 hover:border-emerald-300"
                }`}
              >
                {s.id} · {s.shortName}
              </button>
            );
          })}
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <PartnerMobileCard stationId={selectedStationId} />
          </div>

          <div className="space-y-4 lg:col-span-6">
            <div className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm">
              <h2 className="text-base font-bold text-slate-900">
                Try the 30-Second Partner Demo Flow
              </h2>
              <ol className="mt-3 space-y-3 text-sm text-slate-600">
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-mono text-xs font-bold text-emerald-700">
                    1
                  </span>
                  <span>
                    Select <strong className="font-mono text-slate-900">BS-THN-042</strong> and toggle{" "}
                    <strong>EN / हिंदी</strong> or tap <strong>Voice-Guided Step</strong>.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-emerald-50 font-mono text-xs font-bold text-emerald-700">
                    2
                  </span>
                  <span>
                    Tap <strong>Snap LED Photo</strong> then tap <strong>Still Broken</strong> — watch
                    Driver Shield immediately reroute 6 drivers to <span className="font-mono text-slate-900">BS-THN-019</span> and
                    dispatch a technician with a pre-packed parts bag.
                  </span>
                </li>
                <li className="flex gap-3">
                  <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-red-50 font-mono text-xs font-bold text-red-600">
                    3
                  </span>
                  <span>
                    Tap the red <strong>High-Risk Fault (Smoke / Burning Smell)</strong> trigger to
                    verify the hard-coded <strong>Safety Gate</strong> immediately blocks all DIY steps.
                  </span>
                </li>
              </ol>
            </div>

            <div className="rounded-2xl border border-[#232830] bg-[#0B0D10] p-6 text-white shadow-xl">
              <div className="text-xs font-mono uppercase tracking-wider text-[#22C55E]">
                Deterministic Guarantee
              </div>
              <h3 className="mt-1.5 text-base font-bold">
                Why Ground Staff Never Guess
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#8B949E]">
                Unlike open-ended chatbots that can hallucinate unsafe electrical steps, VoltGuard
                Ops only renders pre-approved, zero-contact visual instructions cleared by the
                hard-coded Safety Gate rule engine.
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
