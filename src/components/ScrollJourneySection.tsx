"use client";

import React, { useEffect, useRef, useState } from "react";

interface JourneyStop {
  year: string;
  tag: string;
  title: string;
  detail: string;
  threshold: number;
}

const JOURNEY_STOPS: JourneyStop[] = [
  {
    year: "FY 2023",
    tag: "Scale",
    title: "Expanded across 10+ Indian cities",
    detail:
      "Partnered with local Smartpreneurs to establish rapid 2-minute battery swap stations along high-demand commuter corridors.",
    threshold: 0.12,
  },
  {
    year: "FY 2024",
    tag: "Hardware",
    title: "100,000+ Li-ion batteries deployed",
    detail:
      "Scaled smart BMS-equipped battery packs with real-time voltage, current, and thermal telemetry streaming to ops teams.",
    threshold: 0.36,
  },
  {
    year: "FY 2025",
    tag: "Network",
    title: "1,500+ stations & 100M+ swaps",
    detail:
      "Became India's largest battery-swapping network across 80+ Tier-1, Tier-2, and Tier-3 cities powering 100K+ drivers monthly.",
    threshold: 0.62,
  },
  {
    year: "NOW · VoltGuard",
    tag: "Autonomy",
    title: "Zero-guesswork autonomous recovery",
    detail:
      "Added XGBoost diagnostics, hard-coded SG-HARD-001 safety gates, Driver Shield rerouting, and 54V / 18A Proof-of-Charge closure locks.",
    threshold: 0.84,
  },
];

function IsometricTotemPole({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Soft shadow */}
      <ellipse cx="14" cy="48" rx="14" ry="5" fill="rgba(13,37,168,0.08)" />
      {/* White front-left face */}
      <polygon points="0,4 12,10 12,48 0,42" fill="#FFFFFF" stroke="#DCE3F2" strokeWidth="1" />
      {/* Pale blue right face */}
      <polygon points="12,10 22,4 22,42 12,48" fill="#E8EEF9" stroke="#DCE3F2" strokeWidth="1" />
      {/* Emerald top cap */}
      <polygon points="0,4 10,-2 22,4 12,10" fill="#18F24B" />
      {/* Tiny crisp VoltGuard split-V bolt on pole top */}
      <g transform="translate(3, 8) scale(0.1)">
        <path d="M 8 23 L 31 23 L 40 52 L 34 59 L 44 83 L 35 83 Z" fill="#050806" />
        <path d="M 65 23 L 92 23 L 64 51 L 78 51 L 47 84 L 54 57 L 42 57 Z" fill="#050806" />
      </g>
      {/* Vertical crisp VoltGuard branding on pole matching Screenshot 4 */}
      <text
        x="6"
        y="34"
        fill="#0D25A8"
        fontSize="5.2"
        fontWeight="800"
        textAnchor="middle"
        transform="rotate(-90 6 30)"
      >
        VoltGuard
      </text>
      <text
        x="17"
        y="34"
        fill="#16C762"
        fontSize="5.2"
        fontWeight="800"
        textAnchor="middle"
        transform="rotate(-90 17 30)"
      >
        VoltGuard
      </text>
    </g>
  );
}

function IsometricSwapKiosk({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      <ellipse cx="28" cy="54" rx="30" ry="11" fill="rgba(13,37,168,0.1)" />
      {/* Left cobalt face with green battery slots */}
      <polygon points="0,12 28,26 28,58 0,44" fill="#0D25A8" />
      {/* Right cobalt face */}
      <polygon points="28,26 52,14 52,46 28,58" fill="#1432C8" />
      {/* Emerald top roof with VoltGuard label */}
      <polygon points="0,12 24,0 52,14 28,26" fill="#16C762" />
      {/* Glowing green battery slots */}
      {[0, 1, 2].map((row) =>
        [0, 1].map((col) => (
          <rect
            key={`${row}-${col}`}
            x={6 + col * 10}
            y={20 + row * 9}
            width="6"
            height="6"
            rx="1"
            fill={row === 1 && col === 1 ? "#FFFFFF" : "#34D399"}
            transform="skewY(26)"
          />
        ))
      )}
      <text
        x="26"
        y="15"
        fill="#FFFFFF"
        fontSize="5"
        fontWeight="800"
        textAnchor="middle"
      >
        VoltGuard
      </text>
    </g>
  );
}

function IsometricBuilding({ x, y, h = 68, label }: { x: number; y: number; h?: number; label?: string }) {
  return (
    <g transform={`translate(${x}, ${y})`}>
      {/* Left face */}
      <polygon points={`0,18 28,32 28,${32 + h} 0,${18 + h}`} fill="#C7D4F2" />
      {/* Right face */}
      <polygon points={`28,32 54,18 54,${18 + h} 28,${32 + h}`} fill="#DDE6FA" />
      {/* Roof */}
      <polygon points="0,18 26,4 54,18 28,32" fill="#EEF3FF" />
      {/* Windows */}
      {[12, 26, 40, 54].map(
        (wy) =>
          wy < h && (
            <g key={wy}>
              <rect x="6" y={18 + wy} width="5" height="8" rx="1" fill="#FFFFFF" transform="skewY(26)" />
              <rect x="16" y={18 + wy} width="5" height="8" rx="1" fill="#FFFFFF" transform="skewY(26)" />
            </g>
          )
      )}
      {label && (
        <g transform="translate(27, 17) rotate(-25) skewX(26)">
          <text x="0" y="0" textAnchor="middle" fill="#0D25A8" fontSize="6" fontWeight="800">
            {label}
          </text>
        </g>
      )}
    </g>
  );
}

export function ScrollJourneySection() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    let rafId = 0;

    const updateProgress = () => {
      const el = sectionRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight;
      const totalScrollable = rect.height - viewportH * 0.45;
      const scrolled = viewportH * 0.55 - rect.top;
      const next = Math.max(0, Math.min(1, scrolled / Math.max(1, totalScrollable)));
      setProgress(next);
    };

    const onScroll = () => {
      window.cancelAnimationFrame(rafId);
      rafId = window.requestAnimationFrame(updateProgress);
    };

    updateProgress();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  // Compute exact EV position along diagonal isometric road (68, 128) -> (610, 560)
  const carX = 68 + progress * 490;
  const carY = 128 + progress * 392;

  return (
    <section
      ref={sectionRef}
      className="relative w-full overflow-x-clip bg-gradient-to-br from-[#F4F8FF] via-[#EAFBF2] to-[#E2F7EC] py-20 sm:py-28"
      aria-label="Our Journey scroll-driven road"
    >
      {/* Subtle full-bleed top/bottom fade blending smoothly into neighboring white sections */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-white to-transparent" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-white to-transparent" />

      <div className="relative mx-auto max-w-6xl px-4 sm:px-6">
        <div className="mb-12 text-center">
          <h2 className="text-3xl font-bold tracking-tight text-[#0D25A8] sm:text-5xl">
            Our <span className="text-[#16C762]">Journey</span>
          </h2>
          <p className="mt-2.5 text-sm text-slate-600">
            Scroll down to watch our electric rickshaw glide past every VoltGuard milestone.
          </p>
        </div>

        <div className="grid items-start gap-10 lg:grid-cols-12">
          {/* LEFT: Sticky Isometric Road Canvas with Scroll-Driven Vehicle */}
          <div className="lg:sticky lg:top-24 lg:col-span-6">
            <div className="relative overflow-hidden">
              <svg
                viewBox="0 0 640 580"
                className="h-auto w-full select-none"
                role="img"
                aria-label="Isometric road with electric rickshaw moving with scroll progress"
              >
                {/* Cross side roads */}
                <polygon points="0,330 640,-40 640,22 0,392" fill="rgba(255,255,255,0.7)" />
                <polygon points="180,580 640,310 640,362 248,580" fill="rgba(255,255,255,0.58)" />

                {/* Main Diagonal White Isometric Road */}
                <polygon points="-20,66 660,598 612,638 -68,108" fill="#FFFFFF" />
                {/* Dashed center lane */}
                <line
                  x1="12"
                  y1="108"
                  x2="620"
                  y2="594"
                  stroke="#DCE5F3"
                  strokeWidth="3.5"
                  strokeDasharray="16 14"
                />

                {/* Active traveled emerald progress track */}
                <line
                  x1="68"
                  y1="128"
                  x2={carX}
                  y2={carY}
                  stroke="#16C762"
                  strokeWidth="4.5"
                  strokeLinecap="round"
                  opacity="0.7"
                />

                {/* Background Isometric Buildings labeled VoltGuard */}
                <IsometricBuilding x={75} y={14} h={84} label="VoltGuard" />
                <IsometricBuilding x={135} y={40} h={66} />
                <IsometricBuilding x={465} y={18} h={58} label="VoltGuard" />

                {/* Trees */}
                {[
                  [195, 130],
                  [225, 152],
                  [125, 315],
                  [155, 338],
                  [185, 360],
                  [510, 290],
                ].map(([tx, ty], i) => (
                  <g key={i} transform={`translate(${tx}, ${ty})`}>
                    <rect x="-2" y="10" width="4" height="16" fill="#0D25A8" opacity="0.45" />
                    <circle cx="0" cy="4" r="13" fill="#16C762" />
                    <circle cx="-4" cy="0" r="7" fill="#34D399" opacity="0.55" />
                  </g>
                ))}

                {/* Solar panel array */}
                <g transform="translate(245, 445)">
                  {[0, 38, 76].map((ox) =>
                    [0, 30].map((oy) => (
                      <polygon
                        key={`${ox}-${oy}`}
                        points={`${ox},${oy + 12} ${ox + 26},${oy} ${ox + 34},${oy + 16} ${ox + 8},${oy + 28}`}
                        fill="#FFFFFF"
                        stroke="#DCE5F3"
                        strokeWidth="1.5"
                      />
                    ))
                  )}
                </g>

                {/* VoltGuard Swap Kiosks + Vertical White Totem Poles (matching Screenshot 4!) */}
                <IsometricSwapKiosk x={375} y={248} />
                <IsometricTotemPole x={342} y={266} />

                <IsometricSwapKiosk x={495} y={145} />
                <IsometricTotemPole x={465} y={162} />

                <IsometricTotemPole x={232} y={208} />

                {/* Milestone nodes along the road */}
                {JOURNEY_STOPS.map((stop, idx) => {
                  const mx = 68 + stop.threshold * 490;
                  const my = 128 + stop.threshold * 392;
                  const reached = progress >= stop.threshold - 0.08;
                  return (
                    <g key={stop.year} transform={`translate(${mx}, ${my})`}>
                      <circle
                        r={reached ? 9 : 6}
                        fill={reached ? "#16C762" : "#FFFFFF"}
                        stroke={reached ? "#FFFFFF" : "#CBD5E1"}
                        strokeWidth="2.5"
                      />
                      <text
                        x="0"
                        y="-14"
                        textAnchor="middle"
                        fill={reached ? "#0D25A8" : "#64748B"}
                        fontSize="9"
                        fontWeight="800"
                      >
                        {idx + 1}
                      </text>
                    </g>
                  );
                })}

                {/* Scroll-Driven 3D-Style Emerald Roof E-Rickshaw */}
                <g
                  transform={`translate(${carX}, ${carY})`}
                  style={{ transition: "transform 110ms linear" }}
                >
                  {/* Ground shadow */}
                  <ellipse cx="0" cy="18" rx="30" ry="11" fill="rgba(13,37,168,0.18)" />
                  {/* Rear wheels */}
                  <ellipse cx="-14" cy="14" rx="6" ry="7" fill="#0F172A" />
                  <ellipse cx="14" cy="18" rx="6" ry="7" fill="#0F172A" />
                  {/* Vehicle lower cobalt body */}
                  <polygon points="-24,0 8,16 26,6 -6,-10" fill="#0D25A8" />
                  <polygon points="-24,0 8,16 8,4 -24,-12" fill="#1838D4" />
                  {/* Passenger compartment */}
                  <polygon points="-22,-12 4,2 4,-16 -22,-28" fill="#E8EEF9" stroke="#0D25A8" strokeWidth="1" />
                  {/* Driver figure */}
                  <circle cx="8" cy="-8" r="4.5" fill="#FDE68A" />
                  <rect x="4" y="-3" width="8" height="8" rx="2" fill="#EF4444" />
                  {/* Iconic Bright Emerald Roof with tiny VoltGuard badge */}
                  <polygon points="-26,-24 8,-8 28,-18 -6,-34" fill="#16C762" />
                  <polygon points="-26,-24 8,-8 8,-4 -26,-20" fill="#0EA852" />
                  <circle cx="2" cy="-21" r="2.2" fill="#FFFFFF" />
                  {/* Soft front headlight beam */}
                  <polygon points="24,4 48,14 42,24 20,11" fill="rgba(22,199,98,0.16)" />
                </g>
              </svg>
            </div>
          </div>

          {/* RIGHT: Milestone Cards Moving & Highlighting with Scroll Pace */}
          <div className="space-y-6 lg:col-span-6">
            {JOURNEY_STOPS.map((stop, idx) => {
              const active =
                progress >= stop.threshold - 0.14 &&
                (idx === JOURNEY_STOPS.length - 1 ||
                  progress < JOURNEY_STOPS[idx + 1].threshold - 0.14);
              const passed = progress >= stop.threshold - 0.14;

              return (
                <div
                  key={stop.year}
                  className={`rounded-2xl border bg-white/95 p-6 backdrop-blur-sm transition-all duration-500 ${
                    active
                      ? "border-[#0D25A8] shadow-[0_18px_46px_-18px_rgba(13,37,168,0.28)] translate-x-0 opacity-100 scale-[1.01]"
                      : passed
                      ? "border-[#D6E3DC] shadow-sm translate-x-0 opacity-90"
                      : "border-[#E3EAE6] shadow-none translate-x-3 opacity-60"
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-lg font-extrabold text-[#0D25A8]">
                      {stop.year}
                    </span>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        active
                          ? "bg-[#16C762] text-white"
                          : "bg-[#F1F5FF] text-[#0D25A8]"
                      }`}
                    >
                      {stop.tag}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-bold text-slate-900">
                    {stop.title}
                  </h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                    {stop.detail}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
