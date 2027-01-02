"use client";

import React, { useState } from "react";
import {
  Camera,
  CheckCircle2,
  Languages,
  OctagonAlert,
  ShieldAlert,
  Sparkles,
  Volume2,
  Wrench,
  XCircle,
} from "lucide-react";
import { useVoltGuard } from "@/lib/context";
import { speakGuidedText } from "@/lib/hindi-speech";
import { VoltGuardLogoIcon } from "./BrandMark";

interface PartnerMobileCardProps {
  stationId?: string;
  compact?: boolean;
}

export function PartnerMobileCard({ stationId, compact = false }: PartnerMobileCardProps) {
  const {
    stations,
    selectedStation,
    language,
    setLanguage,
    runPartnerCheckStep,
    triggerHighRiskSafetyLock,
  } = useVoltGuard();

  const station =
    (stationId ? stations.find((s) => s.id === stationId) : selectedStation) ?? selectedStation;

  const [speaking, setSpeaking] = useState(false);
  const [photoCaptured, setPhotoCaptured] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState<string | null>(null);
  const [activeVoiceLabel, setActiveVoiceLabel] = useState<string | null>(null);
  const [missingHindiVoice, setMissingHindiVoice] = useState(false);

  const isLocked = station.safetyGate?.status === "LOCKED_HIGH_RISK";
  const step = station.partnerSteps[station.activePartnerStepIndex] ?? station.partnerSteps[0];
  const allPassed = station.partnerSteps.every((s) => s.status === "PASSED") && !isLocked;

  const handleVoiceGuide = async () => {
    const text = isLocked
      ? language === "hi"
        ? station.safetyGate?.requiredActionHi ?? ""
        : station.safetyGate?.requiredAction ?? ""
      : language === "hi"
      ? step.voiceHi
      : step.voiceEn;

    setVoiceTranscript(text);
    setSpeaking(true);
    setMissingHindiVoice(false);

    const res = await speakGuidedText(text, language, () => setSpeaking(false));
    setActiveVoiceLabel(res.voiceName);
    setMissingHindiVoice(res.usedFallbackEnglish);
  };

  const handleOutcome = (outcome: "PASSED" | "FAILED") => {
    runPartnerCheckStep(station.id, outcome, photoCaptured);
    setPhotoCaptured(false);
  };

  return (
    <div
      className={`mx-auto w-full ${
        compact ? "max-w-[360px]" : "max-w-[385px]"
      } overflow-hidden rounded-[36px] border-[8px] border-[#111827] bg-white text-slate-900 shadow-[0_24px_64px_-16px_rgba(15,23,42,0.28)]`}
    >
      {/* Phone Notch Header */}
      <div className="flex items-center justify-between bg-white px-5 pb-2 pt-3 text-[11px] font-bold text-slate-900">
        <span className="inline-flex items-center gap-1.5">
          <VoltGuardLogoIcon size={15} />
          <span>9:41</span>
        </span>
        <span className="h-4 w-20 rounded-full bg-[#111827]" />
        <span className="font-mono text-[10px] text-emerald-600">5G</span>
      </div>

      {/* Greeting Row matching Image 1 phone */}
      <div className="flex items-center justify-between border-b border-[#F0F3F2] px-5 py-3">
        <div className="flex items-center gap-2.5">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700">
            {station.partnerName
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </span>
          <div className="leading-tight">
            <div className="text-[13px] font-bold text-slate-900">
              {language === "hi" ? `नमस्ते, ${station.partnerName.split(" ")[0]}!` : `Hello, ${station.partnerName.split(" ")[0]}!`}
            </div>
            <div className="font-mono text-[10px] text-slate-400">{station.id}</div>
          </div>
        </div>

        <button
          onClick={() => setLanguage(language === "en" ? "hi" : "en")}
          className="inline-flex items-center gap-1 rounded-full border border-[#E6ECE9] bg-[#F7F9F8] px-2.5 py-1 text-[10px] font-bold text-emerald-700 transition hover:bg-emerald-50"
        >
          <Languages className="h-3 w-3" />
          {language === "en" ? "EN / हिंदी" : "हिंदी / EN"}
        </button>
      </div>

      {/* Content */}
      <div className="space-y-3.5 p-4">
        {/* Green Hero Banner matching Image 1 phone card */}
        <div className="rounded-2xl bg-gradient-to-br from-[#22C55E] to-[#16A34A] p-4 text-white shadow-sm">
          <div className="flex items-center justify-between">
            <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-semibold">
              {language === "hi" ? "स्टेशन पार्टनर" : "Station Partner"}
            </span>
            <span className="font-mono text-[10px] font-semibold opacity-90">
              {station.slotsActive}/{station.slotsTotal} bays
            </span>
          </div>
          <div className="mt-2 text-lg font-bold tracking-tight">{station.shortName}</div>
          <button
            onClick={handleVoiceGuide}
            className="mt-3 flex w-full items-center justify-between rounded-xl bg-white/18 px-3 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-white/25"
          >
            <span className="inline-flex items-center gap-2">
              <Volume2 className="h-4 w-4" />
              {language === "hi" ? "आवाज़ में निर्देश सुनें" : "Voice-Guided Step"}
            </span>
            {speaking ? (
              <span className="flex h-4 items-center gap-0.5">
                <span className="voice-bar-1 w-0.5 rounded-full bg-white" />
                <span className="voice-bar-2 w-0.5 rounded-full bg-white" />
                <span className="voice-bar-3 w-0.5 rounded-full bg-white" />
                <span className="voice-bar-4 w-0.5 rounded-full bg-white" />
              </span>
            ) : (
              <span className="font-mono text-[9.5px] opacity-85">
                {language === "hi" ? "HI" : "EN"}
              </span>
            )}
          </button>
        </div>

        {voiceTranscript && (speaking || missingHindiVoice) && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-[11px] text-emerald-900">
            <div className="italic">“{voiceTranscript}”</div>
            {activeVoiceLabel && !missingHindiVoice && (
              <div className="mt-1 font-mono text-[9.5px] font-semibold text-emerald-700">
                Voice: {activeVoiceLabel}
              </div>
            )}
            {missingHindiVoice && (
              <div className="mt-1 text-[10px] font-medium text-amber-800">
                No native Hindi (hi-IN) voice installed in this browser. For the clearest Hindi
                accent, open in Chrome or add macOS &ldquo;Lekha (Hindi)&rdquo; under System Settings →
                Accessibility → Spoken Content.
              </div>
            )}
          </div>
        )}

        {/* HARD-CODED SAFETY LOCKOUT */}
        {isLocked ? (
          <div className="rounded-2xl border-2 border-red-400 bg-red-50 p-4">
            <div className="flex items-center gap-2 text-red-700">
              <OctagonAlert className="h-6 w-6 shrink-0 animate-pulse" />
              <div>
                <div className="font-mono text-[10px] font-bold uppercase">
                  {station.safetyGate?.ruleId} · LOCKOUT
                </div>
                <div className="text-sm font-bold">
                  {language === "hi" ? "सुरक्षा लॉक सक्रिय" : "DIY Checks Disabled"}
                </div>
              </div>
            </div>
            <p className="mt-2.5 text-[13px] font-bold leading-snug text-red-900">
              {language === "hi"
                ? station.safetyGate?.requiredActionHi
                : station.safetyGate?.requiredAction}
            </p>
            {station.dispatch && (
              <div className="mt-3 flex items-center gap-2.5 rounded-xl bg-white p-2.5 text-xs shadow-sm">
                <Wrench className="h-4 w-4 text-amber-600" />
                <div>
                  <div className="font-bold text-slate-900">{station.dispatch.techName}</div>
                  <div className="text-[10px] text-slate-500">
                    Auto-escalated · ETA {station.dispatch.etaMin}m
                  </div>
                </div>
              </div>
            )}
          </div>
        ) : allPassed ? (
          <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-5 text-center">
            <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-600" />
            <div className="mt-2 text-sm font-bold text-slate-900">
              {language === "hi" ? "सभी जांच पूरी हुईं" : "All Safe Checks Completed"}
            </div>
            <p className="mt-1 text-xs text-slate-600">
              {language === "hi"
                ? "अब 54V / 18A चार्जिंग की पुष्टि हो रही है।"
                : "Ops Console is verifying 54V / 18A Proof-of-Charge telemetry."}
            </p>
          </div>
        ) : (
          <div className="rounded-2xl border border-[#EAEFEE] bg-[#FAFBFB] p-4">
            <div className="flex items-center justify-between text-[10.5px]">
              <span className="font-mono font-bold text-emerald-700">
                {language === "hi"
                  ? `चरण ${step.stepNumber} / ${station.partnerSteps.length}`
                  : `STEP ${step.stepNumber} OF ${station.partnerSteps.length}`}
              </span>
              <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[9.5px] font-bold text-emerald-700">
                {language === "hi" ? "सुरक्षित जांच" : "LV Safe Check"}
              </span>
            </div>

            <div className="mt-2 flex gap-1.5">
              {station.partnerSteps.map((ps, idx) => (
                <div
                  key={ps.id}
                  className={`h-1 flex-1 rounded-full ${
                    ps.status === "PASSED"
                      ? "bg-[#22C55E]"
                      : ps.status === "FAILED"
                      ? "bg-amber-400"
                      : idx === station.activePartnerStepIndex
                      ? "bg-slate-800"
                      : "bg-slate-200"
                  }`}
                />
              ))}
            </div>

            <h3 className="mt-3 text-[15px] font-bold text-slate-900">
              {language === "hi" ? step.titleHi : step.titleEn}
            </h3>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
              {language === "hi" ? step.instructionHi : step.instructionEn}
            </p>

            <button
              onClick={() => setPhotoCaptured(true)}
              className={`mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed px-3 py-2 text-[11px] font-semibold transition ${
                photoCaptured
                  ? "border-emerald-400 bg-emerald-50 text-emerald-700"
                  : "border-slate-300 bg-white text-slate-600 hover:border-emerald-400"
              }`}
            >
              {photoCaptured ? (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  <span>
                    {language === "hi" ? "LED फोटो संलग्न" : "LED Photo Captured · Amber Blink"}
                  </span>
                </>
              ) : (
                <>
                  <Camera className="h-3.5 w-3.5" />
                  <span>{language === "hi" ? "LED फोटो लें" : "Snap LED Photo"}</span>
                </>
              )}
            </button>

            <div className="mt-3.5 grid grid-cols-2 gap-2.5">
              <button
                onClick={() => handleOutcome("PASSED")}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-[#22C55E] py-2.5 text-xs font-bold text-white transition hover:bg-emerald-600"
              >
                <CheckCircle2 className="h-4 w-4" />
                {language === "hi" ? "सही है" : "Looks Good"}
              </button>
              <button
                onClick={() => handleOutcome("FAILED")}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-amber-400 py-2.5 text-xs font-bold text-slate-950 transition hover:bg-amber-500"
              >
                <XCircle className="h-4 w-4" />
                {language === "hi" ? "खराब है" : "Still Broken"}
              </button>
            </div>
          </div>
        )}

        {/* Bold Red Safety Gate Demo Trigger */}
        <button
          onClick={() => triggerHighRiskSafetyLock(station.id)}
          className="flex w-full items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50 px-3 py-2.5 text-xs font-bold text-red-700 transition hover:bg-red-100"
        >
          <ShieldAlert className="h-4 w-4 text-red-600" />
          {language === "hi"
            ? "हाई-रिस्क फॉल्ट (धुआं / गंध)"
            : "High-Risk Fault (Smoke / Burning Smell)"}
        </button>
      </div>
    </div>
  );
}
