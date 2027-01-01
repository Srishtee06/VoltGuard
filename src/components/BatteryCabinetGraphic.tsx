"use client";

import React from "react";

interface BatteryCabinetGraphicProps {
  fillPercent: number;
  locked?: boolean;
  voltage: number;
  current: number;
}

/**
 * Custom crisp SVG Battery Smart swap cabinet visualization filled with
 * emerald green (#22C55E) proportional to live bay readiness / charge percentage —
 * inspired directly by the iconic 71% green truck graphic in the inspo.
 */
export function BatteryCabinetGraphic({
  fillPercent,
  locked = false,
  voltage,
  current,
}: BatteryCabinetGraphicProps) {
  const clamped = Math.max(0, Math.min(100, Math.round(fillPercent)));
  const fillColor = locked ? "#EF4444" : clamped >= 70 ? "#22C55E" : "#F59E0B";
  const barWidth = 216 * (clamped / 100);

  return (
    <div className="w-full">
      <div className="mb-2 flex items-center justify-between text-xs">
        <span className="text-slate-400">Bus Voltage</span>
        <span className="font-mono font-semibold tabular-nums text-slate-900">
          {voltage.toFixed(1)} V
        </span>
      </div>
      <div className="mb-3 flex items-center justify-between text-xs">
        <span className="text-slate-400">Charge Current</span>
        <span className="font-mono font-semibold tabular-nums text-slate-900">
          {current.toFixed(1)} A
        </span>
      </div>

      {/* Swap Cabinet Vector */}
      <svg viewBox="0 0 300 92" className="h-[88px] w-full" role="img" aria-label={`Cabinet capacity ${clamped}%`}>
        {/* Side Control Unit / Terminal */}
        <rect
          x="10"
          y="22"
          width="50"
          height="58"
          rx="8"
          fill="#FFFFFF"
          stroke="#CBD5E1"
          strokeWidth="2"
        />
        <rect x="18" y="30" width="34" height="22" rx="4" fill="#F1F5F9" stroke="#E2E8F0" />
        <circle cx="26" cy="64" r="3" fill={locked ? "#EF4444" : "#22C55E"} />
        <circle cx="36" cy="64" r="3" fill="#CBD5E1" />
        <circle cx="46" cy="64" r="3" fill="#CBD5E1" />
        {/* Tiny lightning bolt icon on screen */}
        <path d="M36.5 34L32 41.5H35.5L34.2 48L38.8 40.5H35.3L36.5 34Z" fill="#22C55E" />

        {/* Main Horizontal Battery Bay Container */}
        <rect
          x="66"
          y="14"
          width="224"
          height="66"
          rx="9"
          fill="#F1F5F9"
          stroke="#CBD5E1"
          strokeWidth="2"
        />

        {/* Animated Emerald Fill */}
        <clipPath id="cabinetFillClip">
          <rect x="70" y="18" width="216" height="58" rx="6" />
        </clipPath>
        <g clipPath="url(#cabinetFillClip)">
          <rect
            x="70"
            y="18"
            width={Math.max(clamped > 0 ? 12 : 0, barWidth)}
            height="58"
            fill={fillColor}
            className="transition-all duration-700 ease-out"
          />
          {/* Crisp vertical slot dividers inside cabinet */}
          {[106, 142, 178, 214, 250].map((lx) => (
            <line
              key={lx}
              x1={lx}
              y1="18"
              x2={lx}
              y2="76"
              stroke="rgba(255,255,255,0.45)"
              strokeWidth="1.5"
            />
          ))}
        </g>

        {/* Center Percentage Label */}
        <text
          x="178"
          y="53"
          textAnchor="middle"
          fill={clamped >= 45 ? "#FFFFFF" : "#334155"}
          fontSize="18"
          fontWeight="700"
          className="font-mono tabular-nums"
        >
          {locked ? "LOCKED" : `${clamped}%`}
        </text>

        {/* Ground Feet / Wheels aesthetic */}
        <rect x="18" y="80" width="16" height="5" rx="2.5" fill="#475569" />
        <rect x="252" y="80" width="16" height="5" rx="2.5" fill="#475569" />
      </svg>
    </div>
  );
}
