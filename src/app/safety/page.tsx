"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Droplets,
  Flame,
  Languages,
  Lock,
  OctagonAlert,
  ShieldAlert,
  ShieldCheck,
  ThermometerSun,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";

const PILLARS = [
  {
    icon: ThermometerSun,
    title: "Thermal Runaway Defense",
    badge: "70°C Hard Limit",
    desc: "Continuous IR and cell-level temperature monitoring triggers immediate contactor isolation before any thermal spike escalates.",
  },
  {
    icon: ShieldAlert,
    title: "Hard-Coded Safety Gate",
    badge: "SG-HARD-001",
    desc: "Deterministic rules permanently lock out partner DIY checks when smoke, burning smell, or arc-fault signatures appear—zero LLM override.",
  },
  {
    icon: Droplets,
    title: "IP67 Weatherproof Enclosures",
    badge: "Monsoon Ready",
    desc: "Sealed lithium-ion packs and elevated external MCB housings engineered for heavy Indian rain, dust, and extreme summer heat.",
  },
  {
    icon: Lock,
    title: "Proof-of-Charge 54V / 18A Gate",
    badge: "3-Tick Verified",
    desc: "No battery bay or incident ticket returns to public service until live charging telemetry confirms steady 54V / 18A output.",
  },
  {
    icon: Flame,
    title: "Class-D Fire Readiness",
    badge: "L3 HV Dispatch",
    desc: "High-risk escalations automatically dispatch L3 high-voltage technicians pre-packed with Class-D extinguishers and thermal cameras.",
  },
  {
    icon: ShieldCheck,
    title: "Smart BMS Pack Auth",
    badge: "AIS-156 Aligned",
    desc: "Encrypted CAN-bus handshake prevents unauthorized, damaged, or mismatched battery packs from ever energizing inside a slot.",
  },
];

const DOS = {
  en: [
    "Always inspect LED status lights from 1 foot away without opening panels.",
    "Keep station air vents clear of tarpaulins, boxes, and dust.",
    "Trip the external main MCB switch and step back 5 meters if you smell smoke.",
    "Use the red High-Risk Fault button in the Partner App for instant L3 escalation.",
  ],
  hi: [
    "पैनल खोले बिना हमेशा 1 फुट दूर से LED स्टेटस लाइट जांचें।",
    "स्टेशन के एयर वेंट को डिब्बों, तिरपाल और धूल से हमेशा साफ रखें।",
    "यदि धुआं या जलने की गंध आए तो बाहरी मुख्य MCB गिराएं और 5 मीटर पीछे हटें।",
    "तुरंत L3 टेक्नीशियन बुलाने के लिए पार्टनर ऐप में लाल हाई-रिस्क बटन दबाएं।",
  ],
};

const DONTS = {
  en: [
    "Never open high-voltage DC charger cabinets or touch exposed wiring.",
    "Never spray water or wet cloths near charging bays or cooling fans.",
    "Never bypass tripped MCB levers or force-lock an unverified battery pack.",
    "Never close a fault ticket manually before Proof-of-Charge turns green.",
  ],
  hi: [
    "हाई-वोल्टेज DC चार्जर कैबिनेट कभी न खोलें और खुले तारों को न छुएं।",
    "चार्जिंग स्लॉट या कूलिंग फैन के पास पानी या गीले कपड़े का उपयोग न करें।",
    "ट्रिप हुई MCB को जबरदस्ती चालू न करें और खराब बैटरी लॉक न करें।",
    "प्रूफ-ऑफ-चार्ज हरा होने से पहले टिकट को मैन्युअल रूप से बंद न करें।",
  ],
};

export default function SafetyCenterPage() {
  const [lang, setLang] = useState<"en" | "hi">("en");

  return (
    <div className="min-h-screen bg-[radial-gradient(ellipse_at_top,_#FFFFFF_0%,_#F4F7FC_50%,_#ECF8F1_100%)] text-[#0F172A]">
      <Navbar />

      <main className="mx-auto max-w-6xl px-4 pb-20 pt-12 sm:px-6 sm:pt-16">
        {/* Hero */}
        <div className="grid items-center gap-10 lg:grid-cols-12">
          <div className="lg:col-span-6">
            <span className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white px-3.5 py-1 text-xs font-semibold text-emerald-700 shadow-sm">
              <ShieldCheck className="h-3.5 w-3.5 text-[#16C762]" />
              VoltGuard × Battery Smart Safety Center
            </span>
            <h1 className="mt-4 text-4xl font-bold leading-[1.06] tracking-tight text-[#0D25A8] sm:text-5xl">
              Safety First,{" "}
              <span className="text-[#16C762]">Zero Compromise.</span>
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-slate-600 sm:text-base">
              Every battery swap, partner check, and technician dispatch passes through
              deterministic, hard-coded safety guardrails engineered for India&apos;s climate and
              busy street hubs.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                href="/partner"
                className="inline-flex items-center gap-2 rounded-full bg-red-600 px-5 py-3 text-xs font-bold text-white shadow-sm transition hover:bg-red-700"
              >
                <OctagonAlert className="h-4 w-4" />
                Test Smoke Lockout Live
              </Link>
              <Link
                href="/console"
                className="inline-flex items-center gap-2 rounded-full border border-[#DCE5DF] bg-white px-5 py-3 text-xs font-bold text-[#0D25A8] hover:border-[#0D25A8]"
              >
                View Safety Audit Log
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <img
              src="/images/fleet-tech.jpg"
              alt="VoltGuard 3D isometric swap station with protective green shield and safety technician"
              className="w-full rounded-3xl object-contain mix-blend-multiply"
            />
          </div>
        </div>

        {/* 6 Core Safety Pillars */}
        <section className="mt-20">
          <div className="mb-8 text-center">
            <span className="text-xs font-bold uppercase tracking-[0.16em] text-[#16C762]">
              Multi-Layer Protection
            </span>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
              Six Guardrails Behind Every Swap
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {PILLARS.map((p) => {
              const Icon = p.icon;
              return (
                <div
                  key={p.title}
                  className="rounded-2xl border border-[#E2E8E5] bg-white p-5 shadow-sm transition hover:border-emerald-200"
                >
                  <div className="flex items-center justify-between">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-[#16C762]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full bg-[#F1F5FF] px-2.5 py-0.5 font-mono text-[10px] font-bold text-[#0D25A8]">
                      {p.badge}
                    </span>
                  </div>
                  <h3 className="mt-4 text-[15px] font-bold text-slate-900">{p.title}</h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600">{p.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Bilingual Do's & Don'ts Protocol */}
        <section className="mt-20 rounded-3xl border border-[#E2E8E5] bg-white p-6 shadow-sm sm:p-9">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-900">
                {lang === "hi"
                  ? "स्टेशन पार्टनर सुरक्षा निर्देश"
                  : "Station Partner Safety Do's & Don'ts"}
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                {lang === "hi"
                  ? "हर बैटरी स्मार्ट हब पर पालन किए जाने वाले अनिवार्य नियम"
                  : "Mandatory ground-level safety SOP enforced across every Battery Smart hub"}
              </p>
            </div>
            <button
              onClick={() => setLang(lang === "en" ? "hi" : "en")}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#DCE5DF] bg-[#F8FAF9] px-4 py-2 text-xs font-bold text-[#0D25A8] hover:border-emerald-300"
            >
              <Languages className="h-3.5 w-3.5 text-[#16C762]" />
              {lang === "en" ? "Switch to हिंदी" : "Switch to English"}
            </button>
          </div>

          <div className="grid gap-5 md:grid-cols-2">
            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/55 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-emerald-800">
                <CheckCircle2 className="h-4 w-4 text-[#16C762]" />
                {lang === "hi" ? "क्या करें (DO's)" : "DO's — Always Follow"}
              </div>
              <ul className="space-y-2.5 text-xs leading-relaxed text-emerald-950">
                {DOS[lang].map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-[#16C762]" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-red-200 bg-red-50/55 p-5">
              <div className="mb-3 flex items-center gap-2 text-sm font-bold text-red-800">
                <XCircle className="h-4 w-4 text-red-600" />
                {lang === "hi" ? "क्या न करें (DON'Ts)" : "DON'Ts — Strictly Prohibited"}
              </div>
              <ul className="space-y-2.5 text-xs leading-relaxed text-red-950">
                {DONTS[lang].map((d) => (
                  <li key={d} className="flex gap-2">
                    <span className="mt-1 h-1.5 w-1.5 shrink-0 rounded-full bg-red-500" />
                    <span>{d}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
