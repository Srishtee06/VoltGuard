"use client";

import React, { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Lock,
  Navigation,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Unlock,
  Wrench,
  XCircle,
} from "lucide-react";
import { useVoltGuard } from "@/lib/context";
import { RecoveryStage, Station } from "@/lib/types";
import { TelemetryCharts } from "./TelemetryCharts";

type DrawerTab =
  | "OVERVIEW"
  | "AGENT_TRACE"
  | "SAFETY_GATE"
  | "DRIVER_SHIELD"
  | "DISPATCH"
  | "TELEMETRY";

const STAGES: { key: RecoveryStage; label: string }[] = [
  { key: "REPORT", label: "Report" },
  { key: "DIAGNOSE", label: "Diagnose" },
  { key: "SAFETY_GATE", label: "Safety Gate" },
  { key: "TECH_FIX", label: "Tech" },
  { key: "PROOF_OF_CHARGE", label: "Verify" },
];

function stageIndex(stage: RecoveryStage): number {
  if (stage === "CLOSED") return 5;
  const idx = STAGES.findIndex((s) => s.key === stage);
  return idx === -1 ? 0 : idx;
}

export function getStatusPill(status: Station["status"]) {
  switch (status) {
    case "SAFETY_LOCK":
      return {
        label: "SAFETY LOCK",
        className: "border-red-500/35 bg-red-500/12 text-red-300",
        dot: "bg-red-500",
      };
    case "FAULTED":
      return {
        label: "FAULTED",
        className: "border-amber-500/35 bg-amber-500/12 text-amber-300",
        dot: "bg-amber-400",
      };
    case "TECH_EN_ROUTE":
      return {
        label: "TECH EN ROUTE",
        className: "border-sky-500/35 bg-sky-500/12 text-sky-300",
        dot: "bg-sky-400",
      };
    case "VERIFYING":
      return {
        label: "VERIFYING",
        className: "border-cyan-500/35 bg-cyan-500/12 text-cyan-300",
        dot: "bg-cyan-400",
      };
    case "RESOLVED":
      return {
        label: "VERIFIED",
        className: "border-emerald-500/35 bg-emerald-500/12 text-emerald-300",
        dot: "bg-emerald-400",
      };
    case "HEALTHY":
    default:
      return {
        label: "HEALTHY",
        className: "border-teal-500/30 bg-teal-500/10 text-teal-300",
        dot: "bg-teal-400",
      };
  }
}

export function StationDetailDrawer() {
  const {
    selectedStation: st,
    activateDriverShield,
    dispatchTechnician,
    runPartnerCheckStep,
    triggerHighRiskSafetyLock,
    togglePartPacked,
    simulateRepairAndRecovery,
    closeTicket,
  } = useVoltGuard();

  const [tab, setTab] = useState<DrawerTab>("OVERVIEW");
  // Default collapsed to sleek 68px summary strip so map breathes full-bleed!
  const [expanded, setExpanded] = useState(false);

  const pill = getStatusPill(st.status);
  const currentStageIdx = stageIndex(st.stage);
  const poc = st.proofOfCharge;

  const tabs: { key: DrawerTab; label: string }[] = [
    { key: "OVERVIEW", label: "Overview" },
    { key: "AGENT_TRACE", label: "Agent Trace" },
    { key: "SAFETY_GATE", label: "Safety Gate" },
    { key: "DRIVER_SHIELD", label: "Driver Shield" },
    { key: "DISPATCH", label: "Dispatch" },
    { key: "TELEMETRY", label: "Telemetry" },
  ];

  return (
    <section
      className={`flex shrink-0 flex-col border-t border-[#232830] bg-[#111419] text-[#F8FAFC] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] ${
        expanded ? "h-[34vh] min-h-[268px] max-h-[340px]" : "h-[68px]"
      }`}
      aria-label="Selected station detail drawer"
    >
      {/* Sleek 68px Summary Bar */}
      <div className="flex h-[68px] shrink-0 items-center justify-between gap-4 px-5 sm:px-6">
        <div className="flex min-w-0 items-center gap-3.5">
          <span className="font-mono text-[15px] font-bold tracking-tight text-white">
            {st.id}
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-semibold ${pill.className}`}
          >
            <span className={`h-1.5 w-1.5 rounded-full ${pill.dot}`} />
            {pill.label}
          </span>
        </div>

        {/* 1-Line Minimal Recovery Stepper */}
        <div className="hidden items-center gap-2 lg:flex">
          {STAGES.map((stage, i) => {
            const done =
              currentStageIdx > i || st.status === "RESOLVED" || st.status === "HEALTHY";
            const active =
              currentStageIdx === i && st.status !== "RESOLVED" && st.status !== "HEALTHY";
            return (
              <React.Fragment key={stage.key}>
                <span
                  className={`text-xs font-medium transition-colors ${
                    done
                      ? "text-emerald-400"
                      : active
                      ? "text-cyan-300"
                      : "text-[#586170]"
                  }`}
                >
                  {stage.label}
                </span>
                {i < STAGES.length - 1 && (
                  <span className={`text-[11px] ${done ? "text-emerald-500/70" : "text-[#323A46]"}`}>
                    →
                  </span>
                )}
              </React.Fragment>
            );
          })}
        </div>

        <button
          onClick={() => setExpanded((v) => !v)}
          className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#2A313C] bg-[#171B22] px-3.5 py-2 text-xs font-medium text-[#E6EDF3] transition hover:border-cyan-500/45 hover:text-white"
        >
          {expanded ? "Hide Details" : "Expand Details"}
          {expanded ? <ChevronDown className="h-3.5 w-3.5" /> : <ChevronUp className="h-3.5 w-3.5" />}
        </button>
      </div>

      {/* Expanded Body */}
      {expanded && (
        <>
          {/* Clean Horizontal Tabs */}
          <div className="no-scrollbar flex shrink-0 items-center gap-5 overflow-x-auto border-y border-[#1E232B] px-6">
            {tabs.map((t) => {
              const active = tab === t.key;
              return (
                <button
                  key={t.key}
                  onClick={() => setTab(t.key)}
                  className={`relative shrink-0 border-b-2 py-2.5 text-xs font-medium transition ${
                    active
                      ? "border-cyan-400 text-white"
                      : "border-transparent text-[#8B949E] hover:text-white"
                  }`}
                >
                  {t.label}
                </button>
              );
            })}
          </div>

          <div className="dark-scroll flex-1 overflow-y-auto p-6">
            {/* Calm, Scannable Overview Tab — Subtle Vertical Dividers, No Nested Boxes */}
            {tab === "OVERVIEW" && (
              <div className="grid gap-6 lg:grid-cols-12 lg:divide-x lg:divide-[#232830]">
                {/* Column 1: Primary Diagnosis */}
                <div className="lg:col-span-4 lg:pr-6">
                  <div className="text-[11px] font-medium uppercase tracking-wider text-[#6E7781]">
                    Predicted Root Cause
                  </div>
                  {st.diagnosis ? (
                    <>
                      <div className="mt-2 flex items-baseline gap-2.5">
                        <span className="font-mono text-[26px] font-bold leading-none tabular-nums text-white">
                          {st.diagnosis.confidence}%
                        </span>
                        <span className="text-sm font-semibold text-[#E6EDF3]">
                          {st.diagnosis.predictions[0].label}
                        </span>
                      </div>
                      <p className="mt-2.5 text-xs leading-relaxed text-[#8B949E]">
                        {st.diagnosis.predictions
                          .slice(1)
                          .map((p) => `${p.label} ${p.probability}%`)
                          .join("  ·  ")}
                      </p>
                      <div className="mt-4 text-xs text-[#8B949E]">
                        Est. downtime{" "}
                        <span className="ml-1 font-mono font-semibold text-white tabular-nums">
                          {st.diagnosis.estimatedDowntimeMin}m
                        </span>
                        <span className="mx-2 text-[#323A46]">·</span>
                        Safety Gate{" "}
                        <span
                          className={`ml-1 font-semibold ${
                            st.safetyGate?.status === "LOCKED_HIGH_RISK"
                              ? "text-red-400"
                              : "text-emerald-400"
                          }`}
                        >
                          {st.safetyGate?.status === "LOCKED_HIGH_RISK" ? "Locked" : "Approved"}
                        </span>
                      </div>
                    </>
                  ) : (
                    <>
                      <div className="mt-2 font-mono text-[26px] font-bold leading-none tabular-nums text-emerald-400">
                        Nominal
                      </div>
                      <p className="mt-2.5 text-xs text-[#8B949E]">
                        {st.slotsActive} of {st.slotsTotal} bays delivering steady output with zero active faults.
                      </p>
                    </>
                  )}
                </div>

                {/* Column 2: Proof-of-Charge Readout */}
                <div className="lg:col-span-4 lg:px-6">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium uppercase tracking-wider text-[#6E7781]">
                      Proof-of-Charge Gate
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 font-mono text-[10px] font-semibold ${
                        poc.locked ? "text-amber-300" : "text-emerald-400"
                      }`}
                    >
                      {poc.locked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                      {poc.stabilityTicks}/{poc.requiredTicks} TICKS
                    </span>
                  </div>

                  <div className="mt-3 flex items-baseline gap-6">
                    <div>
                      <div
                        className={`font-mono text-[26px] font-bold leading-none tabular-nums ${
                          poc.currentVoltage >= 52.8 ? "text-emerald-400" : "text-white"
                        }`}
                      >
                        {poc.currentVoltage.toFixed(1)}
                        <span className="ml-0.5 text-sm font-medium text-[#6E7781]">V</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#6E7781]">Target 54V</div>
                    </div>
                    <div>
                      <div
                        className={`font-mono text-[26px] font-bold leading-none tabular-nums ${
                          poc.currentCurrent >= 16.5 ? "text-emerald-400" : "text-white"
                        }`}
                      >
                        {poc.currentCurrent.toFixed(1)}
                        <span className="ml-0.5 text-sm font-medium text-[#6E7781]">A</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#6E7781]">Target 18A</div>
                    </div>
                    <div>
                      <div
                        className={`font-mono text-[26px] font-bold leading-none tabular-nums ${
                          poc.currentTempC >= 70 ? "text-red-400" : "text-cyan-300"
                        }`}
                      >
                        {poc.currentTempC}
                        <span className="ml-0.5 text-sm font-medium text-[#6E7781]">°C</span>
                      </div>
                      <div className="mt-1 text-[11px] text-[#6E7781]">Limit 70°C</div>
                    </div>
                  </div>
                </div>

                {/* Column 3: Right-Anchored Live Actions */}
                <div className="flex flex-col justify-center gap-2.5 lg:col-span-4 lg:pl-6">
                  {st.status !== "HEALTHY" &&
                    st.status !== "RESOLVED" &&
                    !st.driverReroute &&
                    st.safetyGate?.diyAllowed && (
                      <button
                        onClick={() => runPartnerCheckStep(st.id, "FAILED", true)}
                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-amber-500/40 bg-amber-500/12 px-4 py-2.5 text-xs font-semibold text-amber-200 transition hover:bg-amber-500/20"
                      >
                        <XCircle className="h-3.5 w-3.5" />
                        Fail Partner Check → Auto-Reroute
                      </button>
                    )}

                  <button
                    onClick={() => simulateRepairAndRecovery(st.id)}
                    disabled={poc.simulating || st.status === "HEALTHY"}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#14B8A6] to-[#22D3EE] px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 disabled:opacity-40"
                  >
                    <Sparkles className="h-3.5 w-3.5" />
                    {poc.simulating
                      ? "Stabilizing Telemetry…"
                      : "Simulate Repair & Telemetry"}
                  </button>

                  <button
                    onClick={() => closeTicket(st.id)}
                    disabled={poc.locked}
                    className={`flex w-full items-center justify-center gap-2 rounded-xl border px-4 py-2 text-xs font-medium transition ${
                      poc.locked
                        ? "cursor-not-allowed border-[#232830] text-[#586170]"
                        : "border-emerald-500/50 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25"
                    }`}
                  >
                    {poc.locked ? (
                      <Lock className="h-3.5 w-3.5" />
                    ) : (
                      <CheckCircle2 className="h-3.5 w-3.5" />
                    )}
                    {poc.locked ? "Close Ticket (Locked)" : "Close Ticket · Mark Healthy"}
                  </button>
                </div>
              </div>
            )}

            {tab === "AGENT_TRACE" && (
              <div className="max-w-4xl divide-y divide-[#1E232B]">
                {st.agentTrace.map((tr) => (
                  <div key={tr.id} className="flex items-start gap-4 py-3 first:pt-0">
                    <span className="shrink-0 font-mono text-[11px] tabular-nums text-[#6E7781]">
                      {tr.timestamp}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-semibold text-white">{tr.title}</span>
                        <span className="font-mono text-[10px] text-cyan-300/80">
                          {tr.actor}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-[#8B949E]">{tr.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {tab === "SAFETY_GATE" && (
              <div className="grid gap-6 md:grid-cols-2 md:divide-x md:divide-[#232830]">
                <div className="md:pr-6">
                  <div className="flex items-center gap-2.5">
                    {st.safetyGate?.status === "LOCKED_HIGH_RISK" ? (
                      <ShieldAlert className="h-5 w-5 text-red-400" />
                    ) : (
                      <ShieldCheck className="h-5 w-5 text-emerald-400" />
                    )}
                    <div>
                      <div className="font-mono text-[10px] text-[#6E7781]">
                        {st.safetyGate?.ruleId ?? "SG-NOMINAL"}
                      </div>
                      <h3 className="text-sm font-bold text-white">
                        {st.safetyGate?.title ?? "No Active Safety Restrictions"}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 text-xs leading-relaxed text-[#8B949E]">
                    {st.safetyGate?.reason ??
                      "Deterministic rule engine monitoring IR temp, smoke delta, and arc-fault breaker."}
                  </p>
                </div>

                <div className="flex flex-col justify-between gap-4 md:pl-6">
                  <p className="text-xs leading-relaxed text-[#8B949E]">
                    Hard-coded policy blocks all DIY checks whenever smoke, burning smell, or IR temp ≥ 70°C triggers—with zero LLM override.
                  </p>
                  <button
                    onClick={() => triggerHighRiskSafetyLock(st.id)}
                    className="inline-flex w-fit items-center gap-2 rounded-xl border border-red-500/45 bg-red-500/12 px-4 py-2 text-xs font-semibold text-red-200 transition hover:bg-red-500/20"
                  >
                    <ShieldAlert className="h-4 w-4 text-red-400" />
                    Simulate High-Risk Smoke Lockout
                  </button>
                </div>
              </div>
            )}

            {tab === "DRIVER_SHIELD" && (
              <div className="max-w-3xl">
                {st.driverReroute ? (
                  <div className="flex flex-wrap items-center justify-between gap-6">
                    <div>
                      <div className="text-[11px] uppercase tracking-wider text-cyan-300">
                        Active Redirect Arc
                      </div>
                      <div className="mt-1.5 text-lg font-bold text-white">
                        {st.driverReroute.driversRerouted} drivers → {st.driverReroute.targetStationName}
                      </div>
                      <div className="mt-1 text-xs text-[#8B949E]">
                        {st.driverReroute.distanceKm} km · +{st.driverReroute.avgExtraEtaMin}m ETA ·{" "}
                        {st.driverReroute.incentiveIssued}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {st.driverReroute.driverIds.map((drv) => (
                        <span
                          key={drv}
                          className="rounded-full border border-[#232830] px-2.5 py-1 font-mono text-[10px] text-[#C9D1D9]"
                        >
                          {drv}
                        </span>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-white">Driver Shield Standby</div>
                      <div className="mt-1 text-xs text-[#8B949E]">
                        Redirect approaching drivers to the nearest healthy hub with reserve bays.
                      </div>
                    </div>
                    <button
                      onClick={() => activateDriverShield(st.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-cyan-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-cyan-400"
                    >
                      <Navigation className="h-3.5 w-3.5" />
                      Activate Reroute
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === "DISPATCH" && (
              <div className="max-w-3xl">
                {st.dispatch ? (
                  <div className="grid gap-6 md:grid-cols-2 md:divide-x md:divide-[#232830]">
                    <div className="md:pr-6">
                      <div className="flex items-center gap-2 text-xs font-semibold text-amber-300">
                        <Wrench className="h-4 w-4" />
                        {st.dispatch.status}
                      </div>
                      <div className="mt-2 text-lg font-bold text-white">
                        {st.dispatch.techName}
                      </div>
                      <div className="text-xs text-[#8B949E]">{st.dispatch.certification}</div>
                      <div className="mt-3 font-mono text-xs text-[#C9D1D9]">
                        {st.dispatch.etaMin > 0
                          ? `ETA ${st.dispatch.etaMin} min · ${st.dispatch.distanceKm} km`
                          : "Currently On-Site"}
                      </div>
                    </div>
                    <div className="space-y-2 md:pl-6">
                      <div className="text-[11px] font-medium uppercase tracking-wider text-[#6E7781]">
                        Parts-in-Bag Checklist
                      </div>
                      {st.dispatch.partsBag.map((item) => (
                        <button
                          key={item.id}
                          onClick={() => togglePartPacked(st.id, item.id)}
                          className="flex w-full items-center justify-between py-1.5 text-left text-xs transition hover:text-cyan-300"
                        >
                          <span className="flex items-center gap-2.5 text-[#E6EDF3]">
                            <span
                              className={`flex h-4 w-4 items-center justify-center rounded border text-[10px] ${
                                item.packed
                                  ? "border-emerald-500 bg-emerald-500/20 text-emerald-300"
                                  : "border-[#343C49] text-transparent"
                              }`}
                            >
                              ✓
                            </span>
                            {item.name}
                          </span>
                          <span className="font-mono text-[10px] text-[#6E7781]">{item.sku}</span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <div className="text-sm font-semibold text-white">No Technician Assigned</div>
                      <div className="mt-1 text-xs text-[#8B949E]">
                        Dispatch nearest certified tech with a fault-matched spare-parts bag.
                      </div>
                    </div>
                    <button
                      onClick={() => dispatchTechnician(st.id)}
                      className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-4 py-2 text-xs font-bold text-slate-950 hover:bg-amber-400"
                    >
                      <Wrench className="h-3.5 w-3.5" />
                      Dispatch Tech
                    </button>
                  </div>
                )}
              </div>
            )}

            {tab === "TELEMETRY" && (
              <div className="space-y-5">
                {st.diagnosis && (
                  <div className="grid gap-4 border-b border-[#1E232B] pb-4 sm:grid-cols-4">
                    <div>
                      <div className="text-[10px] uppercase tracking-wider text-[#6E7781]">
                        Error Code
                      </div>
                      <div className="mt-1 font-mono text-sm font-bold text-amber-300">
                        {st.diagnosis.errorCode}
                      </div>
                    </div>
                    {st.diagnosis.featureImportance.slice(0, 3).map((fi) => (
                      <div key={fi.feature}>
                        <div className="text-[10px] uppercase tracking-wider text-[#6E7781]">
                          {fi.feature}
                        </div>
                        <div className="mt-1 font-mono text-sm font-bold text-white">
                          {fi.valueLabel}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <TelemetryCharts data={st.telemetry} />
              </div>
            )}
          </div>
        </>
      )}
    </section>
  );
}
