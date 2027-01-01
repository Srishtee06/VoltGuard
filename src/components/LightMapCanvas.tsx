"use client";

import React, { useMemo, useState } from "react";
import { LocateFixed, Minus, Navigation, Plus, Wrench } from "lucide-react";
import { RegionCluster, Station } from "@/lib/types";

interface LightMapCanvasProps {
  stations: Station[];
  selectedStationId: string;
  activeRegion: RegionCluster;
  onSelectStation?: (id: string) => void;
  variant?: "hero" | "chat" | "thumb";
}

function getArcPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(72, len * 0.24);
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend - 18;
  return `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
}

export function LightMapCanvas({
  stations,
  selectedStationId,
  activeRegion,
  onSelectStation,
  variant = "hero",
}: LightMapCanvasProps) {
  const [zoom, setZoom] = useState(1);

  const regionStations = useMemo(
    () => stations.filter((s) => s.region === activeRegion),
    [stations, activeRegion]
  );

  const selected =
    stations.find((s) => s.id === selectedStationId) ?? regionStations[0] ?? stations[0];

  const targetStation = useMemo(() => {
    if (selected?.driverReroute?.targetStationId) {
      return stations.find((s) => s.id === selected.driverReroute?.targetStationId) ?? null;
    }
    return (
      regionStations.find((s) => s.id !== selected?.id && s.status === "HEALTHY") ??
      regionStations[0] ??
      null
    );
  }, [selected, stations, regionStations]);

  // Map original 0..1000 x 0..500 coordinates smoothly into wide 0..1500 x 0..480 safe corridor
  // so every node stays comfortably centered with generous edge-to-edge map surroundings.
  const mapPos = (x: number, y: number): [number, number] => [
    Math.round(x * 1.18 + 132),
    Math.round(y * 0.78 + 38),
  ];

  const reroutes = useMemo(() => {
    return regionStations
      .filter((s) => s.driverReroute?.active)
      .map((src) => {
        const dst = stations.find((t) => t.id === src.driverReroute?.targetStationId);
        if (!dst || dst.region !== activeRegion) return null;
        const [x1, y1] = mapPos(src.mapX, src.mapY);
        const [x2, y2] = mapPos(dst.mapX, dst.mapY);
        return {
          src,
          dst,
          info: src.driverReroute!,
          path: getArcPath(x1, y1, x2, y2),
        };
      })
      .filter(Boolean) as {
      src: Station;
      dst: Station;
      info: NonNullable<Station["driverReroute"]>;
      path: string;
    }[];
  }, [regionStations, stations, activeRegion]);

  // Edge-to-edge arterial roads spanning x: -250 .. 1750, y: -120 .. 600
  const primaryRoads =
    activeRegion === "MUMBAI_THANE"
      ? [
          "M -220 130 Q 260 110 620 205 T 1740 315",
          "M 110 580 Q 430 330 680 220 T 1180 -60",
          "M 660 -100 Q 750 180 990 315 T 1680 465",
          "M -200 285 Q 340 245 780 278 T 1750 190",
          "M 1120 -90 Q 1165 180 1245 360 T 1340 580",
          "M 1340 -80 Q 1390 120 1510 290 T 1660 560",
          "M 960 460 Q 1240 410 1480 350 T 1780 290",
        ]
      : [
          "M -220 250 Q 380 225 760 190 T 1740 155",
          "M 340 -90 Q 490 190 660 340 T 940 580",
          "M 80 490 Q 480 310 880 230 T 1740 85",
          "M 1040 -90 Q 1110 180 1260 360 T 1480 560",
          "M 1220 420 Q 1440 360 1740 280",
        ];

  const highwayRoads =
    activeRegion === "MUMBAI_THANE"
      ? [
          "M -220 130 Q 260 110 620 205 T 1740 315",
          "M 110 580 Q 430 330 680 220 T 1180 -60",
          "M 1120 -90 Q 1165 180 1245 360 T 1340 580",
        ]
      : [
          "M -220 250 Q 380 225 760 190 T 1740 155",
          "M 80 490 Q 480 310 880 230 T 1740 85",
        ];

  // Secondary neighborhood road lines across full width (including right side x: 1000..1700)
  const secondaryGridX = useMemo(() => {
    const arr: number[] = [];
    for (let x = -160; x <= 1720; x += 92) arr.push(x);
    return arr;
  }, []);

  const secondaryGridY = useMemo(() => {
    const arr: number[] = [];
    for (let y = -60; y <= 540; y += 68) arr.push(y);
    return arr;
  }, []);

  // Subtle urban building footprint blocks filling left, center & right seamlessly
  const cityBlocks = useMemo(
    () => [
      // Left side (Powai / Bhandup / Mulund)
      { x: 40, y: 155, w: 54, h: 30 },
      { x: 112, y: 195, w: 46, h: 38 },
      { x: 205, y: 245, w: 62, h: 28 },
      { x: 88, y: 318, w: 58, h: 34 },
      { x: 280, y: 148, w: 48, h: 26 },
      { x: 355, y: 385, w: 56, h: 32 },
      // Center (Thane)
      { x: 525, y: 142, w: 44, h: 28 },
      { x: 642, y: 132, w: 50, h: 26 },
      { x: 585, y: 315, w: 60, h: 28 },
      { x: 735, y: 230, w: 44, h: 24 },
      // Right side (Airoli / Rabale / Mahape / Koparkhairane / Vashi / Kalyan)
      { x: 1020, y: 92, w: 62, h: 30 },
      { x: 1145, y: 118, w: 56, h: 34 },
      { x: 1250, y: 82, w: 72, h: 32 },
      { x: 1365, y: 110, w: 64, h: 36 },
      { x: 1475, y: 86, w: 68, h: 28 },
      { x: 1190, y: 222, w: 60, h: 30 },
      { x: 1295, y: 248, w: 68, h: 34 },
      { x: 1410, y: 206, w: 58, h: 32 },
      { x: 1515, y: 242, w: 70, h: 36 },
      { x: 1095, y: 405, w: 66, h: 28 },
      { x: 1220, y: 382, w: 54, h: 34 },
      { x: 1335, y: 365, w: 68, h: 30 },
      { x: 1455, y: 392, w: 62, h: 32 },
      { x: 1560, y: 345, w: 74, h: 36 },
    ],
    []
  );

  const waterPath =
    activeRegion === "MUMBAI_THANE"
      ? "M 800 -100 C 750 110, 860 190, 830 300 C 805 390, 895 460, 865 590 L 928 590 C 950 455, 865 385, 890 292 C 920 180, 815 105, 855 -100 Z"
      : "M 770 -100 C 745 105, 830 195, 785 315 C 750 395, 835 460, 805 590 L 855 590 C 880 455, 795 390, 830 308 C 875 190, 790 100, 818 -100 Z";

  const activeRoutePath =
    selected && targetStation && selected.id !== targetStation.id
      ? (() => {
          const [x1, y1] = mapPos(selected.mapX, selected.mapY);
          const [x2, y2] = mapPos(targetStation.mapX, targetStation.mapY);
          return getArcPath(x1, y1, x2, y2);
        })()
      : null;

  const isThumb = variant === "thumb";
  const isChat = variant === "chat";

  const mapTransform = useMemo(() => {
    if (zoom <= 1.01 || !selected) return "translate(0%, 0%) scale(1)";
    const [sx, sy] = mapPos(selected.mapX, selected.mapY);
    const tx = ((750 - sx) / 1500) * 100 * (zoom - 1) * 0.45;
    const ty = ((240 - sy) / 480) * 100 * (zoom - 1) * 0.45;
    return `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) scale(${zoom.toFixed(2)})`;
  }, [zoom, selected]);

  const handleZoomOut = () => {
    setZoom((z) => (z > 1.05 ? 1 : Math.max(0.88, Math.round((z - 0.12) * 100) / 100)));
  };

  return (
    <div
      className={`relative h-full w-full overflow-hidden bg-[#F1F4F4] ${
        isThumb ? "rounded-t-2xl" : "rounded-2xl"
      }`}
    >
      <svg
        viewBox="0 0 1500 480"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full select-none transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]"
        style={{ transform: mapTransform }}
        role="img"
        aria-label="Battery Smart hub route map"
      >
        {/* Full-bleed base land tone so zero blank edges ever appear */}
        <rect x="-400" y="-200" width="2300" height="900" fill="#F2F5F4" />

        {/* Lush Soft Green Parks & Hills across Left, Center & Right */}
        <path
          d="M -60 40 C 80 15, 210 60, 195 160 C 175 235, 30 220, -60 175 Z"
          fill="#E1F1E6"
        />
        <path
          d="M 275 55 C 335 35, 455 55, 440 130 C 425 180, 320 175, 280 130 Z"
          fill="#E4F3E9"
        />
        <path
          d="M 480 285 C 535 265, 620 290, 605 358 C 580 398, 495 385, 470 335 Z"
          fill="#E6F3EA"
        />
        {/* Right-side Parsik Hill & Navi Mumbai green belts */}
        <path
          d="M 995 258 C 1075 225, 1185 265, 1175 348 C 1150 400, 1020 385, 985 320 Z"
          fill="#E1F1E6"
        />
        <path
          d="M 1275 140 C 1345 100, 1475 120, 1510 215 C 1525 275, 1395 295, 1315 245 Z"
          fill="#E4F3E9"
        />
        <path
          d="M 1420 355 C 1495 330, 1620 355, 1640 445 C 1600 490, 1465 480, 1425 425 Z"
          fill="#E1F1E6"
        />

        {/* Waterbodies: Powai Lake (left) + Main Thane Creek / Yamuna + East pond */}
        {activeRegion === "MUMBAI_THANE" && (
          <>
            <path
              d="M 95 225 C 135 205, 195 220, 200 262 C 185 292, 125 295, 92 270 Z"
              fill="#D5E8F7"
            />
            <path
              d="M 1205 162 C 1235 148, 1280 160, 1278 190 C 1265 212, 1222 212, 1202 192 Z"
              fill="#D5E8F7"
            />
          </>
        )}
        <path d={waterPath} fill="#D5E8F7" />

        {/* Subtle Urban Building Footprint Blocks (all sides) */}
        <g fill="#E7ECEA">
          {cityBlocks.map((b, i) => (
            <rect key={`blk-${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx="4" />
          ))}
        </g>

        {/* Continuous Secondary Grid Streets edge-to-edge */}
        <g stroke="#E4EAE8" strokeWidth="1.4" fill="none">
          {secondaryGridX.map((x) => (
            <line key={`sx-${x}`} x1={x} y1="-80" x2={x + 42} y2="560" />
          ))}
          {secondaryGridY.map((y) => (
            <line key={`sy-${y}`} x1="-180" y1={y} x2="1740" y2={y + 22} />
          ))}
        </g>

        {/* Primary Arterial Roads */}
        <g stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" fill="none">
          {primaryRoads.map((d, i) => (
            <path key={`rd-${i}`} d={d} />
          ))}
        </g>

        {/* Highway Center Casings */}
        <g stroke="#E8D8B9" strokeWidth="2.4" strokeLinecap="round" fill="none" opacity="0.68">
          {highwayRoads.map((d, i) => (
            <path key={`hw-${i}`} d={d} />
          ))}
        </g>

        {/* Balanced Regional Typography across Left, Center & Right */}
        {!isThumb && (
          <g className="pointer-events-none select-none font-sans">
            {activeRegion === "MUMBAI_THANE" ? (
              <>
                <text x="115" y="135" fill="#9AA4A4" fontSize="14" fontWeight="500">
                  Powai
                </text>
                <text x="200" y="340" fill="#9AA4A4" fontSize="13.5" fontWeight="500">
                  Bhandup
                </text>
                <text x="335" y="112" fill="#8C9696" fontSize="14" fontWeight="500">
                  Ghodbunder
                </text>
                <text x="530" y="274" fill="#9AA4A4" fontSize="22" fontWeight="600" letterSpacing="4">
                  THANE
                </text>
                <text x="330" y="346" fill="#8C9696" fontSize="13.5" fontWeight="500">
                  Mulund West
                </text>
                <text x="955" y="146" fill="#8C9696" fontSize="14" fontWeight="500">
                  Airoli
                </text>
                <text x="1032" y="396" fill="#8C9696" fontSize="14" fontWeight="500">
                  Ghansoli
                </text>
                <text x="1185" y="142" fill="#9AA4A4" fontSize="13.5" fontWeight="500">
                  Rabale MIDC
                </text>
                <text x="1285" y="280" fill="#9AA4A4" fontSize="18" fontWeight="600" letterSpacing="3">
                  NAVI MUMBAI
                </text>
                <text x="1235" y="350" fill="#9AA4A4" fontSize="13" fontWeight="500">
                  Koparkhairane
                </text>
                <text x="1425" y="178" fill="#9AA4A4" fontSize="13" fontWeight="500">
                  Mahape
                </text>
                <text x="1385" y="420" fill="#9AA4A4" fontSize="13" fontWeight="500">
                  Vashi
                </text>
              </>
            ) : (
              <>
                <text x="200" y="185" fill="#9AA4A4" fontSize="14" fontWeight="500">
                  Najafgarh
                </text>
                <text x="390" y="175" fill="#8C9696" fontSize="14" fontWeight="500">
                  Dwarka
                </text>
                <text x="640" y="260" fill="#9AA4A4" fontSize="22" fontWeight="600" letterSpacing="4">
                  DELHI NCR
                </text>
                <text x="955" y="150" fill="#8C9696" fontSize="14" fontWeight="500">
                  Noida Sec 62
                </text>
                <text x="1220" y="220" fill="#9AA4A4" fontSize="15" fontWeight="500">
                  Indirapuram
                </text>
                <text x="1290" y="340" fill="#9AA4A4" fontSize="14" fontWeight="500">
                  Ghaziabad
                </text>
              </>
            )}
          </g>
        )}

        {/* Active Route Line */}
        {activeRoutePath && (
          <g>
            <path
              d={activeRoutePath}
              fill="none"
              stroke="#FFFFFF"
              strokeWidth="8.5"
              strokeLinecap="round"
              opacity="0.92"
            />
            <path
              d={activeRoutePath}
              fill="none"
              stroke={
                selected.status === "SAFETY_LOCK"
                  ? "#EF4444"
                  : selected.status === "FAULTED" || selected.status === "TECH_EN_ROUTE"
                  ? "#F59E0B"
                  : "#22C55E"
              }
              strokeWidth="4.5"
              strokeLinecap="round"
            />
            {selected.driverReroute?.active && (
              <circle r="5" fill="#22C55E" stroke="#FFFFFF" strokeWidth="2">
                <animateMotion dur="3.2s" repeatCount="indefinite" path={activeRoutePath} />
              </circle>
            )}
          </g>
        )}

        {/* Secondary Active Driver Shield Reroutes */}
        {!isThumb &&
          reroutes.map((r) => {
            if (r.src.id === selected?.id) return null;
            return (
              <g key={`sec-${r.src.id}`}>
                <path
                  d={r.path}
                  fill="none"
                  stroke="#EF4444"
                  strokeWidth="3"
                  strokeDasharray="7 5"
                  opacity="0.68"
                />
              </g>
            );
          })}

        {/* Technician Vectors & Markers */}
        {!isThumb &&
          regionStations
            .filter((s) => s.dispatch && s.dispatch.status !== "COMPLETED")
            .map((s) => {
              const d = s.dispatch!;
              const [sx, sy] = mapPos(s.mapX, s.mapY);
              const [dx, dy] = mapPos(d.mapX, d.mapY);
              const path = `M ${dx} ${dy} L ${sx} ${sy}`;
              return (
                <g key={`t-${s.id}`}>
                  <path d={path} stroke="#F59E0B" strokeWidth="2.4" strokeDasharray="5 5" />
                  {d.etaMin > 0 ? (
                    <g>
                      <animateMotion
                        dur="8s"
                        repeatCount="indefinite"
                        keyPoints="0;0.85;0"
                        keyTimes="0;0.85;1"
                        calcMode="linear"
                        path={path}
                      />
                      <circle r="11" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
                      <foreignObject x="-5.5" y="-5.5" width="11" height="11">
                        <Wrench className="h-[11px] w-[11px] text-amber-600" />
                      </foreignObject>
                    </g>
                  ) : (
                    <g transform={`translate(${sx + 28}, ${sy - 10})`}>
                      <circle r="10.5" fill="#FFFFFF" stroke="#F59E0B" strokeWidth="2" />
                      <foreignObject x="-5.25" y="-5.25" width="10.5" height="10.5">
                        <Wrench className="h-[10.5px] w-[10.5px] text-amber-600" />
                      </foreignObject>
                    </g>
                  )}
                </g>
              );
            })}

        {/* Numbered Glowing Station Nodes + Amber Warning Triangles */}
        {regionStations.map((st, idx) => {
          const isSelected = st.id === selectedStationId;
          const isFault = st.status === "FAULTED" || st.status === "SAFETY_LOCK";
          const [cx, cy] = mapPos(st.mapX, st.mapY);
          const nodeFill = st.status === "SAFETY_LOCK" ? "#EF4444" : "#22C55E";

          return (
            <g
              key={st.id}
              transform={`translate(${cx}, ${cy})`}
              className="cursor-pointer"
              onClick={() => onSelectStation?.(st.id)}
            >
              <circle
                r={isSelected ? 27 : 18}
                fill={st.status === "SAFETY_LOCK" ? "#EF4444" : "#22C55E"}
                opacity={isSelected ? 0.22 : 0.14}
              />

              {isFault && !isThumb && (
                <circle
                  r="18"
                  fill="none"
                  stroke={st.status === "SAFETY_LOCK" ? "#EF4444" : "#F59E0B"}
                  strokeWidth="2"
                  className={
                    st.status === "SAFETY_LOCK"
                      ? "animate-pulse-ring-fast"
                      : "animate-pulse-ring"
                  }
                />
              )}

              <circle
                r={isThumb ? 10 : isSelected ? 15 : 12.5}
                fill={nodeFill}
                stroke="#FFFFFF"
                strokeWidth="2.5"
              />
              {!isThumb && (
                <text
                  x="0"
                  y="4"
                  textAnchor="middle"
                  fill="#FFFFFF"
                  fontSize="11"
                  fontWeight="700"
                  className="pointer-events-none"
                >
                  {idx + 1}
                </text>
              )}

              {!isThumb && (
                <text
                  x="0"
                  y="27"
                  textAnchor="middle"
                  fill={isSelected ? "#0F172A" : "#64748B"}
                  fontSize="10"
                  fontWeight="700"
                  className="font-mono pointer-events-none"
                >
                  {st.id.slice(-3)}
                </text>
              )}

              {isFault && !isThumb && (
                <g transform="translate(21, -15)">
                  <polygon
                    points="0,-9 9,7 -9,7"
                    fill="#FACC15"
                    stroke="#111827"
                    strokeWidth="1.4"
                  />
                  <text
                    x="0"
                    y="4.5"
                    textAnchor="middle"
                    fill="#111827"
                    fontSize="8.5"
                    fontWeight="800"
                  >
                    !
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </svg>

      {/* Top-Left Floating ETA Card */}
      {!isThumb && selected && (
        <div className="pointer-events-none absolute left-4 top-4 rounded-2xl border border-[#E6ECE9] bg-white/95 px-4 py-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.06)] backdrop-blur-sm">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">
            {selected.driverReroute?.active ? "Driver Shield Reroute:" : "ETA to Recovery:"}
          </div>
          <div className="mt-0.5 flex items-baseline gap-1.5 font-mono text-[15px] font-bold tabular-nums">
            <span className="text-emerald-600">
              {selected.driverReroute?.active
                ? `${selected.driverReroute.distanceKm} km`
                : selected.dispatch
                ? `${selected.dispatch.distanceKm} km`
                : "1.8 km"}
            </span>
            <span className="text-slate-300">/</span>
            <span className="text-slate-900">
              {selected.driverReroute?.active
                ? `+${selected.driverReroute.avgExtraEtaMin} min`
                : selected.slaEtaMin > 0
                ? `${selected.slaEtaMin} min`
                : "Online"}
            </span>
          </div>
        </div>
      )}

      {/* Bottom-Left Compact Route Summary Pill */}
      {variant === "hero" && selected && targetStation && (
        <div className="pointer-events-none absolute bottom-4 left-4 min-w-[250px] rounded-2xl border border-[#E6ECE9] bg-white/95 px-4 py-2.5 shadow-[0_8px_24px_rgba(15,23,42,0.07)] backdrop-blur-sm">
          <div className="flex items-center justify-between text-[10.5px] font-semibold text-slate-500">
            <span className="font-mono text-slate-800">{selected.id.slice(-3)}</span>
            <div className="mx-3 flex flex-1 items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-slate-400" />
              <span className="h-px flex-1 border-t border-dashed border-slate-300" />
              <Navigation className="h-3.5 w-3.5 text-emerald-500" />
              <span className="h-px flex-1 border-t border-dashed border-slate-300" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </div>
            <span className="font-mono text-emerald-600">{targetStation.id.slice(-3)}</span>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-4">
            <div>
              <div className="text-xs font-bold text-slate-900">{selected.shortName}</div>
              <div className="text-[10px] text-slate-400">{selected.city}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-slate-900">{targetStation.shortName}</div>
              <div className="text-[10px] font-medium text-emerald-600">
                {selected.driverReroute
                  ? `${selected.driverReroute.driversRerouted} drivers rerouted`
                  : "Backup ready"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Zoom & Fit-All Controls */}
      {!isThumb && (
        <div
          className={`absolute right-4 ${
            isChat ? "bottom-3" : "bottom-4"
          } flex flex-col overflow-hidden rounded-xl border border-[#E6ECE9] bg-white/95 shadow-sm`}
        >
          <button
            onClick={() => setZoom((z) => Math.min(1.5, Math.round((z + 0.2) * 100) / 100))}
            className="p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            aria-label="Zoom in"
            title="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setZoom(1)}
            className="border-t border-[#E6ECE9] p-2 text-emerald-600 hover:bg-emerald-50"
            aria-label="Fit whole map"
            title="Fit whole map"
          >
            <LocateFixed className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={handleZoomOut}
            className="border-t border-[#E6ECE9] p-2 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
            aria-label="Zoom out to show whole map"
            title="Show whole map"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
}
