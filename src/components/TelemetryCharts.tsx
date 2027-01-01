"use client";

import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { TelemetryPoint } from "@/lib/types";

interface TelemetryChartsProps {
  data: TelemetryPoint[];
  compact?: boolean;
}

export function TelemetryCharts({ data, compact = false }: TelemetryChartsProps) {
  const height = compact ? 155 : 210;

  return (
    <div className={`grid gap-3 ${compact ? "grid-cols-1" : "md:grid-cols-2"}`}>
      {/* Voltage (V) */}
      <div className="rounded-xl border border-[#232830] bg-[#0F1216] p-3.5">
        <div className="mb-2 flex items-center justify-between">
          <div>
            <div className="text-xs font-semibold text-[#F8FAFC]">DC Bus Voltage (V)</div>
            <div className="text-[11px] text-[#8B949E]">Target steady band: 54.0V ± 1.2V</div>
          </div>
          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-300">
            54V Gate
          </span>
        </div>
        <div style={{ width: "100%", height }}>
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
              <defs>
                <linearGradient id="vgVoltFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.35} />
                  <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid stroke="#1D222B" strokeDasharray="3 3" vertical={false} />
              <XAxis
                dataKey="time"
                tick={{ fill: "#8B949E", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                domain={[0, 60]}
                tick={{ fill: "#8B949E", fontSize: 10 }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#13161B",
                  border: "1px solid #232830",
                  borderRadius: "10px",
                  fontSize: "12px",
                  color: "#F8FAFC",
                }}
                labelStyle={{ color: "#8B949E", fontSize: "11px" }}
              />
              <ReferenceLine
                y={54}
                stroke="#10B981"
                strokeDasharray="4 4"
                strokeWidth={1.2}
              />
              <Area
                type="monotone"
                dataKey="voltage"
                name="Voltage (V)"
                stroke="#22D3EE"
                strokeWidth={2}
                fillOpacity={1}
                fill="url(#vgVoltFill)"
                isAnimationActive={false}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Current (A) & Temp */}
      {!compact && (
        <div className="rounded-xl border border-[#232830] bg-[#0F1216] p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="text-xs font-semibold text-[#F8FAFC]">Charge Current (A) &amp; Temp (°C)</div>
              <div className="text-[11px] text-[#8B949E]">Steady target: 18.0A · Thermal limit: 70°C</div>
            </div>
            <span className="rounded-md bg-teal-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-teal-300">
              18A Gate
            </span>
          </div>
          <div style={{ width: "100%", height }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={data} margin={{ top: 8, right: 8, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="vgCurrFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#14B8A6" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#14B8A6" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="vgTempFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#F59E0B" stopOpacity={0.22} />
                    <stop offset="95%" stopColor="#F59E0B" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid stroke="#1D222B" strokeDasharray="3 3" vertical={false} />
                <XAxis
                  dataKey="time"
                  tick={{ fill: "#8B949E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  domain={[0, 90]}
                  tick={{ fill: "#8B949E", fontSize: 10 }}
                  axisLine={false}
                  tickLine={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#13161B",
                    border: "1px solid #232830",
                    borderRadius: "10px",
                    fontSize: "12px",
                    color: "#F8FAFC",
                  }}
                  labelStyle={{ color: "#8B949E", fontSize: "11px" }}
                />
                <ReferenceLine
                  y={18}
                  stroke="#14B8A6"
                  strokeDasharray="4 4"
                  strokeWidth={1.1}
                />
                <Area
                  type="monotone"
                  dataKey="current"
                  name="Current (A)"
                  stroke="#14B8A6"
                  strokeWidth={2}
                  fillOpacity={1}
                  fill="url(#vgCurrFill)"
                  isAnimationActive={false}
                />
                <Area
                  type="monotone"
                  dataKey="tempC"
                  name="Temp (°C)"
                  stroke="#F59E0B"
                  strokeWidth={1.6}
                  fillOpacity={1}
                  fill="url(#vgTempFill)"
                  isAnimationActive={false}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
}
