"use client";

import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from "react";
import {
  AuditLogEntry,
  FaultSymptomKey,
  RegionCluster,
  Station,
  TimelineEvent,
} from "./types";
import {
  INITIAL_AUDIT_LOG,
  INITIAL_STATIONS,
  INITIAL_TIMELINE,
  makeDefaultPartnerSteps,
} from "./seed-data";
import {
  buildTechDispatch,
  computeDriverReroute,
  evaluateSafetyGate,
  nowClock,
  runXGBoostClassifier,
  shortClock,
} from "./engine";

interface ToastMessage {
  id: string;
  title: string;
  detail: string;
  tone: "info" | "warn" | "critical" | "success";
}

interface VoltGuardContextValue {
  stations: Station[];
  selectedStationId: string;
  selectedStation: Station;
  selectStation: (id: string) => void;
  activeRegion: RegionCluster;
  setActiveRegion: (region: RegionCluster) => void;
  offlineDemoMode: boolean;
  setOfflineDemoMode: (val: boolean) => void;
  language: "en" | "hi";
  setLanguage: (lang: "en" | "hi") => void;
  timeline: TimelineEvent[];
  auditLog: AuditLogEntry[];
  toast: ToastMessage | null;
  dismissToast: () => void;
  reportFault: (stationId: string, symptomKey: FaultSymptomKey, slotId?: string) => void;
  runPartnerCheckStep: (
    stationId: string,
    outcome: "PASSED" | "FAILED",
    photoAttached?: boolean
  ) => void;
  triggerHighRiskSafetyLock: (stationId: string) => void;
  activateDriverShield: (stationId: string) => void;
  dispatchTechnician: (stationId: string) => void;
  togglePartPacked: (stationId: string, partId: string) => void;
  simulateRepairAndRecovery: (stationId: string) => void;
  closeTicket: (stationId: string) => boolean;
  resetDemo: () => void;
}

const VoltGuardContext = createContext<VoltGuardContextValue | null>(null);

function cloneInitialStations(): Station[] {
  return JSON.parse(JSON.stringify(INITIAL_STATIONS));
}

export function VoltGuardProvider({ children }: { children: React.ReactNode }) {
  const [stations, setStations] = useState<Station[]>(() => cloneInitialStations());
  const [selectedStationId, setSelectedStationId] = useState<string>("BS-THN-042");
  const [activeRegion, setActiveRegion] = useState<RegionCluster>("MUMBAI_THANE");
  const [offlineDemoMode, setOfflineDemoMode] = useState<boolean>(true);
  const [language, setLanguage] = useState<"en" | "hi">("en");
  const [timeline, setTimeline] = useState<TimelineEvent[]>(INITIAL_TIMELINE);
  const [auditLog, setAuditLog] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOG);
  const [toast, setToast] = useState<ToastMessage | null>(null);
  const simTimersRef = useRef<Map<string, number[]>>(new Map());
  const toastTimerRef = useRef<number | null>(null);

  const pushToast = useCallback((msg: Omit<ToastMessage, "id">) => {
    const id = `${Date.now()}-${Math.random()}`;
    setToast({ ...msg, id });
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => {
      setToast((prev) => (prev?.id === id ? null : prev));
    }, 4200);
  }, []);

  const dismissToast = useCallback(() => setToast(null), []);

  const clearStationTimers = useCallback((stationId: string) => {
    const timers = simTimersRef.current.get(stationId);
    if (timers) {
      timers.forEach((t) => window.clearTimeout(t));
      simTimersRef.current.delete(stationId);
    }
  }, []);

  const appendTimeline = useCallback(
    (stationId: string, label: string, severity: TimelineEvent["severity"]) => {
      setTimeline((prev) => [
        ...prev.slice(-11),
        { id: `tl-${Date.now()}-${Math.random()}`, time: shortClock(), stationId, label, severity },
      ]);
    },
    []
  );

  const appendAudit = useCallback((entry: Omit<AuditLogEntry, "id" | "timestamp">) => {
    setAuditLog((prev) => [
      { ...entry, id: `aud-${Date.now()}-${Math.random()}`, timestamp: nowClock() },
      ...prev.slice(0, 49),
    ]);
  }, []);

  const selectStation = useCallback(
    (id: string) => {
      setSelectedStationId(id);
      const found = stations.find((s) => s.id === id);
      if (found) setActiveRegion(found.region);
    },
    [stations]
  );

  // Subtle deterministic live telemetry heartbeat ticks
  useEffect(() => {
    if (!offlineDemoMode) return;
    const interval = window.setInterval(() => {
      setStations((prev) =>
        prev.map((s) => {
          if (s.proofOfCharge.simulating) return s;
          const jitterV = ((Math.sin(Date.now() / 2400 + s.mapX) * 0.12));
          const jitterA = ((Math.cos(Date.now() / 2800 + s.mapY) * 0.15));
          const baseV = s.proofOfCharge.currentVoltage;
          const baseA = s.proofOfCharge.currentCurrent;
          const nextV = s.status === "SAFETY_LOCK" ? 0 : Math.max(0, Math.round((baseV + jitterV * 0.35) * 10) / 10);
          const nextA = s.status === "SAFETY_LOCK" ? 0 : Math.max(0, Math.round((baseA + jitterA * 0.35) * 10) / 10);
          return {
            ...s,
            lastHeartbeat: "2s ago",
            proofOfCharge: {
              ...s.proofOfCharge,
              currentVoltage: nextV,
              currentCurrent: nextA,
            },
          };
        })
      );
    }, 3500);
    return () => window.clearInterval(interval);
  }, [offlineDemoMode]);

  const reportFault = useCallback(
    (stationId: string, symptomKey: FaultSymptomKey, slotId = "Slot 2") => {
      clearStationTimers(stationId);
      const diagnosis = runXGBoostClassifier(symptomKey, slotId);
      const safetyGate = evaluateSafetyGate(
        symptomKey,
        symptomKey === "SMOKE_BURNING_SMELL" ? 84 : symptomKey === "THERMAL_RUNAWAY_SPIKE" ? 76 : 52
      );
      const isHighRisk = !safetyGate.diyAllowed;
      const ts = nowClock();

      setStations((prev) => {
        const source = prev.find((s) => s.id === stationId);
        if (!source) return prev;
        const reroute = isHighRisk ? computeDriverReroute(source, prev) : null;
        const dispatch = isHighRisk ? buildTechDispatch(source, symptomKey) : null;

        return prev.map((s) => {
          if (s.id !== stationId) return s;
          const lastTemp = isHighRisk ? 84 : 52;
          const lastV = isHighRisk ? 0.0 : 39.2;
          const lastA = isHighRisk ? 0.0 : 4.1;
          return {
            ...s,
            status: isHighRisk ? "SAFETY_LOCK" : "FAULTED",
            stage: isHighRisk ? "TECH_FIX" : "SAFETY_GATE",
            slotsActive: isHighRisk ? 0 : Math.max(1, s.slotsTotal - 3),
            progressLabel: isHighRisk
              ? "HIGH-RISK LOCK → Certified Tech"
              : `${slotId} ${diagnosis.predictions[0].label.split(" ")[0]} → Safety Gate`,
            slaEtaMin: isHighRisk ? dispatch?.etaMin ?? 12 : 34,
            slaLabel: isHighRisk ? `ETA ${dispatch?.etaMin ?? 12}m` : "SLA 34m",
            diagnosis,
            safetyGate,
            driverReroute: reroute,
            dispatch,
            telemetry: [
              ...s.telemetry.slice(-5),
              { time: shortClock(), voltage: lastV, current: lastA, tempC: lastTemp, soc: 72 },
            ],
            proofOfCharge: {
              locked: true,
              targetVoltage: 54.0,
              targetCurrent: 18.0,
              currentVoltage: lastV,
              currentCurrent: lastA,
              currentTempC: lastTemp,
              stabilityTicks: 0,
              requiredTicks: 3,
              simulating: false,
              reason: isHighRisk
                ? "HARD LOCK: Safety Gate active + waiting for HV repair & 54V / 18A proof"
                : "LOCKED: Waiting for steady 54V / 18A charge cycle",
            },
            partnerSteps: makeDefaultPartnerSteps(slotId).map((st) => ({
              ...st,
              status: isHighRisk ? "SKIPPED_LOCKED" : "PENDING",
            })),
            activePartnerStepIndex: 0,
            agentTrace: [
              {
                id: `tr-${Date.now()}-1`,
                timestamp: ts,
                actor: "XGBOOST_AGENT",
                title: `Root Cause Classified (${diagnosis.confidence}%)`,
                detail: `${diagnosis.predictions.map((p) => `${p.label} (${p.probability}%)`).join(", ")} on ${slotId}.`,
                level: isHighRisk ? "critical" : "warn",
                ruleTag: "XGB-v2.4",
              },
              {
                id: `tr-${Date.now()}-2`,
                timestamp: ts,
                actor: "SAFETY_GATE",
                title: isHighRisk ? "HARD SAFETY LOCKOUT Engaged" : "Low-Voltage Checks Approved",
                detail: safetyGate.reason,
                level: isHighRisk ? "critical" : "success",
                ruleTag: safetyGate.ruleId,
              },
              ...(isHighRisk && reroute
                ? [
                    {
                      id: `tr-${Date.now()}-3`,
                      timestamp: ts,
                      actor: "DRIVER_SHIELD" as const,
                      title: `${reroute.driversRerouted} Drivers Auto-Rerouted`,
                      detail: `Redirected incoming queue to ${reroute.targetStationName}.`,
                      level: "warn" as const,
                      ruleTag: "DS-AUTO",
                    },
                  ]
                : []),
              ...(isHighRisk && dispatch
                ? [
                    {
                      id: `tr-${Date.now()}-4`,
                      timestamp: ts,
                      actor: "DISPATCH_BOT" as const,
                      title: "L3 HV Technician Dispatched",
                      detail: `${dispatch.techName} assigned with ${dispatch.partsBag.length}-item HV safety kit.`,
                      level: "info" as const,
                      ruleTag: "PARTS-BAG",
                    },
                  ]
                : []),
            ],
          };
        });
      });

      setSelectedStationId(stationId);
      const targetStation = stations.find((s) => s.id === stationId);
      if (targetStation) setActiveRegion(targetStation.region);

      appendTimeline(
        stationId,
        isHighRisk
          ? `SAFETY LOCK: ${diagnosis.predictions[0].label}`
          : `${diagnosis.predictions[0].label} (${diagnosis.confidence}%)`,
        isHighRisk ? "critical" : "warn"
      );
      appendAudit({
        stationId,
        category: "DIAGNOSIS",
        ruleId: "XGB-v2.4",
        decision: `Classified ${diagnosis.predictions[0].label} (${diagnosis.confidence}%) on ${slotId}`,
        outcome: isHighRisk ? "ESCALATED" : "VERIFIED",
      });
      appendAudit({
        stationId,
        category: "SAFETY_GATE",
        ruleId: safetyGate.ruleId,
        decision: safetyGate.title,
        outcome: isHighRisk ? "BLOCKED" : "ALLOWED",
      });
      pushToast({
        title: isHighRisk ? "Safety Gate LOCKED" : "XGBoost Diagnosis Complete",
        detail: isHighRisk
          ? `${stationId}: High-risk fault blocked DIY checks & escalated to L3 technician.`
          : `${stationId}: ${diagnosis.predictions[0].label} (${diagnosis.confidence}%). Safe checks unlocked.`,
        tone: isHighRisk ? "critical" : "info",
      });
    },
    [appendAudit, appendTimeline, clearStationTimers, pushToast, stations]
  );

  const runPartnerCheckStep = useCallback(
    (stationId: string, outcome: "PASSED" | "FAILED", photoAttached = false) => {
      const ts = nowClock();
      let escalated = false;
      let rerouteInfo: { count: number; target: string } | null = null;

      setStations((prev) => {
        const source = prev.find((s) => s.id === stationId);
        if (!source || source.safetyGate?.status === "LOCKED_HIGH_RISK") return prev;

        const stepIdx = source.activePartnerStepIndex;
        const updatedSteps = source.partnerSteps.map((step, i) =>
          i === stepIdx
            ? { ...step, status: outcome, photoAttached: photoAttached || step.photoAttached }
            : step
        );

        const nextStepIdx =
          outcome === "PASSED"
            ? Math.min(updatedSteps.length - 1, stepIdx + 1)
            : stepIdx;

        const shouldEscalate = outcome === "FAILED";
        const reroute =
          outcome === "FAILED"
            ? source.driverReroute ?? computeDriverReroute(source, prev)
            : source.driverReroute;
        const dispatch =
          outcome === "FAILED"
            ? source.dispatch ??
              buildTechDispatch(source, source.diagnosis?.symptomKey ?? "CHARGER_RELAY_FAULT")
            : source.dispatch;

        if (shouldEscalate && reroute) {
          escalated = true;
          rerouteInfo = { count: reroute.driversRerouted, target: reroute.targetStationId };
        }

        return prev.map((s) => {
          if (s.id !== stationId) return s;
          const allPassed = outcome === "PASSED" && stepIdx === updatedSteps.length - 1;
          return {
            ...s,
            status: outcome === "FAILED" ? "TECH_EN_ROUTE" : allPassed ? "VERIFYING" : s.status,
            stage: outcome === "FAILED" ? "TECH_FIX" : allPassed ? "PROOF_OF_CHARGE" : s.stage,
            progressLabel:
              outcome === "FAILED"
                ? `${s.diagnosis?.slotId ?? "Slot 2"} Relay → Tech Dispatched`
                : allPassed
                ? "Visual Checks Passed → Verifying"
                : `Check ${nextStepIdx + 1}/${updatedSteps.length} Pending`,
            slaEtaMin: outcome === "FAILED" ? dispatch?.etaMin ?? 16 : s.slaEtaMin,
            slaLabel: outcome === "FAILED" ? `ETA ${dispatch?.etaMin ?? 16}m` : s.slaLabel,
            partnerSteps: updatedSteps,
            activePartnerStepIndex: nextStepIdx,
            driverReroute: reroute,
            dispatch,
            agentTrace: [
              ...s.agentTrace,
              {
                id: `tr-${Date.now()}-pt`,
                timestamp: ts,
                actor: "PARTNER_APP",
                title: `Partner Check #${stepIdx + 1} → ${outcome === "FAILED" ? "Still Broken" : "Looks Good"}`,
                detail: `${updatedSteps[stepIdx].titleEn}${photoAttached ? " (LED photo attached)" : ""}.`,
                level: outcome === "FAILED" ? "warn" : "success",
                ruleTag: "CHK-" + (stepIdx + 1),
              },
              ...(outcome === "FAILED" && reroute
                ? [
                    {
                      id: `tr-${Date.now()}-ds`,
                      timestamp: ts,
                      actor: "DRIVER_SHIELD" as const,
                      title: `Driver Shield: ${reroute.driversRerouted} Drivers Rerouted`,
                      detail: `Redirected incoming queue to ${reroute.targetStationName} (${reroute.distanceKm} km, +${reroute.avgExtraEtaMin}m ETA).`,
                      level: "info" as const,
                      ruleTag: "DS-AUTO",
                    },
                  ]
                : []),
              ...(outcome === "FAILED" && dispatch
                ? [
                    {
                      id: `tr-${Date.now()}-dp`,
                      timestamp: ts,
                      actor: "DISPATCH_BOT" as const,
                      title: "Parts-in-Bag Dispatch Triggered",
                      detail: `Assigned ${dispatch.techName} (${dispatch.etaMin}m ETA) with ${dispatch.partsBag.map((p) => p.name).join(", ")}.`,
                      level: "info" as const,
                      ruleTag: "PARTS-BAG",
                    },
                  ]
                : []),
            ],
          };
        });
      });

      if (outcome === "FAILED" && escalated) {
        const info = rerouteInfo as { count: number; target: string } | null;
        appendTimeline(
          stationId,
          `Rerouting ${info?.count ?? 6} drivers → ${info?.target ?? "BS-THN-019"}`,
          "info"
        );
        appendAudit({
          stationId,
          category: "PARTNER_CHECK",
          ruleId: "CHK-FAIL",
          decision: "Partner check failed; escalated to Driver Shield + Parts-in-Bag Dispatch",
          outcome: "FAILED",
        });
        appendAudit({
          stationId,
          category: "DISPATCH",
          ruleId: "PARTS-BAG-RLY",
          decision: "Dispatched technician with pre-packed spare parts bag",
          outcome: "ESCALATED",
        });
        pushToast({
          title: `${info?.count ?? 6} drivers rerouted to ${info?.target ?? "BS-THN-019"}`,
          detail: "Driver Shield arc live & technician dispatched with pre-packed parts bag.",
          tone: "warn",
        });
      } else {
        appendAudit({
          stationId,
          category: "PARTNER_CHECK",
          ruleId: "CHK-PASS",
          decision: "Guided safe visual check passed by station partner",
          outcome: "ALLOWED",
        });
        pushToast({
          title: "Check Logged",
          detail: `${stationId}: Advancing to next safe check step.`,
          tone: "success",
        });
      }
    },
    [appendAudit, appendTimeline, pushToast]
  );

  const triggerHighRiskSafetyLock = useCallback(
    (stationId: string) => {
      reportFault(stationId, "SMOKE_BURNING_SMELL", "Slot 2");
    },
    [reportFault]
  );

  const activateDriverShield = useCallback(
    (stationId: string) => {
      const ts = nowClock();
      setStations((prev) => {
        const source = prev.find((s) => s.id === stationId);
        if (!source) return prev;
        const reroute = computeDriverReroute(source, prev);
        return prev.map((s) =>
          s.id === stationId
            ? {
                ...s,
                driverReroute: reroute,
                agentTrace: [
                  ...s.agentTrace,
                  {
                    id: `tr-${Date.now()}-ds2`,
                    timestamp: ts,
                    actor: "DRIVER_SHIELD",
                    title: `${reroute.driversRerouted} Drivers Rerouted`,
                    detail: `Active redirect arc drawn toward ${reroute.targetStationName}.`,
                    level: "info",
                    ruleTag: "DS-AUTO",
                  },
                ],
              }
            : s
        );
      });
      appendTimeline(stationId, "Driver Shield redirect active", "info");
      pushToast({
        title: "Driver Shield Active",
        detail: `Approaching drivers redirected from ${stationId} to nearest healthy hub.`,
        tone: "info",
      });
    },
    [appendTimeline, pushToast]
  );

  const dispatchTechnician = useCallback(
    (stationId: string) => {
      const ts = nowClock();
      setStations((prev) => {
        const source = prev.find((s) => s.id === stationId);
        if (!source) return prev;
        const dispatch =
          source.dispatch ??
          buildTechDispatch(source, source.diagnosis?.symptomKey ?? "CHARGER_RELAY_FAULT");
        return prev.map((s) =>
          s.id === stationId
            ? {
                ...s,
                status: s.status === "SAFETY_LOCK" ? "SAFETY_LOCK" : "TECH_EN_ROUTE",
                stage: "TECH_FIX",
                slaEtaMin: dispatch.etaMin,
                slaLabel: `ETA ${dispatch.etaMin}m`,
                progressLabel: `${s.diagnosis?.slotId ?? "Slot 2"} → Tech Dispatched`,
                dispatch,
                agentTrace: [
                  ...s.agentTrace,
                  {
                    id: `tr-${Date.now()}-dp2`,
                    timestamp: ts,
                    actor: "DISPATCH_BOT",
                    title: "Parts-in-Bag Dispatch Confirmed",
                    detail: `${dispatch.techName} en route (${dispatch.etaMin}m) with ${dispatch.partsBag.map((p) => p.name).join(", ")}.`,
                    level: "info",
                    ruleTag: "PARTS-BAG",
                  },
                ],
              }
            : s
        );
      });
      pushToast({
        title: "Technician Dispatched",
        detail: `Parts-in-Bag checklist verified for ${stationId}.`,
        tone: "info",
      });
    },
    [pushToast]
  );

  const togglePartPacked = useCallback((stationId: string, partId: string) => {
    setStations((prev) =>
      prev.map((s) => {
        if (s.id !== stationId || !s.dispatch) return s;
        return {
          ...s,
          dispatch: {
            ...s.dispatch,
            partsBag: s.dispatch.partsBag.map((p) =>
              p.id === partId ? { ...p, packed: !p.packed } : p
            ),
          },
        };
      })
    );
  }, []);

  const simulateRepairAndRecovery = useCallback(
    (stationId: string) => {
      clearStationTimers(stationId);
      const steps = [
        { delay: 0, v: 46.4, a: 11.2, t: 48, tick: 0, msg: "Technician completed hardware swap · Initiating soak test" },
        { delay: 900, v: 53.6, a: 17.6, t: 42, tick: 1, msg: "Proof-of-Charge 1/3 steady (53.6V / 17.6A)" },
        { delay: 1800, v: 54.0, a: 18.0, t: 39, tick: 2, msg: "Proof-of-Charge 2/3 steady (54.0V / 18.0A)" },
        { delay: 2700, v: 54.1, a: 18.1, t: 36, tick: 3, msg: "Proof-of-Charge 3/3 VERIFIED — Closure lock released!" },
      ];

      setStations((prev) =>
        prev.map((s) => {
          if (s.id !== stationId) return s;
          return {
            ...s,
            status: "VERIFYING",
            stage: "PROOF_OF_CHARGE",
            progressLabel: "Repair Done → Stabilizing 54V / 18A",
            slaLabel: "Verifying…",
            proofOfCharge: {
              ...s.proofOfCharge,
              simulating: true,
              stabilityTicks: 0,
              reason: "SOAK TEST: Waiting for 3 consecutive steady 54V / 18A readings…",
            },
            dispatch: s.dispatch
              ? { ...s.dispatch, status: "REPAIRING", etaMin: 0, distanceKm: 0 }
              : s.dispatch,
          };
        })
      );

      const timerIds: number[] = [];
      steps.forEach((step) => {
        const tid = window.setTimeout(() => {
          const ts = nowClock();
          const verified = step.tick >= 3;
          setStations((prev) =>
            prev.map((s) => {
              if (s.id !== stationId) return s;
              return {
                ...s,
                status: verified ? "RESOLVED" : "VERIFYING",
                stage: verified ? "CLOSED" : "PROOF_OF_CHARGE",
                slotsActive: verified ? s.slotsTotal : s.slotsActive,
                uptimePct: verified ? Math.min(99.8, Math.round((s.uptimePct + 2.4) * 10) / 10) : s.uptimePct,
                progressLabel: verified ? "RESOLVED & VERIFIED · 54.1V / 18.1A" : `Verifying Soak ${step.tick}/3`,
                slaEtaMin: 0,
                slaLabel: verified ? "Verified" : `Verify ${step.tick}/3`,
                driverReroute: verified ? null : s.driverReroute,
                dispatch: s.dispatch
                  ? { ...s.dispatch, status: verified ? "COMPLETED" : "REPAIRING" }
                  : null,
                telemetry: [
                  ...s.telemetry.slice(-8),
                  {
                    time: shortClock(),
                    voltage: step.v,
                    current: step.a,
                    tempC: step.t,
                    soc: Math.min(98, 76 + step.tick * 5),
                  },
                ],
                proofOfCharge: {
                  ...s.proofOfCharge,
                  locked: !verified,
                  simulating: !verified,
                  currentVoltage: step.v,
                  currentCurrent: step.a,
                  currentTempC: step.t,
                  stabilityTicks: step.tick,
                  verifiedAt: verified ? ts : undefined,
                  reason: verified
                    ? "UNLOCKED & VERIFIED: Steady 54.1V / 18.1A sustained (3/3 ticks)"
                    : `LOCKED: ${step.tick}/3 steady readings confirmed (${step.v}V / ${step.a}A)`,
                },
                agentTrace: [
                  ...s.agentTrace,
                  {
                    id: `tr-${Date.now()}-${step.tick}`,
                    timestamp: ts,
                    actor: "TELEMETRY_LOCK",
                    title: verified ? "Proof-of-Charge Verified · Auto-Closed" : `Telemetry Soak ${step.tick}/3`,
                    detail: step.msg,
                    level: verified ? "success" : "info",
                    ruleTag: verified ? "POC-OK" : `POC-${step.tick}/3`,
                  },
                ],
              };
            })
          );

          if (verified) {
            appendTimeline(stationId, "RESOLVED & VERIFIED (54.1V / 18.1A)", "success");
            appendAudit({
              stationId,
              category: "CLOSURE_LOCK",
              ruleId: "POC-LOCK-54V",
              decision: "Sustained 54.1V / 18.1A verified across 3 ticks; ticket unlocked & closed",
              outcome: "VERIFIED",
            });
            pushToast({
              title: "Proof-of-Charge verified — ticket unlocked",
              detail: `${stationId} stabilized at 54.1V / 18.1A across 3 consecutive ticks.`,
              tone: "success",
            });
          }
        }, step.delay);
        timerIds.push(tid);
      });
      simTimersRef.current.set(stationId, timerIds);
    },
    [appendAudit, appendTimeline, clearStationTimers, pushToast]
  );

  const closeTicket = useCallback(
    (stationId: string): boolean => {
      const target = stations.find((s) => s.id === stationId);
      if (!target || target.proofOfCharge.locked) {
        pushToast({
          title: "Closure Blocked by Proof-of-Charge",
          detail: `${stationId}: Cannot close until steady 54V / 18A telemetry is confirmed.`,
          tone: "critical",
        });
        return false;
      }
      setStations((prev) =>
        prev.map((s) =>
          s.id === stationId
            ? {
                ...s,
                status: "HEALTHY",
                stage: "CLOSED",
                progressLabel: "All Bays Nominal · Verified",
                slaLabel: "Healthy",
                driverReroute: null,
              }
            : s
        )
      );
      pushToast({
        title: "Station Returned to Service",
        detail: `${stationId} returned to HEALTHY pool.`,
        tone: "success",
      });
      return true;
    },
    [pushToast, stations]
  );

  const resetDemo = useCallback(() => {
    simTimersRef.current.forEach((timers) => timers.forEach((t) => window.clearTimeout(t)));
    simTimersRef.current.clear();
    setStations(cloneInitialStations());
    setSelectedStationId("BS-THN-042");
    setActiveRegion("MUMBAI_THANE");
    setTimeline(INITIAL_TIMELINE);
    setAuditLog(INITIAL_AUDIT_LOG);
    pushToast({
      title: "Demo Reset",
      detail: "Restored pristine Battery Smart station telemetry & incident state.",
      tone: "info",
    });
  }, [pushToast]);

  const selectedStation =
    stations.find((s) => s.id === selectedStationId) ?? stations[0];

  return (
    <VoltGuardContext.Provider
      value={{
        stations,
        selectedStationId,
        selectedStation,
        selectStation,
        activeRegion,
        setActiveRegion,
        offlineDemoMode,
        setOfflineDemoMode,
        language,
        setLanguage,
        timeline,
        auditLog,
        toast,
        dismissToast,
        reportFault,
        runPartnerCheckStep,
        triggerHighRiskSafetyLock,
        activateDriverShield,
        dispatchTechnician,
        togglePartPacked,
        simulateRepairAndRecovery,
        closeTicket,
        resetDemo,
      }}
    >
      {children}
      {toast && (
        <div
          className="fixed bottom-5 right-5 z-[100] max-w-sm rounded-2xl border border-[#E6ECE9] bg-white/95 px-4 py-3 text-slate-900 shadow-[0_14px_38px_rgba(15,23,42,0.12)] backdrop-blur-md transition-all"
          role="status"
        >
          <div className="flex items-start gap-3">
            <span
              className={`mt-1 h-2.5 w-2.5 shrink-0 rounded-full ${
                toast.tone === "critical"
                  ? "bg-red-500"
                  : toast.tone === "warn"
                  ? "bg-amber-400"
                  : toast.tone === "success"
                  ? "bg-[#22C55E]"
                  : "bg-emerald-500"
              }`}
            />
            <div className="min-w-0 flex-1">
              <div className="text-sm font-bold tracking-tight text-slate-900">{toast.title}</div>
              <div className="mt-0.5 text-xs leading-relaxed text-slate-500">{toast.detail}</div>
            </div>
            <button
              onClick={dismissToast}
              className="ml-1 text-xs text-slate-400 hover:text-slate-700"
              aria-label="Dismiss notification"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </VoltGuardContext.Provider>
  );
}

export function useVoltGuard() {
  const ctx = useContext(VoltGuardContext);
  if (!ctx) throw new Error("useVoltGuard must be used within VoltGuardProvider");
  return ctx;
}
