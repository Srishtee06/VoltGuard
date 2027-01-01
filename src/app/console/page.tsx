"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  FileCheck2,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Navigation,
  Phone,
  Plus,
  RefreshCw,
  Send,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Smartphone,
  Wrench,
  X,
} from "lucide-react";
import { BatteryCabinetGraphic } from "@/components/BatteryCabinetGraphic";
import { LightMapCanvas } from "@/components/LightMapCanvas";
import { OpsChatPanel } from "@/components/OpsChatPanel";
import { PartnerMobileCard } from "@/components/PartnerMobileCard";
import { ReportFaultModal } from "@/components/ReportFaultModal";
import { useVoltGuard } from "@/lib/context";

type ConsoleView =
  | "DASHBOARD"
  | "TRACKING"
  | "TECHNICIANS"
  | "DRIVER_SHIELD"
  | "SAFETY_LOG"
  | "MESSAGES";

export default function OpsCommandConsolePage() {
  const {
    stations,
    selectedStationId,
    selectedStation: st,
    selectStation,
    activeRegion,
    setActiveRegion,
    offlineDemoMode,
    setOfflineDemoMode,
    auditLog,
    simulateRepairAndRecovery,
    dispatchTechnician,
    runPartnerCheckStep,
    triggerHighRiskSafetyLock,
    closeTicket,
  } = useVoltGuard();

  const [view, setView] = useState<ConsoleView>("TRACKING");
  const [reportOpen, setReportOpen] = useState(false);
  const [partnerOpen, setPartnerOpen] = useState(false);
  const [quickMsg, setQuickMsg] = useState("");

  const activeAlertsCount = useMemo(
    () =>
      stations.filter(
        (s) => s.status === "FAULTED" || s.status === "SAFETY_LOCK" || s.status === "TECH_EN_ROUTE"
      ).length,
    [stations]
  );

  // Horizontal quick switcher pills matching "Load 1 ● ON ROUTE | Load 2 SCHEDULED | Load 3 PENDING"
  const featuredStations = stations.slice(0, 4);

  const chargePct =
    st.status === "SAFETY_LOCK"
      ? 0
      : st.slotsTotal > 0
      ? Math.round((st.slotsActive / st.slotsTotal) * 100)
      : 0;

  // Build crisp vertical timeline matching "Order info" in Image 1
  const timelineSteps = [
    {
      time: "06:24 AM",
      title: "Fault Reported",
      sub: `${st.diagnosis?.slotId ?? "Cabinet"} anomaly ingested.`,
      done: true,
      active: false,
    },
    {
      time: "06:24 AM",
      title: "XGBoost Diagnosed",
      sub: st.diagnosis
        ? `${st.diagnosis.predictions[0].label}.`
        : "No fault detected.",
      done: true,
      active: st.stage === "DIAGNOSE",
      pill: st.diagnosis ? `${st.diagnosis.confidence}% conf` : undefined,
    },
    {
      time: "06:24 AM",
      title: "Safety Gate",
      sub:
        st.safetyGate?.status === "LOCKED_HIGH_RISK"
          ? "DIY blocked · L3 escalation."
          : "Low-voltage checks cleared.",
      done: Boolean(st.safetyGate),
      active: st.stage === "SAFETY_GATE" || st.status === "SAFETY_LOCK",
      pill:
        st.safetyGate?.status === "LOCKED_HIGH_RISK"
          ? "HARD LOCK"
          : undefined,
      pillTone: st.safetyGate?.status === "LOCKED_HIGH_RISK" ? "red" : "amber",
    },
    {
      time: st.driverReroute ? "Now" : "Pending",
      title: "Driver Shield",
      sub: st.driverReroute
        ? `Rerouting ${st.driverReroute.driversRerouted} drivers → #${st.driverReroute.targetStationId.slice(-3)}.`
        : "Ready to redirect queue.",
      done: Boolean(st.driverReroute),
      active: Boolean(st.driverReroute) && st.stage === "TECH_FIX",
    },
    {
      time: st.dispatch ? "Now" : "Pending",
      title: "Tech Dispatched",
      sub: st.dispatch
        ? `${st.dispatch.techName} (${st.dispatch.etaMin}m ETA).`
        : "Parts-in-Bag standby.",
      done: Boolean(st.dispatch),
      active: st.status === "TECH_EN_ROUTE",
    },
    {
      time: st.proofOfCharge.locked ? "Locked" : "Verified",
      title: "Proof-of-Charge",
      sub: st.proofOfCharge.locked
        ? `Awaiting steady 54V / 18A (${st.proofOfCharge.stabilityTicks}/3).`
        : "Steady 54.1V / 18.1A confirmed.",
      done: !st.proofOfCharge.locked,
      active: st.stage === "PROOF_OF_CHARGE",
      pill: st.proofOfCharge.locked ? "LOCKED" : "VERIFIED",
      pillTone: st.proofOfCharge.locked ? "amber" : "green",
    },
  ];

  // Fault probability bars matching "State miles" mini vertical bar chart in Image 1
  const faultBars = st.diagnosis
    ? st.diagnosis.predictions.map((p) => ({
        label: p.label.split(" ")[0].slice(0, 3).toUpperCase(),
        pct: p.probability,
      }))
    : [
        { label: "RLY", pct: 8 },
        { label: "GRD", pct: 5 },
        { label: "BMS", pct: 3 },
      ];

  const handleQuickChatSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setQuickMsg("");
    setView("MESSAGES");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-[#F2F5F4] text-[#111827]">
      {/* LEFT FIXED WHITE SIDEBAR matching Image 1 & Image 2 EXACTLY */}
      <aside className="hidden w-[240px] shrink-0 flex-col border-r border-[#E6ECE9] bg-white px-4 py-5 md:flex">
        {/* Top Greeting + Notification Bell */}
        <div className="flex items-center justify-between px-1">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-gradient-to-br from-[#0F172A] to-[#1E293B] text-xs font-bold text-[#22C55E]">
              VG
            </div>
            <div className="leading-tight">
              <div className="text-[11px] text-slate-400">Welcome back,</div>
              <div className="text-[13px] font-bold text-slate-900">Ops Team!</div>
            </div>
          </Link>
          <button
            onClick={() => setView("SAFETY_LOG")}
            className="relative flex h-8 w-8 items-center justify-center rounded-full border border-[#E6ECE9] text-slate-600 hover:bg-slate-50"
            title="Active Safety Alerts"
          >
            <Bell className="h-4 w-4" />
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-amber-300 px-1 font-mono text-[9px] font-bold text-slate-900">
              {activeAlertsCount}
            </span>
          </button>
        </div>

        {/* Company Selector Card */}
        <button
          onClick={() =>
            setActiveRegion(activeRegion === "MUMBAI_THANE" ? "DELHI_NCR" : "MUMBAI_THANE")
          }
          className="mt-5 flex items-center justify-between rounded-2xl border border-[#EAEFEE] bg-[#FAFBFA] px-3 py-2.5 text-left transition hover:border-emerald-200"
        >
          <div className="flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E2E8E5] bg-white text-[11px] font-bold text-slate-700">
              BS
            </span>
            <div>
              <div className="text-[10px] text-slate-400">Battery Smart</div>
              <div className="text-xs font-semibold text-slate-800">
                {activeRegion === "MUMBAI_THANE" ? "Mumbai / Thane" : "Delhi NCR"}
              </div>
            </div>
          </div>
          <ChevronDown className="h-3.5 w-3.5 text-slate-400" />
        </button>

        {/* Primary Nav List + Expanded Tracking Tree */}
        <nav className="mt-5 flex-1 space-y-1 overflow-y-auto pr-1">
          <button
            onClick={() => setView("DASHBOARD")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
              view === "DASHBOARD"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <LayoutDashboard className="h-4 w-4" />
            Dashboard
          </button>

          {/* Tracking Parent + Indented Tree matching Image 1 EXACTLY */}
          <div>
            <button
              onClick={() => setView("TRACKING")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-semibold transition ${
                view === "TRACKING"
                  ? "text-slate-900"
                  : "text-slate-600 hover:bg-slate-50"
              }`}
            >
              <Navigation className="h-4 w-4 text-slate-800" />
              Tracking
            </button>

            <div className="ml-5 mt-1 space-y-1 border-l border-[#E6ECE9] pl-3">
              {stations.map((s) => {
                const active = s.id === selectedStationId;
                return (
                  <button
                    key={s.id}
                    onClick={() => {
                      selectStation(s.id);
                      if (view !== "MESSAGES") setView("TRACKING");
                    }}
                    className={`flex w-full items-center justify-between rounded-full px-3 py-1.5 font-mono text-[11px] font-semibold transition ${
                      active
                        ? "bg-[#22C55E] text-white shadow-[0_4px_12px_rgba(34,197,94,0.28)]"
                        : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                    }`}
                  >
                    <span className="truncate">{s.id}</span>
                    {active && (
                      <span className="ml-1 shrink-0 rounded-full bg-white px-2 py-0.5 font-sans text-[9px] font-bold text-emerald-700">
                        {s.status === "SAFETY_LOCK"
                          ? "LOCK"
                          : s.diagnosis
                          ? s.diagnosis.slotId
                          : "OK"}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            onClick={() => setView("TECHNICIANS")}
            className={`mt-2 flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
              view === "TECHNICIANS"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <Wrench className="h-4 w-4" />
            Technicians
          </button>

          <button
            onClick={() => setView("DRIVER_SHIELD")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
              view === "DRIVER_SHIELD"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <ShieldCheck className="h-4 w-4" />
            Driver Shield
          </button>

          <button
            onClick={() => setView("SAFETY_LOG")}
            className={`flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium transition ${
              view === "SAFETY_LOG"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <FileCheck2 className="h-4 w-4" />
            Safety Log
          </button>

          <button
            onClick={() => setView("MESSAGES")}
            className={`flex w-full items-center justify-between rounded-xl px-3 py-2 text-[13px] font-medium transition ${
              view === "MESSAGES"
                ? "bg-emerald-50 text-emerald-700 font-semibold"
                : "text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            }`}
          >
            <span className="inline-flex items-center gap-3">
              <MessageSquare className="h-4 w-4" />
              Messages
            </span>
            <span className="rounded-full bg-[#22C55E]/15 px-1.5 py-0.5 font-mono text-[10px] font-bold text-emerald-700">
              2
            </span>
          </button>
        </nav>

        {/* Bottom Utility Links */}
        <div className="mt-4 space-y-2 border-t border-[#EAEFEE] pt-4">
          <button
            onClick={() => setPartnerOpen(true)}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2 text-[13px] font-medium text-slate-600 hover:bg-slate-50 hover:text-slate-900"
          >
            <Smartphone className="h-4 w-4 text-emerald-600" />
            Partner View
          </button>
          <button
            onClick={() => setOfflineDemoMode(!offlineDemoMode)}
            className="flex w-full items-center justify-between rounded-xl px-3 py-2 text-[12px] font-medium text-slate-500 hover:bg-slate-50"
          >
            <span className="inline-flex items-center gap-3">
              <Settings className="h-4 w-4" />
              Offline Demo
            </span>
            <span
              className={`h-2 w-2 rounded-full ${
                offlineDemoMode ? "bg-emerald-500" : "bg-slate-300"
              }`}
            />
          </button>
        </div>
      </aside>

      {/* MAIN RIGHT WORKSPACE */}
      <main className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* VIEW 1: FULL CHAT + INFO PANEL (IMAGE 2) */}
        {view === "MESSAGES" ? (
          <OpsChatPanel onOpenPartnerDrawer={() => setPartnerOpen(true)} />
        ) : view === "TRACKING" || view === "DASHBOARD" ? (
          <div className="flex min-h-0 flex-1 flex-col overflow-y-auto p-4 sm:p-5">
            {/* Top Strip: "Primary Incident" + Horizontal Status Switcher Pills matching Image 1 */}
            <header className="mb-3.5 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <h1 className="text-xl font-bold tracking-tight text-slate-900">
                  Primary Incident
                </h1>
                <span className="hidden rounded-full bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-700 border border-[#E6ECE9] sm:inline-flex">
                  98.2% Uptime
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {/* Load / Station Pills matching Image 1 */}
                <div className="hidden items-center gap-1 rounded-full border border-[#E6ECE9] bg-white p-1 lg:flex">
                  {featuredStations.map((fs, i) => {
                    const active = fs.id === selectedStationId;
                    return (
                      <button
                        key={fs.id}
                        onClick={() => selectStation(fs.id)}
                        className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold transition ${
                          active
                            ? "bg-slate-50 text-slate-900 shadow-sm border border-[#E6ECE9]"
                            : "text-slate-400 hover:text-slate-700"
                        }`}
                      >
                        <span>Hub {i + 1}</span>
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            fs.status === "SAFETY_LOCK"
                              ? "bg-red-500"
                              : fs.status === "FAULTED"
                              ? "bg-amber-400"
                              : "bg-emerald-500"
                          }`}
                        />
                        <span className="font-mono text-[9.5px] uppercase text-slate-500">
                          {fs.status === "SAFETY_LOCK"
                            ? "LOCKED"
                            : fs.status === "HEALTHY"
                            ? "ONLINE"
                            : fs.status.split("_")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-[#22C55E] px-4 py-2 text-xs font-bold text-white shadow-[0_6px_18px_rgba(34,197,94,0.3)] transition hover:bg-emerald-600"
                >
                  <Plus className="h-3.5 w-3.5 stroke-[2.5]" />
                  Report Fault
                </button>
              </div>
            </header>

            {/* TOP HERO: Real Google-Maps-Style Street Map Card */}
            <div className="h-[320px] shrink-0 overflow-hidden rounded-3xl border border-[#E6ECE9] bg-white shadow-[0_4px_20px_rgba(15,23,42,0.03)] sm:h-[360px]">
              <LightMapCanvas
                stations={stations}
                selectedStationId={selectedStationId}
                activeRegion={activeRegion}
                onSelectStation={selectStation}
                variant="hero"
              />
            </div>

            {/* BOTTOM: 3-COLUMN BENTO GRID matching Image 1 EXACTLY */}
            <div className="mt-4 grid flex-1 gap-4 lg:grid-cols-12">
              {/* COL 1: Recovery Info Vertical Timeline */}
              <div className="flex flex-col rounded-3xl border border-[#E6ECE9] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)] lg:col-span-4">
                <div className="mb-4 flex items-center justify-between">
                  <h2 className="text-[15px] font-bold text-slate-900">Recovery info</h2>
                  <button
                    onClick={() => simulateRepairAndRecovery(st.id)}
                    disabled={st.proofOfCharge.simulating || st.status === "HEALTHY"}
                    title="Simulate Repair & Proof-of-Charge Telemetry Recovery"
                    className="flex h-8 w-8 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-sm transition hover:bg-emerald-600 disabled:opacity-45"
                  >
                    <RefreshCw
                      className={`h-4 w-4 ${st.proofOfCharge.simulating ? "animate-spin" : ""}`}
                    />
                  </button>
                </div>

                <div className="relative flex-1 space-y-4">
                  {timelineSteps.map((step, i) => (
                    <div key={step.title} className="relative flex gap-3">
                      <div className="w-[54px] shrink-0 pt-0.5 text-right font-mono text-[10px] leading-tight text-slate-400">
                        {step.time}
                      </div>

                      <div className="relative flex flex-col items-center">
                        <span
                          className={`z-10 flex h-5 w-5 items-center justify-center rounded-full border-2 ${
                            step.active
                              ? "border-[#22C55E] bg-emerald-50 text-emerald-600"
                              : step.done
                              ? "border-emerald-200 bg-emerald-500 text-white"
                              : "border-slate-200 bg-white text-slate-300"
                          }`}
                        >
                          {step.done && !step.active ? (
                            <CheckCircle2 className="h-3 w-3" />
                          ) : (
                            <span className="h-1.5 w-1.5 rounded-full bg-current" />
                          )}
                        </span>
                        {i < timelineSteps.length - 1 && (
                          <span className="absolute top-5 bottom-[-16px] w-px bg-[#E6ECE9]" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1 pb-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-bold text-slate-900">
                            {step.title}
                          </span>
                          {step.pill && (
                            <span
                              className={`rounded-full px-2 py-0.5 text-[9.5px] font-bold ${
                                step.pillTone === "red"
                                  ? "bg-red-100 text-red-700"
                                  : step.pillTone === "green"
                                  ? "bg-emerald-100 text-emerald-700"
                                  : "bg-amber-100 text-amber-800"
                              }`}
                            >
                              {step.pill}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 text-[11px] leading-snug text-slate-500">
                          {step.sub}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* COL 2: Battery Cabinet Graphic + Technician + Safety & Fault Bars */}
              <div className="flex flex-col gap-4 lg:col-span-5">
                {/* Current Station Charge Card (matches "Current truck load"!) */}
                <div className="rounded-3xl border border-[#E6ECE9] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                  <div className="mb-3 flex items-center justify-between">
                    <h2 className="text-[15px] font-bold text-slate-900">
                      Current station load
                    </h2>
                    <span className="font-mono text-[11px] font-semibold text-slate-500">
                      {st.slotsActive}/{st.slotsTotal} bays ready
                    </span>
                  </div>
                  <BatteryCabinetGraphic
                    fillPercent={chargePct}
                    locked={st.status === "SAFETY_LOCK"}
                    voltage={st.proofOfCharge.currentVoltage}
                    current={st.proofOfCharge.currentCurrent}
                  />
                </div>

                {/* Assigned Technician Card (matches "Driver" card!) */}
                <div className="flex items-center justify-between rounded-3xl border border-[#E6ECE9] bg-white px-5 py-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full bg-slate-100 text-xs font-bold text-slate-700">
                      {st.dispatch
                        ? st.dispatch.techName
                            .split(" ")
                            .map((n) => n[0])
                            .join("")
                        : "TS"}
                    </div>
                    <div>
                      <div className="text-[10px] font-medium uppercase tracking-wider text-slate-400">
                        Technician
                      </div>
                      <div className="text-sm font-bold text-slate-900">
                        {st.dispatch ? st.dispatch.techName : "Standby Dispatch"}
                      </div>
                      <div className="text-[11px] text-slate-500">
                        {st.dispatch
                          ? `${st.dispatch.certification} · ETA ${st.dispatch.etaMin}m`
                          : "Click button to assign Parts-in-Bag tech"}
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => dispatchTechnician(st.id)}
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-sm transition hover:bg-emerald-600"
                    title={st.dispatch ? "Call technician" : "Dispatch technician"}
                  >
                    <Phone className="h-4 w-4" />
                  </button>
                </div>

                {/* Bottom Split Row: Proof-of-Charge / Safety + XGBoost Mini Bars */}
                <div className="grid flex-1 grid-cols-2 gap-4">
                  <div className="flex flex-col justify-between rounded-3xl border border-[#E6ECE9] bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      {st.proofOfCharge.locked ? (
                        <Lock className="h-3.5 w-3.5 text-amber-500" />
                      ) : (
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
                      )}
                      Closure lock
                    </div>
                    <button
                      onClick={() => closeTicket(st.id)}
                      disabled={st.proofOfCharge.locked}
                      className={`my-2 rounded-xl border px-3 py-1.5 text-[11px] font-semibold transition ${
                        st.proofOfCharge.locked
                          ? "border-amber-200 bg-amber-50 text-amber-800 cursor-not-allowed"
                          : "border-emerald-300 bg-[#22C55E] text-white hover:bg-emerald-600"
                      }`}
                    >
                      {st.proofOfCharge.locked ? "Locked · 54V/18A" : "Close Ticket"}
                    </button>
                    <div className="font-mono text-xs font-bold text-slate-800 tabular-nums">
                      {st.proofOfCharge.stabilityTicks}/{st.proofOfCharge.requiredTicks}{" "}
                      <span className="font-sans font-normal text-slate-400">ticks verified</span>
                    </div>
                  </div>

                  {/* XGBoost Mini Vertical Bar Chart (matches "State miles"!) */}
                  <div className="flex flex-col justify-between rounded-3xl border border-[#E6ECE9] bg-white p-4 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-900">Fault split</span>
                      <button
                        onClick={() => runPartnerCheckStep(st.id, "FAILED", true)}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-[#22C55E] text-white hover:bg-emerald-600"
                        title="Fail Partner Check → Auto-Reroute"
                      >
                        <Navigation className="h-3 w-3" />
                      </button>
                    </div>
                    <div className="mt-2 flex h-16 items-end justify-around gap-2">
                      {faultBars.map((b) => (
                        <div key={b.label} className="flex flex-1 flex-col items-center gap-1">
                          <div className="relative flex h-12 w-full items-end overflow-hidden rounded-lg bg-[#EFF5F2]">
                            <div
                              className="w-full rounded-t-lg bg-[#22C55E]/80 transition-all duration-500"
                              style={{ height: `${Math.max(12, b.pct)}%` }}
                            />
                          </div>
                          <span className="font-mono text-[9px] font-semibold text-slate-500">
                            {b.label} {b.pct}%
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>

              {/* COL 3: Station Details + Mini Chat Preview Widget (matches Image 1 right col!) */}
              <div className="flex flex-col gap-4 lg:col-span-3">
                <div className="rounded-3xl border border-[#E6ECE9] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-bold text-slate-900">Station details</h2>
                    <button
                      onClick={() => triggerHighRiskSafetyLock(st.id)}
                      title="Simulate Smoke / Burning Smell Safety Lock"
                      className="rounded-full bg-red-50 px-2 py-0.5 text-[10px] font-semibold text-red-600 hover:bg-red-100"
                    >
                      Test Lock
                    </button>
                  </div>
                  <div className="mt-3 space-y-2.5 text-xs">
                    <div>
                      <div className="text-[10px] text-slate-400">Hub &amp; Slot</div>
                      <div className="font-semibold text-slate-800">
                        {st.shortName} · {st.diagnosis?.slotId ?? "All bays"}
                      </div>
                    </div>
                    <div className="flex items-center gap-2.5 border-t border-[#F0F3F2] pt-2.5">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-[10px] font-bold text-emerald-700">
                        {st.partnerName
                          .split(" ")
                          .map((n) => n[0])
                          .join("")}
                      </span>
                      <div className="min-w-0">
                        <div className="truncate font-bold text-slate-900">{st.partnerName}</div>
                        <div className="truncate font-mono text-[10px] text-slate-400">
                          {st.partnerPhone}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Mini Chat Preview Card -> clicking expands full Image 2 Chat View! */}
                <div className="flex flex-1 flex-col justify-between rounded-3xl border border-[#E6ECE9] bg-white p-5 shadow-[0_2px_12px_rgba(15,23,42,0.03)]">
                  <div className="flex items-center justify-between">
                    <h2 className="text-[15px] font-bold text-slate-900">Chat</h2>
                    <button
                      onClick={() => setView("MESSAGES")}
                      className="text-[11px] font-semibold text-emerald-600 hover:underline"
                    >
                      Open full
                    </button>
                  </div>

                  <div
                    onClick={() => setView("MESSAGES")}
                    className="my-3 cursor-pointer space-y-2.5"
                  >
                    <div className="rounded-2xl bg-[#F3F5F4] px-3 py-2 text-[11px] text-slate-700">
                      <span className="block text-[9px] font-semibold text-slate-400">
                        {st.partnerName.split(" ")[0]} · 06:24 AM
                      </span>
                      Hi Ops! {st.diagnosis?.slotId ?? "Slot 2"} light is blinking amber.
                    </div>
                    <div className="ml-auto w-[88%] rounded-2xl bg-[#22C55E] px-3 py-2 text-[11px] font-medium text-white shadow-sm">
                      Checking XGBoost telemetry &amp; activating Driver Shield!
                    </div>
                  </div>

                  <form
                    onSubmit={handleQuickChatSubmit}
                    className="flex items-center gap-2 rounded-full border border-[#E6ECE9] bg-[#F8FAF9] px-3 py-1.5"
                  >
                    <input
                      value={quickMsg}
                      onChange={(e) => setQuickMsg(e.target.value)}
                      placeholder="Message..."
                      className="min-w-0 flex-1 bg-transparent text-xs text-slate-800 placeholder-slate-400 outline-none"
                    />
                    <button
                      type="submit"
                      className="flex h-6 w-6 items-center justify-center rounded-full bg-[#22C55E] text-white"
                      aria-label="Open chat"
                    >
                      <Send className="h-3 w-3" />
                    </button>
                  </form>
                </div>
              </div>
            </div>
          </div>
        ) : view === "TECHNICIANS" ? (
          <div className="flex-1 overflow-y-auto p-6">
            <h1 className="text-xl font-bold text-slate-900">Parts-in-Bag Technicians</h1>
            <p className="mt-1 text-xs text-slate-500">
              Every field dispatch carries pre-verified spares matched to the XGBoost diagnosis.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {stations
                .filter((s) => s.dispatch)
                .map((s) => (
                  <div
                    key={s.id}
                    className="rounded-3xl border border-[#E6ECE9] bg-white p-5 shadow-sm"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-slate-900">
                        {s.dispatch!.techName}
                      </span>
                      <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-700">
                        {s.dispatch!.status}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-slate-500">
                      {s.dispatch!.certification} · {s.id}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {s.dispatch!.partsBag.map((p) => (
                        <span
                          key={p.id}
                          className="rounded-full border border-[#E6ECE9] bg-[#F7F9F8] px-2.5 py-1 text-[11px] font-medium text-slate-700"
                        >
                          ✓ {p.name}
                        </span>
                      ))}
                    </div>
                  </div>
                ))}
            </div>
          </div>
        ) : view === "DRIVER_SHIELD" ? (
          <div className="flex-1 overflow-y-auto p-6">
            <h1 className="text-xl font-bold text-slate-900">Driver Shield Auto-Rerouting</h1>
            <div className="mt-5 space-y-3">
              {stations
                .filter((s) => s.driverReroute?.active)
                .map((s) => (
                  <div
                    key={s.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-3xl border border-[#E6ECE9] bg-white p-5 shadow-sm"
                  >
                    <div>
                      <div className="font-mono text-sm font-bold text-slate-900">
                        {s.id} → {s.driverReroute!.targetStationId}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {s.driverReroute!.driversRerouted} drivers rerouted ·{" "}
                        {s.driverReroute!.distanceKm} km · +{s.driverReroute!.avgExtraEtaMin}m ETA
                      </div>
                    </div>
                    <button
                      onClick={() => {
                        selectStation(s.id);
                        setView("TRACKING");
                      }}
                      className="rounded-full bg-[#22C55E] px-4 py-2 text-xs font-bold text-white hover:bg-emerald-600"
                    >
                      View on Map
                    </button>
                  </div>
                ))}
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto p-6">
            <h1 className="text-xl font-bold text-slate-900">Safety &amp; Autonomy Audit Log</h1>
            <div className="mt-5 overflow-hidden rounded-3xl border border-[#E6ECE9] bg-white shadow-sm">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-[#EAEFEE] bg-[#FAFBFA] font-mono text-[10px] uppercase text-slate-400">
                  <tr>
                    <th className="px-5 py-3">Time</th>
                    <th className="px-5 py-3">Station</th>
                    <th className="px-5 py-3">Rule</th>
                    <th className="px-5 py-3">Decision</th>
                    <th className="px-5 py-3">Outcome</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F0F3F2]">
                  {auditLog.map((e) => (
                    <tr key={e.id}>
                      <td className="px-5 py-3 font-mono text-slate-400">{e.timestamp}</td>
                      <td className="px-5 py-3 font-mono font-semibold text-slate-800">
                        {e.stationId}
                      </td>
                      <td className="px-5 py-3 font-mono text-slate-600">{e.ruleId}</td>
                      <td className="px-5 py-3 text-slate-700">{e.decision}</td>
                      <td className="px-5 py-3">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                            e.outcome === "BLOCKED"
                              ? "bg-red-50 text-red-600"
                              : e.outcome === "ESCALATED" || e.outcome === "FAILED"
                              ? "bg-amber-50 text-amber-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          {e.outcome === "BLOCKED" && <ShieldAlert className="h-3 w-3" />}
                          {e.outcome}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </main>

      {/* Partner Mobile Phone Overlay Drawer (resembling Image 1 phone mockup!) */}
      {partnerOpen && (
        <div className="fixed inset-0 z-[80] flex justify-end bg-slate-900/25 backdrop-blur-[2px]">
          <div className="flex h-full w-full max-w-[430px] flex-col border-l border-[#E6ECE9] bg-[#F4F7F6] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6ECE9] bg-white px-5 py-3.5">
              <div>
                <div className="text-sm font-bold text-slate-900">Partner Mobile View</div>
                <div className="text-[11px] text-slate-500">
                  Live synced with {selectedStationId}
                </div>
              </div>
              <button
                onClick={() => setPartnerOpen(false)}
                className="flex h-8 w-8 items-center justify-center rounded-full border border-[#E6ECE9] text-slate-500 hover:bg-slate-50"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-5">
              <PartnerMobileCard stationId={selectedStationId} compact />
            </div>
          </div>
        </div>
      )}

      <ReportFaultModal open={reportOpen} onClose={() => setReportOpen(false)} />
    </div>
  );
}
