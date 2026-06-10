"use client";

import {
  Radar,
  RadarChart as ReRadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  ResponsiveContainer,
  Legend,
} from "recharts";
import type { ThinkingScores } from "@/lib/types";

interface Props {
  scores: ThinkingScores;
  compareScores?: ThinkingScores;
  compareLabel?: string;
  label?: string;
  height?: number;
}

// AI 의존도는 높을수록 좋지 않으므로, 레이더에서는 "AI 자립도"(100-의존도)로 표시해
// 모든 축이 "클수록 좋음"이 되도록 한다.
function toRadarData(scores: ThinkingScores, compare?: ThinkingScores) {
  const rows = [
    { axis: "비판적 사고", key: "critical_thinking" as const },
    { axis: "깊은 이해", key: "deep_understanding" as const },
    { axis: "창의적 사고", key: "creative_thinking" as const },
    { axis: "AI 자립도", key: "ai_dependency" as const },
  ];
  return rows.map((r) => ({
    axis: r.axis,
    value:
      r.key === "ai_dependency" ? 100 - scores[r.key] : scores[r.key],
    compare: compare
      ? r.key === "ai_dependency"
        ? 100 - compare[r.key]
        : compare[r.key]
      : undefined,
  }));
}

export default function RadarChart({
  scores,
  compareScores,
  compareLabel = "이전",
  label = "이번 분석",
  height = 300,
}: Props) {
  const data = toRadarData(scores, compareScores);

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <ReRadarChart data={data} cx="50%" cy="50%" outerRadius="72%">
          <PolarGrid stroke="#1A1A2E22" />
          <PolarAngleAxis
            dataKey="axis"
            tick={{ fill: "#1A1A2E", fontSize: 12, fontWeight: 700 }}
          />
          <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
          {compareScores && (
            <Radar
              name={compareLabel}
              dataKey="compare"
              stroke="#1A1A2E"
              strokeDasharray="4 4"
              fill="#1A1A2E"
              fillOpacity={0.08}
            />
          )}
          <Radar
            name={label}
            dataKey="value"
            stroke="#FFB703"
            strokeWidth={2}
            fill="#FFB703"
            fillOpacity={0.35}
          />
          {compareScores && <Legend wrapperStyle={{ fontSize: 12 }} />}
        </ReRadarChart>
      </ResponsiveContainer>
    </div>
  );
}
