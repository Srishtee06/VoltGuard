"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  Info,
  MapPin,
  Mic,
  Navigation,
  Paperclip,
  Phone,
  Send,
  ShieldAlert,
  Sparkles,
  Video,
  X,
} from "lucide-react";
import { useVoltGuard } from "@/lib/context";
import { nowClock } from "@/lib/engine";
import { LightMapCanvas } from "./LightMapCanvas";

interface ChatMsg {
  id: string;
  sender: "partner" | "ops" | "agent";
  senderName: string;
  time: string;
  text: string;
  showMap?: boolean;
}

interface OpsChatPanelProps {
  onOpenPartnerDrawer?: () => void;
}

export function OpsChatPanel({ onOpenPartnerDrawer }: OpsChatPanelProps) {
  const {
    stations,
    selectedStation: st,
    activeRegion,
    selectStation,
    activateDriverShield,
    runPartnerCheckStep,
    triggerHighRiskSafetyLock,
    simulateRepairAndRecovery,
  } = useVoltGuard();

  const [showInfo, setShowInfo] = useState(true);
  const [input, setInput] = useState("");
  const [messagesByStation, setMessagesByStation] = useState<Record<string, ChatMsg[]>>({});
  const scrollRef = useRef<HTMLDivElement>(null);

  const defaultMessages: ChatMsg[] = [
    {
      id: `m1-${st.id}`,
      sender: "partner",
      senderName: st.partnerName,
      time: "06:24 AM",
      text:
        st.status === "SAFETY_LOCK"
          ? `Alert! Noticed a burning smell near ${st.diagnosis?.slotId ?? "Slot 5"}. Stepped back and tripped main MCB.`
          : `Hi Ops! ${st.diagnosis?.slotId ?? "Slot 2"} status light is blinking amber on ${st.id}.`,
    },
    {
      id: `m2-${st.id}`,
      sender: "ops",
      senderName: "VoltGuard Ops",
      time: "06:24 AM",
      text:
        st.status === "SAFETY_LOCK"
          ? `STOP — Do NOT touch the unit. Hard-coded Safety Gate ${st.safetyGate?.ruleId} locked all DIY steps. L3 HV tech dispatched.`
          : `Greetings, ${st.partnerName.split(" ")[0]}! XGBoost classified ${
              st.diagnosis?.predictions[0].label ?? "nominal status"
            } (${st.diagnosis?.confidence ?? 99}%). Rerouting nearby drivers to keep queues clear.`,
    },
    {
      id: `m3-${st.id}`,
      sender: "ops",
      senderName: "VoltGuard Ops",
      time: "06:25 AM",
      text: st.driverReroute?.active
        ? `Driver Shield active: rerouting ${st.driverReroute.driversRerouted} incoming drivers to ${st.driverReroute.targetStationName}.`
        : "Live hub map shared below. Stand by for safe visual check or reroute trigger.",
      showMap: true,
    },
    {
      id: `m4-${st.id}`,
      sender: "partner",
      senderName: st.partnerName,
      time: "06:26 AM",
      text: "Got it, I'll follow the safe checklist. Please confirm once verified!",
    },
  ];

  const messages = messagesByStation[st.id] ?? defaultMessages;

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages.length, st.id]);

  const appendMsg = (msg: Omit<ChatMsg, "id" | "time">) => {
    const entry: ChatMsg = {
      ...msg,
      id: `${Date.now()}-${Math.random()}`,
      time: nowClock().slice(0, 5),
    };
    setMessagesByStation((prev) => ({
      ...prev,
      [st.id]: [...(prev[st.id] ?? defaultMessages), entry],
    }));
  };

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    const trimmed = input.trim();
    if (!trimmed) return;
    appendMsg({ sender: "ops", senderName: "VoltGuard Ops", text: trimmed });
    setInput("");

    const lower = trimmed.toLowerCase();
    window.setTimeout(() => {
      if (lower.includes("smoke") || lower.includes("burn") || lower.includes("fire")) {
        triggerHighRiskSafetyLock(st.id);
        appendMsg({
          sender: "agent",
          senderName: "Safety Gate",
          text: "SG-HARD-001 triggered! All DIY checks disabled. Main MCB isolation required. L3 HV technician auto-dispatched.",
        });
      } else if (lower.includes("reroute") || lower.includes("driver")) {
        activateDriverShield(st.id);
        appendMsg({
          sender: "agent",
          senderName: "Driver Shield",
          text: "Driver Shield arc activated — redirecting incoming queue to nearest healthy Battery Smart hub with priority credit.",
          showMap: true,
        });
      } else if (lower.includes("repair") || lower.includes("fix") || lower.includes("verify")) {
        simulateRepairAndRecovery(st.id);
        appendMsg({
          sender: "agent",
          senderName: "Proof-of-Charge Bot",
          text: "Running 54V / 18A soak test (3 consecutive ticks). Ticket closure lock will release once verified.",
        });
      } else if (lower.includes("lock") || lower.includes("close")) {
        appendMsg({
          sender: "agent",
          senderName: "Proof-of-Charge Bot",
          text: st.proofOfCharge.locked
            ? `Closure is currently LOCKED at ${st.proofOfCharge.currentVoltage.toFixed(1)}V / ${st.proofOfCharge.currentCurrent.toFixed(1)}A (${st.proofOfCharge.stabilityTicks}/${st.proofOfCharge.requiredTicks} steady ticks). Run 'Simulate Repair' to verify recovery.`
            : "Proof-of-Charge is verified! Ticket is unlocked and ready to close.",
        });
      } else if (lower.includes("hindi") || lower.includes("voice")) {
        appendMsg({
          sender: "agent",
          senderName: "Partner Assistant",
          text: "एक कदम पीछे खड़े रहें। पैनल खोले बिना LED लाइट देखें और बताएं कि क्या वह पीली चमक रही है। (Hindi voice prompt ready in Partner View.)",
        });
      } else {
        appendMsg({
          sender: "agent",
          senderName: "VoltGuard Agent",
          text: `Logged for ${st.id}. Current prediction: ${
            st.diagnosis?.predictions[0].label ?? "Healthy Nominal"
          } (${st.diagnosis?.confidence ?? 99}%). Try commands like "reroute", "smoke", "why locked", or "repair".`,
        });
      }
    }, 380);
  };

  const handleRerouteAction = () => {
    activateDriverShield(st.id);
    appendMsg({
      sender: "ops",
      senderName: "VoltGuard Ops",
      text: `There's a charger fault on ${st.id}. Activating Driver Shield to reroute incoming drivers to nearby healthy hub.`,
      showMap: true,
    });
    window.setTimeout(() => {
      appendMsg({
        sender: "partner",
        senderName: st.partnerName,
        text: "Copy that! Queue redirected and signage updated.",
      });
    }, 450);
  };

  const handleCheckIn = () => {
    runPartnerCheckStep(st.id, "FAILED", true);
    appendMsg({
      sender: "ops",
      senderName: "VoltGuard Ops",
      text: `Requesting safe LED photo check-in for ${st.diagnosis?.slotId ?? "Slot 2"}. Parts-in-Bag technician dispatched.`,
    });
  };

  const chargePct =
    st.status === "SAFETY_LOCK"
      ? 0
      : st.slotsTotal > 0
      ? Math.round((st.slotsActive / st.slotsTotal) * 100)
      : 0;

  return (
    <div className="flex h-full min-h-0 flex-1 overflow-hidden bg-white">
      {/* Main Chat Column matching Image 2 */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Chat Header */}
        <div className="flex items-center justify-between border-b border-[#EAEFEE] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 text-xs font-bold text-emerald-700 border border-emerald-200">
              {st.partnerName
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-[15px] font-bold text-slate-900">
                  {st.partnerName}
                </h2>
                <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  ONLINE
                </span>
                <span className="rounded-md bg-slate-100 px-2 py-0.5 font-mono text-[10px] font-semibold text-slate-600">
                  {st.id}
                </span>
              </div>
              <p className="text-xs text-slate-400">
                VoltGuard Autonomous Ops Channel · {st.shortName}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onOpenPartnerDrawer}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6ECE9] text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
              title="Open Partner Mobile View"
            >
              <Video className="h-4 w-4" />
            </button>
            <button
              onClick={handleCheckIn}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-[#E6ECE9] text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
              title="Trigger partner check-in"
            >
              <Phone className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowInfo((v) => !v)}
              className={`flex h-9 w-9 items-center justify-center rounded-full border transition ${
                showInfo
                  ? "border-emerald-500 bg-emerald-500 text-white"
                  : "border-[#E6ECE9] text-slate-500 hover:bg-slate-50"
              }`}
              title="Toggle Info Panel"
            >
              <Info className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Message Stream */}
        <div
          ref={scrollRef}
          className="flex-1 space-y-4 overflow-y-auto px-6 py-5"
        >
          {messages.map((m) => {
            const isOut = m.sender === "ops";
            return (
              <div
                key={m.id}
                className={`flex flex-col ${isOut ? "items-end" : "items-start"}`}
              >
                <div className="mb-1 flex items-center gap-2 text-[10px] text-slate-400">
                  <span className="font-semibold text-slate-600">{m.senderName}</span>
                  <span>{m.time}</span>
                </div>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-[13px] leading-relaxed ${
                    isOut
                      ? "bg-[#22C55E] font-medium text-white shadow-[0_4px_14px_rgba(34,197,94,0.22)]"
                      : m.sender === "agent"
                      ? "border border-emerald-200 bg-emerald-50/80 text-slate-800"
                      : "bg-[#F3F5F4] text-slate-800"
                  }`}
                >
                  {m.text}
                </div>

                {/* Embedded Live Map Card Inside Chat Stream (matching Image 2!) */}
                {m.showMap && (
                  <div className="mt-2.5 h-[220px] w-full max-w-[560px] overflow-hidden rounded-2xl border border-[#E6ECE9] shadow-sm">
                    <LightMapCanvas
                      stations={stations}
                      selectedStationId={st.id}
                      activeRegion={activeRegion}
                      onSelectStation={selectStation}
                      variant="chat"
                    />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* Quick Action Pills Row matching Image 2 ("Reroute truck 15" / "Request check-in") */}
        <div className="grid grid-cols-2 gap-3 border-t border-[#F0F3F2] px-6 pt-3 sm:grid-cols-4">
          <button
            onClick={handleRerouteAction}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4EAE7] bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
          >
            <Navigation className="h-3.5 w-3.5 text-emerald-600" />
            Reroute drivers
          </button>
          <button
            onClick={handleCheckIn}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#E4EAE7] bg-white px-3 py-2 text-xs font-semibold text-slate-700 transition hover:border-emerald-300 hover:bg-emerald-50"
          >
            <MapPin className="h-3.5 w-3.5 text-amber-500" />
            Request check-in
          </button>
          <button
            onClick={() => triggerHighRiskSafetyLock(st.id)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-red-200 bg-red-50/70 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-100"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Smoke lockout
          </button>
          <button
            onClick={() => simulateRepairAndRecovery(st.id)}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Simulate repair
          </button>
        </div>

        {/* Clean Composer matching Image 2 */}
        <form
          onSubmit={handleSend}
          className="flex items-center gap-2.5 px-6 py-4"
        >
          <button
            type="button"
            onClick={handleCheckIn}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Attach LED photo"
          >
            <Paperclip className="h-4 w-4" />
          </button>
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message partner or ask VoltGuard agent (e.g. 'reroute', 'smoke', 'why locked')..."
            className="flex-1 rounded-full border border-[#E6ECE9] bg-[#F7F9F8] px-4 py-2.5 text-xs text-slate-900 placeholder-slate-400 outline-none transition focus:border-emerald-400 focus:bg-white"
          />
          <button
            type="button"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-slate-400 hover:bg-slate-100 hover:text-slate-700"
            aria-label="Voice input"
          >
            <Mic className="h-4 w-4" />
          </button>
          <button
            type="submit"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#22C55E] text-white shadow-sm transition hover:bg-emerald-600"
            aria-label="Send message"
          >
            <Send className="h-4 w-4" />
          </button>
        </form>
      </div>

      {/* Right Slide-In Info Panel matching Image 2 EXACTLY */}
      {showInfo && (
        <aside className="hidden w-[290px] shrink-0 flex-col overflow-y-auto border-l border-[#EAEFEE] bg-[#FAFBFB] p-4 xl:flex">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Info</h3>
            <button
              onClick={() => setShowInfo(false)}
              className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E6ECE9] bg-white text-slate-500 hover:text-slate-900"
              aria-label="Close info panel"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Map Thumbnail + Overlapping Avatar */}
          <div className="relative rounded-2xl border border-[#E6ECE9] bg-white pb-4">
            <div className="h-[110px] w-full overflow-hidden rounded-t-2xl">
              <LightMapCanvas
                stations={stations}
                selectedStationId={st.id}
                activeRegion={activeRegion}
                variant="thumb"
              />
            </div>
            <div className="-mt-7 px-4">
              <div className="flex h-12 w-12 items-center justify-center rounded-full border-4 border-white bg-emerald-50 text-sm font-bold text-emerald-700 shadow-sm">
                {st.partnerName
                  .split(" ")
                  .map((n) => n[0])
                  .join("")}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <span className="text-[15px] font-bold text-slate-900">
                  {st.partnerName.split(" ")[0]}
                </span>
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-semibold ${
                    st.status === "SAFETY_LOCK"
                      ? "bg-red-50 text-red-600"
                      : st.status === "HEALTHY" || st.status === "RESOLVED"
                      ? "bg-emerald-50 text-emerald-700"
                      : "bg-amber-50 text-amber-700"
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      st.status === "SAFETY_LOCK"
                        ? "bg-red-500"
                        : st.status === "HEALTHY" || st.status === "RESOLVED"
                        ? "bg-emerald-500"
                        : "bg-amber-500"
                    }`}
                  />
                  {st.status.replace("_", " ")}
                </span>
              </div>

              <div className="mt-3 grid grid-cols-3 gap-2 border-t border-[#F0F3F2] pt-3">
                <div>
                  <div className="text-[9px] font-semibold uppercase text-slate-400">Charge</div>
                  <div className="font-mono text-xs font-bold tabular-nums text-slate-900">
                    {chargePct}%
                  </div>
                </div>
                <div>
                  <div className="text-[9px] font-semibold uppercase text-slate-400">Station</div>
                  <div className="font-mono text-xs font-bold text-slate-900">
                    {st.id.slice(-3)}
                  </div>
                </div>
                <div>
                  <div className="text-[9px] font-semibold uppercase text-slate-400">Voltage</div>
                  <div className="font-mono text-xs font-bold tabular-nums text-slate-900">
                    {st.proofOfCharge.currentVoltage.toFixed(1)}V
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Details */}
          <div className="mt-4">
            <div className="mb-1.5 text-[11px] font-bold text-slate-700">Details</div>
            <div className="rounded-xl border border-[#E6ECE9] bg-white p-3 text-xs leading-relaxed text-slate-600">
              {st.diagnosis
                ? st.diagnosis.summary
                : `${st.name} operating nominally with ${st.slotsActive}/${st.slotsTotal} bays ready.`}
            </div>
          </div>

          {/* Reroute Paths (matching "Miles Driven" section in Image 2) */}
          <div className="mt-4">
            <div className="mb-1.5 text-[11px] font-bold text-slate-700">
              Driver Shield Routes
            </div>
            <div className="space-y-1.5 rounded-xl border border-[#E6ECE9] bg-white p-3 text-[11px]">
              {st.driverReroute ? (
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold text-slate-700">
                    {st.id.slice(-3)} → {st.driverReroute.targetStationId.slice(-3)}
                  </span>
                  <span className="font-mono text-emerald-600">
                    {st.driverReroute.driversRerouted} drivers
                  </span>
                </div>
              ) : (
                <div className="flex items-center justify-between text-slate-400">
                  <span>Direct queue active</span>
                  <span className="font-mono">0 rerouted</span>
                </div>
              )}
              <div className="flex items-center justify-between border-t border-[#F1F5F4] pt-1.5">
                <span className="text-slate-500">Reserve Hub</span>
                <span className="font-mono font-medium text-slate-700">BS-THN-019</span>
              </div>
            </div>
          </div>

          {/* Parts-in-Bag / Load Details */}
          <div className="mt-4">
            <div className="mb-1.5 text-[11px] font-bold text-slate-700">
              Station &amp; Parts Details
            </div>
            <div className="space-y-2 rounded-xl border border-[#E6ECE9] bg-white p-3 text-[11px]">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Proof-of-Charge</span>
                <span
                  className={`font-mono font-semibold ${
                    st.proofOfCharge.locked ? "text-amber-600" : "text-emerald-600"
                  }`}
                >
                  {st.proofOfCharge.locked ? "LOCKED" : "VERIFIED"}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Active Bays</span>
                <span className="font-mono font-semibold text-slate-800">
                  {st.slotsActive} / {st.slotsTotal}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Parts Bag</span>
                <span className="font-mono font-semibold text-slate-800">
                  {st.dispatch ? `${st.dispatch.partsBag.length} items` : "Standby"}
                </span>
              </div>
            </div>
          </div>
        </aside>
      )}
    </div>
  );
}
