import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Cpu,
  Lock,
  Navigation,
  ShieldAlert,
  Wrench,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

const STAGES = [
  {
    num: "01",
    icon: Cpu,
    title: "XGBoost Fault Classifier",
    subtitle: "XGB-FaultNet v2.4 · Sub-second inference",
    points: [
      "Ingests voltage drop (ΔV), cabinet IR temp spike (ΔT), error codes (E-RLY-204, E-GRD-112, E-BMS-308), and grid THD ripple.",
      "Outputs calibrated class probabilities (e.g., 78% Charger Relay Failure, 15% Grid Fluctuation, 7% BMS Lockout).",
      "Attaches SHAP-style feature importance bars so operators trust why the agent picked each diagnosis.",
    ],
  },
  {
    num: "02",
    icon: ShieldAlert,
    title: "Hard-Coded Safety Gate",
    subtitle: "Deterministic Policy · Zero LLM Override",
    points: [
      "Rule SG-HARD-001: If smoke/burning smell OR IR temp ≥ 70°C OR arc-fault burst triggers, DIY checks are permanently locked.",
      "Forces bold STOP warning in EN/हिंदी instructing partner to trip main MCB and step back 5 meters.",
      "Auto-escalates ticket to L3 HV-certified field technician and logs immutable audit entry.",
    ],
  },
  {
    num: "03",
    icon: Navigation,
    title: "Driver Shield Auto-Rerouting",
    subtitle: "Proactive Queue Balancing",
    points: [
      "Identifies nearest healthy Battery Smart swap hub in the same corridor with reserve charged bays.",
      "Draws live animated dashed arc on the Ops dotted map and pushes priority swap credits to incoming drivers.",
      "Cuts zero-charge queue arrivals and protects driver earnings during station downtime.",
    ],
  },
  {
    num: "04",
    icon: Wrench,
    title: "Parts-in-Bag Dispatch",
    subtitle: "First-Visit Fix Optimization",
    points: [
      "Maps predicted XGBoost root cause to a mandatory spare-parts & PPE kit (e.g., 40A Relay Module, Multimeter, Thermal Pad).",
      "Matches technician certification level (L2 Power vs. L3 High-Voltage) before route assignment.",
      "Tracks interactive checklist status and live ETA vector on the command console.",
    ],
  },
  {
    num: "05",
    icon: Lock,
    title: "Proof-of-Charge Closure Lock",
    subtitle: "Telemetry-Verified Done State",
    points: [
      "Ticket closure button remains strictly disabled while voltage < 52.8V or current < 16.5A.",
      "Requires 3 consecutive steady heartbeat ticks at ~54V / 18A before releasing the closure lock.",
      "Eliminates premature ticket closures and repeat 'ghost outages' within the same shift.",
    ],
  },
];

export default function ArchitecturePage() {
  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#FFFFFF_0%,_#F3FAF5_50%,_#EBF5EF_100%)] text-[#0F172A]">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 pb-20 pt-14 sm:px-6">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.16em] text-emerald-600">
            System Architecture
          </span>
          <h1 className="mt-2 text-4xl font-bold tracking-tight text-slate-900">
            Deterministic Safety Around Predictive Intelligence
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-slate-600">
            VoltGuard Ops pairs fast ML fault classification with hard-coded electrical safety
            interlocks and live telemetry verification—running 100% locally in Offline Demo Mode
            with zero external API failure modes.
          </p>
        </div>

        {/* Visual Pipeline Diagram */}
        <div className="mt-10 rounded-3xl border border-[#232830] bg-[#0B0D10] p-6 text-white shadow-2xl sm:p-8">
          <div className="mb-4 font-mono text-[11px] uppercase tracking-wider text-[#22C55E]">
            Autonomous Recovery State Machine
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2">
            {[
              "Fault Telemetry",
              "XGBoost Classifier",
              "Safety Gate",
              "Partner / Reroute",
              "Parts-in-Bag Tech",
              "54V / 18A Lock",
            ].map((node, i, arr) => (
              <React.Fragment key={node}>
                <div
                  className={`rounded-xl border px-3.5 py-2.5 font-mono text-xs font-semibold ${
                    i === 2
                      ? "border-red-500/50 bg-red-500/15 text-red-200"
                      : i === 5
                      ? "border-emerald-500/50 bg-emerald-500/15 text-emerald-200"
                      : "border-[#2A313C] bg-[#13161B] text-[#F8FAFC]"
                  }`}
                >
                  {node}
                </div>
                {i < arr.length - 1 && (
                  <ArrowRight className="h-4 w-4 shrink-0 text-[#22C55E]" />
                )}
              </React.Fragment>
            ))}
          </div>
        </div>

        {/* Stage Cards */}
        <div className="mt-10 space-y-4">
          {STAGES.map((stage) => {
            const Icon = stage.icon;
            return (
              <div
                key={stage.num}
                className="rounded-2xl border border-slate-200/80 bg-white/90 p-6 shadow-sm"
              >
                <div className="flex flex-wrap items-center gap-3">
                  <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-emerald-200/80 bg-emerald-50 text-emerald-600">
                    <Icon className="h-5 w-5" />
                  </span>
                  <div>
                    <div className="font-mono text-[11px] font-semibold text-emerald-600">
                      STAGE {stage.num} · {stage.subtitle}
                    </div>
                    <h2 className="text-lg font-bold tracking-tight text-slate-900">
                      {stage.title}
                    </h2>
                  </div>
                </div>
                <ul className="mt-4 space-y-1.5 text-sm text-slate-600">
                  {stage.points.map((pt) => (
                    <li key={pt} className="flex gap-2.5">
                      <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-500" />
                      <span>{pt}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>

        <div className="mt-12 flex justify-center">
          <Link
            href="/console"
            className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] px-7 py-3.5 text-sm font-bold text-white shadow-[0_12px_32px_-8px_rgba(34,197,94,0.5)] transition hover:bg-emerald-600"
          >
            Test Pipeline in Live Console
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </main>
    </div>
  );
}
