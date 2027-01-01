"use client";

import React from "react";
import {
  AlertTriangle,
  CheckCircle2,
  Navigation,
  ShieldAlert,
  ShieldCheck,
  Wrench,
} from "lucide-react";
import { useVoltGuard } from "@/lib/context";
import { getStatusPill } from "./StationDetailDrawer";

export type RailSection =
  | "OVERVIEW"
  | "MAP"
  | "ACTIVE_FAULTS"
  | "DRIVER_SHIELD"
  | "TECHNICIANS"
  | "AUDIT_LOG";

interface ConsoleSidebarViewsProps {
  section: RailSection;
  onJumpToStation: (id: string) => void;
}

export function ConsoleSidebarViews({ section, onJumpToStation }: ConsoleSidebarViewsProps) {
  const { stations, auditLog, activateDriverShield, simulateRepairAndRecovery } = useVoltGuard();

  if (section === "ACTIVE_FAULTS") {
    const faults = stations.filter(
      (s) => s.status !== "HEALTHY" && s.status !== "RESOLVED"
    );
    return (
      <div className="dark-scroll h-full overflow-y-auto p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold tracking-tight text-white">Active Fault Queue</h2>
            <p className="text-xs text-[#8B949E]">
              {faults.length} stations requiring autonomous diagnosis, safety lock, or verification
            </p>
          </div>
        </div>
        <div className="grid gap-3.5 md:grid-cols-2">
          {faults.map((st) => {
            const pill = getStatusPill(st.status);
            return (
              <div
                key={st.id}
                className="rounded-2xl border border-[#232830] bg-[#13161B] p-4 transition hover:border-cyan-500/40"
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    onClick={() => onJumpToStation(st.id)}
                    className="font-mono text-sm font-bold text-white hover:text-cyan-300"
                  >
                    {st.id}
                  </button>
                  <span
                    className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${pill.className}`}
                  >
                    {pill.label}
                  </span>
                </div>
                <div className="mt-1 text-xs text-[#8B949E]">{st.name}</div>
                <div className="mt-3 flex items-center justify-between rounded-xl bg-[#0B0D10] px-3 py-2 text-xs">
                  <span className="text-[#C9D1D9]">
                    {st.diagnosis?.predictions[0].label ?? st.progressLabel}
                  </span>
                  <span className="font-mono font-semibold text-amber-300">
                    {st.diagnosis ? `${st.diagnosis.confidence}%` : st.slaLabel}
                  </span>
                </div>
                <div className="mt-3 flex items-center gap-2">
                  <button
                    onClick={() => onJumpToStation(st.id)}
                    className="flex-1 rounded-lg border border-[#2B323D] bg-[#0B0D10] py-1.5 text-xs font-medium text-white hover:border-cyan-500/50"
                  >
                    Inspect on Map
                  </button>
                  <button
                    onClick={() => simulateRepairAndRecovery(st.id)}
                    className="flex-1 rounded-lg bg-teal-500/20 py-1.5 text-xs font-semibold text-teal-300 hover:bg-teal-500/30"
                  >
                    Simulate Recovery
                  </button>
                </div>
              </div>
            );
          })}
          {faults.length === 0 && (
            <div className="col-span-full rounded-2xl border border-emerald-500/30 bg-emerald-950/15 p-8 text-center">
              <CheckCircle2 className="mx-auto h-9 w-9 text-emerald-400" />
              <h3 className="mt-2 text-sm font-bold text-white">All Swap Stations Healthy</h3>
              <p className="mt-1 text-xs text-[#8B949E]">
                Zero active faults. Use + Report Fault to simulate an incident.
              </p>
            </div>
          )}
        </div>
      </div>
    );
  }

  if (section === "DRIVER_SHIELD") {
    const active = stations.filter((s) => s.driverReroute?.active);
    const eligible = stations.filter(
      (s) => !s.driverReroute?.active && s.status !== "HEALTHY" && s.status !== "RESOLVED"
    );
    return (
      <div className="dark-scroll h-full overflow-y-auto p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold tracking-tight text-white">Driver Shield Redirects</h2>
          <p className="text-xs text-[#8B949E]">
            Proactive queue balancing sending incoming Battery Smart drivers to healthy hubs
          </p>
        </div>

        <div className="space-y-3">
          {active.map((st) => (
            <div
              key={st.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-cyan-500/30 bg-[#13161B] p-4"
            >
              <div className="flex items-center gap-3">
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-500/15 text-cyan-300">
                  <Navigation className="h-5 w-5" />
                </span>
                <div>
                  <div className="font-mono text-sm font-bold text-white">
                    {st.id} → {st.driverReroute!.targetStationId}
                  </div>
                  <div className="text-xs text-[#8B949E]">
                    {st.driverReroute!.driversRerouted} drivers rerouted ·{" "}
                    {st.driverReroute!.distanceKm} km · +{st.driverReroute!.avgExtraEtaMin}m ETA
                  </div>
                </div>
              </div>
              <button
                onClick={() => onJumpToStation(st.id)}
                className="rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-3 py-1.5 text-xs font-semibold text-cyan-300 hover:bg-cyan-500/20"
              >
                View Arc on Map
              </button>
            </div>
          ))}

          {eligible.map((st) => (
            <div
              key={st.id}
              className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#232830] bg-[#13161B] p-4"
            >
              <div className="flex items-center gap-3">
                <AlertTriangle className="h-5 w-5 text-amber-400" />
                <div>
                  <div className="font-mono text-sm font-semibold text-white">{st.id}</div>
                  <div className="text-xs text-[#8B949E]">Faulted hub · Rerouting not yet triggered</div>
                </div>
              </div>
              <button
                onClick={() => activateDriverShield(st.id)}
                className="rounded-lg bg-cyan-500 px-3.5 py-1.5 text-xs font-bold text-slate-950 hover:bg-cyan-400"
              >
                Activate Reroute
              </button>
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (section === "TECHNICIANS") {
    const dispatched = stations.filter((s) => s.dispatch);
    return (
      <div className="dark-scroll h-full overflow-y-auto p-6">
        <div className="mb-5">
          <h2 className="text-lg font-bold tracking-tight text-white">
            Parts-in-Bag Technician Roster
          </h2>
          <p className="text-xs text-[#8B949E]">
            Every dispatched field technician carries pre-verified spares matched to the XGBoost diagnosis
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {dispatched.map((st) => (
            <div key={st.id} className="rounded-2xl border border-[#232830] bg-[#13161B] p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <Wrench className="h-4 w-4 text-amber-400" />
                  <span className="text-sm font-bold text-white">{st.dispatch!.techName}</span>
                </div>
                <span className="rounded-full bg-amber-500/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-300">
                  {st.dispatch!.status}
                </span>
              </div>
              <div className="mt-1 text-xs text-[#8B949E]">
                {st.dispatch!.certification} · Assigned to{" "}
                <button
                  onClick={() => onJumpToStation(st.id)}
                  className="font-mono text-cyan-300 hover:underline"
                >
                  {st.id}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-1.5">
                {st.dispatch!.partsBag.map((p) => (
                  <span
                    key={p.id}
                    className="rounded-lg border border-[#232830] bg-[#0B0D10] px-2.5 py-1 font-mono text-[10px] text-[#C9D1D9]"
                  >
                    ✓ {p.name}
                  </span>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  // AUDIT_LOG
  return (
    <div className="dark-scroll h-full overflow-y-auto p-6">
      <div className="mb-5">
        <h2 className="text-lg font-bold tracking-tight text-white">Safety &amp; Autonomy Audit Log</h2>
        <p className="text-xs text-[#8B949E]">
          Immutable decision log covering Safety Gate blocks, XGBoost classifications, and Proof-of-Charge verifications
        </p>
      </div>
      <div className="overflow-hidden rounded-2xl border border-[#232830] bg-[#13161B]">
        <table className="w-full text-left text-xs">
          <thead className="border-b border-[#232830] bg-[#0F1216] font-mono text-[10px] uppercase tracking-wider text-[#8B949E]">
            <tr>
              <th className="px-4 py-3">Time</th>
              <th className="px-4 py-3">Station</th>
              <th className="px-4 py-3">Rule</th>
              <th className="px-4 py-3">Decision</th>
              <th className="px-4 py-3">Outcome</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1E232B]">
            {auditLog.map((entry) => {
              const badgeColor =
                entry.outcome === "BLOCKED"
                  ? "bg-red-500/15 text-red-300 border-red-500/35"
                  : entry.outcome === "ESCALATED"
                  ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                  : entry.outcome === "FAILED"
                  ? "bg-amber-500/15 text-amber-300 border-amber-500/35"
                  : "bg-emerald-500/15 text-emerald-300 border-emerald-500/35";
              return (
                <tr key={entry.id} className="hover:bg-[#171B22]">
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#6E7781] tabular-nums">
                    {entry.timestamp}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <button
                      onClick={() => onJumpToStation(entry.stationId)}
                      className="font-mono font-semibold text-cyan-300 hover:underline"
                    >
                      {entry.stationId}
                    </button>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 font-mono text-[11px] text-[#C9D1D9]">
                    {entry.ruleId}
                  </td>
                  <td className="px-4 py-3 text-[#C9D1D9]">{entry.decision}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${badgeColor}`}>
                      {entry.outcome === "BLOCKED" ? (
                        <ShieldAlert className="h-3 w-3" />
                      ) : (
                        <ShieldCheck className="h-3 w-3" />
                      )}
                      {entry.outcome}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
