"use client";

import React, { useState } from "react";
import { ShieldAlert, X, Zap } from "lucide-react";
import { useVoltGuard } from "@/lib/context";
import { FaultSymptomKey } from "@/lib/types";

interface ReportFaultModalProps {
  open: boolean;
  onClose: () => void;
}

const SYMPTOMS: {
  key: FaultSymptomKey;
  label: string;
  sub: string;
  risk: "LV" | "HIGH";
}[] = [
  {
    key: "CHARGER_RELAY_FAULT",
    label: "Charger Relay Failure",
    sub: "Intermittent chatter on load ramp · E-RLY-204 (78% conf.)",
    risk: "LV",
  },
  {
    key: "GRID_VOLTAGE_DIP",
    label: "Grid Power Fluctuation",
    sub: "Feeder THD spike & repeated soft restarts · E-GRD-112",
    risk: "LV",
  },
  {
    key: "BMS_LOCKOUT",
    label: "BMS / CAN-Bus Lockout",
    sub: "Handshake timeout preventing pack charge · E-BMS-308",
    risk: "LV",
  },
  {
    key: "SMOKE_BURNING_SMELL",
    label: "Smoke / Burning Smell (High-Risk)",
    sub: "Triggers hard-coded Safety Gate SG-HARD-001 lockout & L3 dispatch",
    risk: "HIGH",
  },
  {
    key: "THERMAL_RUNAWAY_SPIKE",
    label: "Thermal Spike > 70°C (High-Risk)",
    sub: "Rapid dT/dt ramp · Blocks all partner DIY checks instantly",
    risk: "HIGH",
  },
];

export function ReportFaultModal({ open, onClose }: ReportFaultModalProps) {
  const { stations, selectedStationId, reportFault, resetDemo } = useVoltGuard();
  const [stationId, setStationId] = useState(selectedStationId || "BS-THN-042");
  const [symptom, setSymptom] = useState<FaultSymptomKey>("CHARGER_RELAY_FAULT");
  const [slotId, setSlotId] = useState("Slot 2");

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    reportFault(stationId, symptom, slotId);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl border border-[#E6ECE9] bg-white text-slate-900 shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#EAEFEE] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
              <Zap className="h-4 w-4" />
            </span>
            <div>
              <h2 className="text-sm font-bold tracking-tight">Report Station Fault</h2>
              <p className="text-[11px] text-slate-500">
                Runs deterministic XGBoost Classifier + Hard-Coded Safety Gate
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 p-6">
          <div className="grid grid-cols-3 gap-3">
            <div className="col-span-2">
              <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">
                Station ID
              </label>
              <select
                value={stationId}
                onChange={(e) => setStationId(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8E5] bg-[#F8FAF9] px-3 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-emerald-400 focus:bg-white"
              >
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.id} — {s.shortName} ({s.city})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">
                Slot
              </label>
              <select
                value={slotId}
                onChange={(e) => setSlotId(e.target.value)}
                className="w-full rounded-xl border border-[#E2E8E5] bg-[#F8FAF9] px-3 py-2.5 text-xs font-medium text-slate-900 outline-none focus:border-emerald-400 focus:bg-white"
              >
                {["Slot 1", "Slot 2", "Slot 4", "Slot 5", "Slot 6", "Slot 8"].map((sl) => (
                  <option key={sl} value={sl}>
                    {sl}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="mb-1.5 block text-[11px] font-semibold text-slate-500">
              Fault Symptom / Sensor Trigger
            </label>
            <div className="space-y-2">
              {SYMPTOMS.map((opt) => {
                const selected = symptom === opt.key;
                const isHigh = opt.risk === "HIGH";
                return (
                  <button
                    type="button"
                    key={opt.key}
                    onClick={() => setSymptom(opt.key)}
                    className={`flex w-full items-start justify-between gap-3 rounded-2xl border p-3 text-left transition ${
                      selected
                        ? isHigh
                          ? "border-red-400 bg-red-50/70"
                          : "border-emerald-400 bg-emerald-50/70"
                        : "border-[#EAEFEE] bg-[#FAFBFA] hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                        {isHigh && <ShieldAlert className="h-3.5 w-3.5 text-red-500" />}
                        {opt.label}
                      </div>
                      <div className="mt-0.5 text-[11px] text-slate-500">{opt.sub}</div>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] font-bold ${
                        isHigh ? "bg-red-100 text-red-700" : "bg-emerald-100 text-emerald-700"
                      }`}
                    >
                      {isHigh ? "LOCKOUT" : "LV CHECK"}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2.5 border-t border-[#EAEFEE] pt-4">
            <button
              type="button"
              onClick={() => {
                resetDemo();
                onClose();
              }}
              className="text-xs font-medium text-slate-500 hover:text-slate-900"
            >
              Reset Demo Data
            </button>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onClose}
                className="rounded-full border border-[#E2E8E5] px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-full bg-[#22C55E] px-5 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-emerald-600"
              >
                <Zap className="h-3.5 w-3.5" />
                Run Pipeline
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
