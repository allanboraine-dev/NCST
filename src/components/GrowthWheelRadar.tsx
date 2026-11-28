"use client";

import React from "react";
import { GROWTH_WHEEL_DIMENSIONS, type GrowthWheelScores } from "@/types/domain";

interface GrowthWheelRadarProps {
  currentScores: GrowthWheelScores;
  previousScores?: GrowthWheelScores | null;
}

export function GrowthWheelRadar({ currentScores, previousScores }: GrowthWheelRadarProps) {
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const maxRadius = 135;
  const levels = [1, 2, 3, 4, 5];
  const total = GROWTH_WHEEL_DIMENSIONS.length;

  const getPoint = (index: number, value: number) => {
    const angle = (Math.PI * 2 * index) / total - Math.PI / 2;
    const r = (value / 5) * maxRadius;
    return {
      x: cx + r * Math.cos(angle),
      y: cy + r * Math.sin(angle),
    };
  };

  const toPolygonPoints = (scores: GrowthWheelScores) =>
    GROWTH_WHEEL_DIMENSIONS.map((dim, idx) => {
      const pt = getPoint(idx, scores[dim]);
      return `${pt.x.toFixed(1)},${pt.y.toFixed(1)}`;
    }).join(" ");

  return (
    <div className="w-full max-w-[420px] aspect-square mx-auto relative flex items-center justify-center">
      <svg viewBox={`0 0 ${size} ${size}`} className="w-full h-full overflow-visible">
        {/* Concentric pentagon/12-gon rings */}
        {levels.map((lvl) => {
          const pts = GROWTH_WHEEL_DIMENSIONS.map((_, idx) => {
            const p = getPoint(idx, lvl);
            return `${p.x.toFixed(1)},${p.y.toFixed(1)}`;
          }).join(" ");
          return (
            <polygon
              key={lvl}
              points={pts}
              fill="none"
              stroke={lvl === 3 ? "#f59e0b" : "#cbd5e1"}
              strokeDasharray={lvl === 3 ? "4 3" : undefined}
              strokeWidth={lvl === 3 ? 1.5 : 1}
            />
          );
        })}

        {/* Axis lines & labels */}
        {GROWTH_WHEEL_DIMENSIONS.map((dim, idx) => {
          const outer = getPoint(idx, 5);
          const labelPt = getPoint(idx, 5.95);
          return (
            <g key={dim}>
              <line
                x1={cx}
                y1={cy}
                x2={outer.x}
                y2={outer.y}
                stroke="#e2e8f0"
                strokeWidth="1"
              />
              <text
                x={labelPt.x}
                y={labelPt.y}
                textAnchor="middle"
                dominantBaseline="middle"
                fontSize="10"
                fontWeight="600"
                fill={currentScores[dim] < 3 ? "#b91c1c" : "#334155"}
              >
                {dim} ({currentScores[dim]})
              </text>
            </g>
          );
        })}

        {/* Previous version overlay */}
        {previousScores && (
          <polygon
            points={toPolygonPoints(previousScores)}
            fill="rgba(148, 163, 184, 0.18)"
            stroke="#64748b"
            strokeWidth="1.5"
            strokeDasharray="4 2"
          />
        )}

        {/* Current version polygon */}
        <polygon
          points={toPolygonPoints(currentScores)}
          fill="rgba(15, 76, 58, 0.25)"
          stroke="#0f4c3a"
          strokeWidth="2.5"
        />

        {/* Data points */}
        {GROWTH_WHEEL_DIMENSIONS.map((dim, idx) => {
          const pt = getPoint(idx, currentScores[dim]);
          const low = currentScores[dim] < 3;
          return (
            <circle
              key={dim}
              cx={pt.x}
              cy={pt.y}
              r={4}
              fill={low ? "#dc2626" : "#0f4c3a"}
              stroke="#ffffff"
              strokeWidth="1.5"
            />
          );
        })}
      </svg>
    </div>
  );
}
