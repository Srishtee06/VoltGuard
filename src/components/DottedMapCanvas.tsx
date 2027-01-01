"use client";

import React, { useMemo, useState } from "react";
import {
  LocateFixed,
  Minus,
  Navigation,
  PanelLeftOpen,
  Plus,
  Radio,
  Wrench,
} from "lucide-react";
import { RegionCluster, Station, TimelineEvent } from "@/lib/types";

interface DottedMapCanvasProps {
  stations: Station[];
  selectedStationId: string;
  activeRegion: RegionCluster;
  timeline: TimelineEvent[];
  focusActive: boolean;
  listCollapsed: boolean;
  onExpandList: () => void;
  onSelectStation: (id: string, enableFocus?: boolean) => void;
  onClearFocus: () => void;
  onChangeRegion: (region: RegionCluster) => void;
}

const VIEW_W = 1000;
const VIEW_H = 560;

/**
 * Procedural deterministic dotted matrix resembling Mumbai/Thane creek corridor
 * or Delhi-NCR urban cluster with zero external tile or API dependencies.
 */
function buildRegionDots(region: RegionCluster): { x: number; y: number; tone: number }[] {
  const dots: { x: number; y: number; tone: number }[] = [];
  const step = 20;
  for (let y = 26; y <= 534; y += step) {
    for (let x = 26; x <= 974; x += step) {
      let inLand = false;
      let tone = 0;

      if (region === "MUMBAI_THANE") {
        const westEdge = 130 + Math.sin(y * 0.011) * 42 + (y > 320 ? (y - 320) * 0.25 : 0);
        const creekCenter = 560 + Math.sin(y * 0.013) * 46 + (y - 260) * 0.22;
        const creekWidth = y > 220 ? 34 + (y - 220) * 0.09 : 18;
        const eastEdge = 918 - Math.cos(y * 0.009) * 32;
        const inCreek = Math.abs(x - creekCenter) < creekWidth && y > 165;
        inLand = x > westEdge && x < eastEdge && !inCreek;
        if (Math.hypot(x - 390, y - 270) < 165 || Math.hypot(x - 730, y - 390) < 125) {
          tone = 1;
        }
      } else {
        const dist = Math.hypot((x - 500) * 0.84, (y - 280) * 1.15);
        const riverCenter = 525 + Math.sin(y * 0.015) * 38;
        const inRiver = Math.abs(x - riverCenter) < 18;
        inLand = dist < 325 && !inRiver;
        if (Math.hypot(x - 300, y - 310) < 115 || Math.hypot(x - 690, y - 255) < 115) {
          tone = 1;
        }
      }

      if (inLand) {
        dots.push({ x, y, tone });
      }
    }
  }
  return dots;
}

function getArcPath(x1: number, y1: number, x2: number, y2: number): string {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2;
  const dx = x2 - x1;
  const dy = y2 - y1;
  const len = Math.hypot(dx, dy) || 1;
  const bend = Math.min(86, len * 0.34);
  const cx = mx + (-dy / len) * bend;
  const cy = my + (dx / len) * bend - 18;
  return `M ${x1} ${y1} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${x2} ${y2}`;
}

function shortId(id: string): string {
  const parts = id.split("-");
  return parts[parts.length - 1] ?? id;
}

function getTooltipPlacement(x: number, y: number): { dx: number; dy: number } {
  const boxW = 206;
  const boxH = 56;
  let dx = 18;
  let dy = -boxH - 12;

  if (x > 640) dx = -boxW - 18;
  else if (x > 460 && y < 220) dx = -boxW / 2;

  if (y < 140) dy = 18;
  return { dx, dy };
}

function nodeColor(status: Station["status"]): string {
  switch (status) {
    case "SAFETY_LOCK":
      return "#EF4444";
    case "FAULTED":
      return "#F59E0B";
    case "TECH_EN_ROUTE":
      return "#F59E0B";
    case "VERIFYING":
      return "#38BDF8";
    case "RESOLVED":
      return "#10B981";
    case "HEALTHY":
    default:
      return "#22D3EE";
  }
}

export function DottedMapCanvas({
  stations,
  selectedStationId,
  activeRegion,
  timeline,
  focusActive,
  listCollapsed,
  onExpandList,
  onSelectStation,
  onClearFocus,
  onChangeRegion,
}: DottedMapCanvasProps) {
  const [manualZoom, setManualZoom] = useState(1);
  const [showRoutes, setShowRoutes] = useState(true);
  const [showTechs, setShowTechs] = useState(true);
  const [hoveredStationId, setHoveredStationId] = useState<string | null>(null);
  const [hoveredTechId, setHoveredTechId] = useState<string | null>(null);

  const dots = useMemo(() => buildRegionDots(activeRegion), [activeRegion]);
  const regionStations = useMemo(
    () => stations.filter((s) => s.region === activeRegion),
    [stations, activeRegion]
  );

  const selectedStation = regionStations.find((s) => s.id === selectedStationId) ?? null;

  const reroutes = useMemo(() => {
    return regionStations
      .filter((s) => s.driverReroute?.active)
      .map((src) => {
        const dst = stations.find((t) => t.id === src.driverReroute?.targetStationId);
        if (!dst || dst.region !== activeRegion) return null;
        return {
          src,
          dst,
          info: src.driverReroute!,
          path: getArcPath(src.mapX, src.mapY, dst.mapX, dst.mapY),
          pathId: `reroute-path-${src.id}`,
        };
      })
      .filter(Boolean) as {
      src: Station;
      dst: Station;
      info: NonNullable<Station["driverReroute"]>;
      path: string;
      pathId: string;
    }[];
  }, [regionStations, stations, activeRegion]);

  const activeTechs = useMemo(
    () =>
      regionStations
        .filter((s) => s.dispatch && s.dispatch.status !== "COMPLETED")
        .map((s) => {
          const d = s.dispatch!;
          const path = `M ${d.mapX} ${d.mapY} L ${s.mapX} ${s.mapY}`;
          return {
            station: s,
            dispatch: d,
            path,
            pathId: `tech-route-${s.id}`,
          };
        }),
    [regionStations]
  );

  // Determine which stations stay full opacity in Focus Mode
  const highlightedIds = useMemo(() => {
    if (!focusActive || !selectedStation) return null;
    const set = new Set<string>([selectedStation.id]);
    if (selectedStation.driverReroute?.active) {
      set.add(selectedStation.driverReroute.targetStationId);
    }
    return set;
  }, [focusActive, selectedStation]);

  // Smooth zoom + center transform for Focus Mode
  const mapTransform = useMemo(() => {
    if (focusActive && selectedStation) {
      const z = Math.max(1.22, Math.min(1.55, manualZoom * 1.24));
      const tx = ((VIEW_W / 2 - selectedStation.mapX) / VIEW_W) * 100 * 0.48;
      const ty = ((VIEW_H / 2 - selectedStation.mapY) / VIEW_H) * 100 * 0.48;
      return `translate(${tx.toFixed(2)}%, ${ty.toFixed(2)}%) scale(${z.toFixed(2)})`;
    }
    return `scale(${manualZoom.toFixed(2)})`;
  }, [focusActive, selectedStation, manualZoom]);

  const latestEvent = timeline[timeline.length - 1];

  // Show tooltip only on hover OR for currently selected station
  const tooltipStation = useMemo(() => {
    const id = hoveredStationId ?? (focusActive ? selectedStationId : selectedStationId);
    return regionStations.find((s) => s.id === id) ?? null;
  }, [hoveredStationId, focusActive, selectedStationId, regionStations]);

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-[#0B0D10]">
      {/* Subtle radial depth vignette */}
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(34,211,238,0.035)_0%,rgba(11,13,16,0)_62%)]"
        aria-hidden="true"
      />

      {/* Top-Left Controls: Expand List (if collapsed) + Region Toggle + Reset Focus */}
      <div className="pointer-events-auto absolute left-5 top-5 z-20 flex flex-wrap items-center gap-2">
        {listCollapsed && (
          <button
            onClick={onExpandList}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#232830] bg-[#13161B]/90 px-3 py-1.5 text-[11px] font-medium text-[#F8FAFC] backdrop-blur-md transition hover:border-cyan-500/40"
          >
            <PanelLeftOpen className="h-3.5 w-3.5 text-cyan-400" />
            Stations
          </button>
        )}

        <div className="flex items-center gap-1 rounded-full border border-[#232830] bg-[#13161B]/90 p-1 backdrop-blur-md">
          <button
            onClick={() => onChangeRegion("MUMBAI_THANE")}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              activeRegion === "MUMBAI_THANE"
                ? "bg-[#1D2430] text-cyan-300"
                : "text-[#8B949E] hover:text-white"
            }`}
          >
            Mumbai / Thane
          </button>
          <button
            onClick={() => onChangeRegion("DELHI_NCR")}
            className={`rounded-full px-3 py-1 text-[11px] font-medium transition ${
              activeRegion === "DELHI_NCR"
                ? "bg-[#1D2430] text-cyan-300"
                : "text-[#8B949E] hover:text-white"
            }`}
          >
            Delhi NCR
          </button>
        </div>

        {focusActive && (
          <button
            onClick={() => {
              onClearFocus();
              setManualZoom(1);
            }}
            className="inline-flex items-center gap-1.5 rounded-full border border-cyan-500/35 bg-cyan-500/10 px-3 py-1.5 text-[11px] font-medium text-cyan-200 backdrop-blur-md transition hover:bg-cyan-500/20"
          >
            <LocateFixed className="h-3 w-3" />
            Focus: {shortId(selectedStationId)} · Show All
          </button>
        )}
      </div>

      {/* Top-Right Compact Layer & Zoom Controls */}
      <div className="pointer-events-auto absolute right-5 top-5 z-20 flex items-center gap-2">
        <div className="flex items-center gap-1 rounded-full border border-[#232830] bg-[#13161B]/90 p-1 backdrop-blur-md">
          <button
            onClick={() => setShowRoutes((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              showRoutes ? "bg-[#1D2430] text-cyan-300" : "text-[#8B949E] hover:text-white"
            }`}
          >
            <Navigation className="h-3 w-3" />
            Routes
          </button>
          <button
            onClick={() => setShowTechs((v) => !v)}
            className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
              showTechs ? "bg-[#1D2430] text-amber-300" : "text-[#8B949E] hover:text-white"
            }`}
          >
            <Wrench className="h-3 w-3" />
            Techs
          </button>
        </div>

        <div className="flex items-center overflow-hidden rounded-full border border-[#232830] bg-[#13161B]/90 backdrop-blur-md">
          <button
            onClick={() => setManualZoom((z) => Math.max(0.85, Math.round((z - 0.15) * 100) / 100))}
            className="px-2.5 py-1.5 text-[#8B949E] hover:text-white"
            aria-label="Zoom out"
          >
            <Minus className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => {
              setManualZoom(1);
              onClearFocus();
            }}
            className="border-x border-[#232830] px-2.5 py-1.5 text-[#8B949E] hover:text-white"
            aria-label="Reset map view"
          >
            <LocateFixed className="h-3.5 w-3.5" />
          </button>
          <button
            onClick={() => setManualZoom((z) => Math.min(1.5, Math.round((z + 0.15) * 100) / 100))}
            className="px-2.5 py-1.5 text-[#8B949E] hover:text-white"
            aria-label="Zoom in"
          >
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Main SVG Dotted Matrix Canvas */}
      <div
        className="relative flex flex-1 items-center justify-center overflow-hidden"
        onClick={() => {
          if (focusActive) onClearFocus();
        }}
      >
        <svg
          viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
          className="h-full w-full select-none transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ transform: mapTransform }}
          role="img"
          aria-label="Battery Smart dotted matrix swap station map"
        >
          <defs>
            <radialGradient id="vgGlowCyan" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#22D3EE" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#22D3EE" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="vgGlowAmber" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#F59E0B" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#F59E0B" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="vgGlowRed" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#EF4444" stopOpacity="0.55" />
              <stop offset="100%" stopColor="#EF4444" stopOpacity="0" />
            </radialGradient>
            <radialGradient id="vgGlowEmerald" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="#10B981" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#10B981" stopOpacity="0" />
            </radialGradient>
          </defs>

          {/* Subtle Dot Matrix Landmass */}
          <g>
            {dots.map((d, i) => (
              <circle
                key={i}
                cx={d.x}
                cy={d.y}
                r={d.tone === 1 ? 1.8 : 1.35}
                fill={d.tone === 1 ? "#2B3442" : "#1C222B"}
              />
            ))}
          </g>

          {/* Whisper-quiet regional labels */}
          {activeRegion === "MUMBAI_THANE" ? (
            <g className="fill-[#2E3745] text-[10px] font-mono tracking-[0.22em] uppercase pointer-events-none">
              <text x="175" y="96">Ghodbunder</text>
              <text x="515" y="478">Thane Creek</text>
              <text x="712" y="218">Navi Mumbai</text>
            </g>
          ) : (
            <g className="fill-[#2E3745] text-[10px] font-mono tracking-[0.22em] uppercase pointer-events-none">
              <text x="235" y="198">West Delhi</text>
              <text x="488" y="130">Yamuna</text>
              <text x="665" y="178">Noida NCR</text>
            </g>
          )}

          {/* Animated Driver Shield Rerouting Arcs with Traveling Glowing Orbs */}
          {showRoutes &&
            reroutes.map((r) => {
              const isSelectedArc =
                !focusActive ||
                r.src.id === selectedStationId ||
                r.dst.id === selectedStationId;
              const isCritical = r.src.status === "SAFETY_LOCK";
              const stroke = isCritical ? "#F59E0B" : "#22D3EE";

              return (
                <g
                  key={r.pathId}
                  style={{ opacity: isSelectedArc ? 1 : 0.18, transition: "opacity 350ms ease" }}
                >
                  <path
                    id={r.pathId}
                    d={r.path}
                    fill="none"
                    stroke={stroke}
                    strokeWidth="6"
                    opacity="0.08"
                    strokeLinecap="round"
                  />
                  <path
                    d={r.path}
                    fill="none"
                    stroke={stroke}
                    strokeWidth="1.8"
                    strokeDasharray="5 7"
                    strokeLinecap="round"
                    className="animate-dash-flow"
                  />
                  {/* Moving glowing orb #1 */}
                  <circle r="3.4" fill={stroke}>
                    <animateMotion dur="2.9s" repeatCount="indefinite" path={r.path} />
                  </circle>
                  {/* Moving glowing orb #2 (staggered) */}
                  <circle r="2.2" fill="#FFFFFF" opacity="0.9">
                    <animateMotion
                      dur="2.9s"
                      begin="1.45s"
                      repeatCount="indefinite"
                      path={r.path}
                    />
                  </circle>
                </g>
              );
            })}

          {/* Animated Technician Route Vectors & Gliding Marker */}
          {showTechs &&
            activeTechs.map(({ station, dispatch, path, pathId }) => {
              const isHighlighted = !focusActive || station.id === selectedStationId;
              const moving = dispatch.etaMin > 0;
              return (
                <g
                  key={pathId}
                  style={{ opacity: isHighlighted ? 1 : 0.18, transition: "opacity 350ms ease" }}
                  onMouseEnter={() => setHoveredTechId(station.id)}
                  onMouseLeave={() => setHoveredTechId(null)}
                  onClick={(e) => {
                    e.stopPropagation();
                    onSelectStation(station.id, true);
                  }}
                  className="cursor-pointer"
                >
                  <path
                    d={path}
                    fill="none"
                    stroke="#F59E0B"
                    strokeWidth="1.2"
                    strokeDasharray="3 5"
                    opacity="0.5"
                  />

                  {moving ? (
                    <g>
                      <animateMotion
                        dur="7.5s"
                        repeatCount="indefinite"
                        keyPoints="0;0.88;0"
                        keyTimes="0;0.85;1"
                        calcMode="linear"
                        path={path}
                      />
                      <circle r="11" fill="#13161B" stroke="#F59E0B" strokeWidth="1.4" />
                      <foreignObject x="-5.5" y="-5.5" width="11" height="11">
                        <Wrench className="h-[11px] w-[11px] text-amber-300" />
                      </foreignObject>
                    </g>
                  ) : (
                    <g transform={`translate(${station.mapX + 22}, ${station.mapY - 12})`}>
                      <circle r="10" fill="#13161B" stroke="#F59E0B" strokeWidth="1.3" />
                      <foreignObject x="-5" y="-5" width="10" height="10">
                        <Wrench className="h-[10px] w-[10px] text-amber-300" />
                      </foreignObject>
                    </g>
                  )}

                  {/* Technician hover ETA pill only on hover */}
                  {hoveredTechId === station.id && (
                    <g
                      transform={`translate(${(dispatch.mapX + station.mapX) / 2}, ${
                        (dispatch.mapY + station.mapY) / 2 - 22
                      })`}
                      className="pointer-events-none"
                    >
                      <rect
                        x="-68"
                        y="-12"
                        width="136"
                        height="22"
                        rx="11"
                        fill="#13161B"
                        stroke="#F59E0B"
                        strokeOpacity="0.65"
                      />
                      <text
                        x="0"
                        y="2.5"
                        textAnchor="middle"
                        className="fill-amber-200 font-mono text-[9.5px] font-semibold"
                      >
                        {dispatch.techName.split(" ")[0]} ·{" "}
                        {dispatch.etaMin > 0 ? `ETA ${dispatch.etaMin}m` : "On-Site"}
                      </text>
                    </g>
                  )}
                </g>
              );
            })}

          {/* Station Nodes — Minimal clean glowing dot + short ID only by default */}
          {regionStations.map((st) => {
            const isSelected = st.id === selectedStationId;
            const isDimmed = highlightedIds !== null && !highlightedIds.has(st.id);
            const isHazard = st.status === "FAULTED" || st.status === "SAFETY_LOCK";
            const color = nodeColor(st.status);
            const glowId =
              st.status === "SAFETY_LOCK"
                ? "url(#vgGlowRed)"
                : st.status === "FAULTED" || st.status === "TECH_EN_ROUTE"
                ? "url(#vgGlowAmber)"
                : st.status === "RESOLVED"
                ? "url(#vgGlowEmerald)"
                : "url(#vgGlowCyan)";

            return (
              <g
                key={st.id}
                transform={`translate(${st.mapX}, ${st.mapY})`}
                className="cursor-pointer"
                style={{
                  opacity: isDimmed ? 0.35 : 1,
                  transition: "opacity 350ms ease",
                }}
                onMouseEnter={() => setHoveredStationId(st.id)}
                onMouseLeave={() => setHoveredStationId(null)}
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectStation(st.id, true);
                }}
              >
                {/* Hit area */}
                <circle r="24" fill="transparent" />

                {/* Soft ambient glow */}
                <circle r={isSelected ? 34 : 20} fill={glowId} />

                {/* Pulse ring on active FAULTED & SAFETY_LOCK hubs */}
                {isHazard && (
                  <circle
                    r="16"
                    fill="none"
                    stroke={color}
                    strokeWidth={st.status === "SAFETY_LOCK" ? 1.8 : 1.3}
                    className={
                      st.status === "SAFETY_LOCK"
                        ? "animate-pulse-ring-fast"
                        : "animate-pulse-ring"
                    }
                  />
                )}

                {/* Crisp thin ring when selected */}
                {isSelected && (
                  <circle
                    r="13"
                    fill="none"
                    stroke="#F8FAFC"
                    strokeWidth="1.2"
                    opacity="0.7"
                  />
                )}

                {/* Clean glowing dot */}
                <circle
                  r={isSelected ? 7.2 : st.status === "SAFETY_LOCK" ? 6.8 : 5.5}
                  fill={color}
                  stroke="#0B0D10"
                  strokeWidth="2"
                />

                {/* Tiny short numeric ID label only (e.g. 042, 019, 108) */}
                <text
                  x="0"
                  y="19"
                  textAnchor="middle"
                  fill={isSelected ? "#F8FAFC" : "#8B949E"}
                  className="font-mono text-[10.5px] font-semibold pointer-events-none"
                >
                  {shortId(st.id)}
                </text>
              </g>
            );
          })}

          {/* Single Floating Smart-Offset Tooltip (ONLY on hover or selected station) */}
          {tooltipStation && (() => {
            const { dx, dy } = getTooltipPlacement(tooltipStation.mapX, tooltipStation.mapY);
            const color = nodeColor(tooltipStation.status);
            const line2 = tooltipStation.driverReroute?.active
              ? `Rerouting ${tooltipStation.driverReroute.driversRerouted} drivers → #${shortId(
                  tooltipStation.driverReroute.targetStationId
                )}`
              : tooltipStation.diagnosis
              ? `${tooltipStation.diagnosis.predictions[0].label} (${tooltipStation.diagnosis.confidence}%)`
              : `${tooltipStation.slotsActive}/${tooltipStation.slotsTotal} bays healthy`;

            return (
              <g
                transform={`translate(${tooltipStation.mapX + dx}, ${tooltipStation.mapY + dy})`}
                className="pointer-events-none"
              >
                <rect
                  width="206"
                  height="52"
                  rx="12"
                  fill="#13161B"
                  fillOpacity="0.96"
                  stroke="#2B3340"
                  strokeWidth="1"
                />
                <circle cx="14" cy="18" r="3.5" fill={color} />
                <text
                  x="24"
                  y="21"
                  fill="#F8FAFC"
                  className="font-mono text-[10.5px] font-semibold"
                >
                  {tooltipStation.id}
                </text>
                <text
                  x="194"
                  y="21"
                  textAnchor="end"
                  fill="#8B949E"
                  className="font-mono text-[9.5px]"
                >
                  {tooltipStation.slaLabel}
                </text>
                <text x="14" y="38" fill="#C9D1D9" className="text-[10.5px]">
                  {line2.length > 30 ? `${line2.slice(0, 29)}…` : line2}
                </text>
              </g>
            );
          })()}
        </svg>
      </div>

      {/* Slim Floating Bottom-Center NOW Event Pill */}
      {latestEvent && (
        <button
          onClick={() => onSelectStation(latestEvent.stationId, true)}
          className="pointer-events-auto absolute bottom-4 left-1/2 z-20 flex max-w-[90%] -translate-x-1/2 items-center gap-2.5 rounded-full border border-[#232830] bg-[#13161B]/88 px-3.5 py-1.5 text-[11px] text-[#C9D1D9] shadow-xl backdrop-blur-md transition hover:border-cyan-500/40"
        >
          <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-cyan-500/15 px-2 py-0.5 font-mono text-[9.5px] font-semibold text-cyan-300">
            <Radio className="h-2.5 w-2.5 animate-pulse" />
            NOW
          </span>
          <span className="font-mono text-[10px] text-[#6E7781]">{latestEvent.time}</span>
          <span className="font-mono font-semibold text-white">{latestEvent.stationId}</span>
          <span className="hidden truncate text-[#8B949E] sm:inline">
            {latestEvent.label}
          </span>
        </button>
      )}
    </div>
  );
}
