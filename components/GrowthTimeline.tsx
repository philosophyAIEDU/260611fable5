"use client";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";
import type { AnalysisRecord } from "@/lib/types";

export default function GrowthTimeline({
  records,
  height = 280,
}: {
  records: AnalysisRecord[];
  height?: number;
}) {
  // 시간순(과거→현재)으로 정렬해 성장 추이를 그린다
  const data = [...records]
    .sort(
      (a, b) =>
        new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
    )
    .map((r) => ({
      date: new Date(r.createdAt).toLocaleDateString("ko-KR", {
        month: "numeric",
        day: "numeric",
      }),
      비판적사고: r.result.scores.critical_thinking,
      깊은이해: r.result.scores.deep_understanding,
      창의적사고: r.result.scores.creative_thinking,
      AI자립도: 100 - r.result.scores.ai_dependency,
    }));

  if (data.length < 2) {
    return (
      <div className="flex h-40 items-center justify-center rounded-xl bg-secondary text-sm text-primary/50">
        분석 기록이 2개 이상 쌓이면 성장 그래프가 나타나요 📈
      </div>
    );
  }

  return (
    <div style={{ width: "100%", height }}>
      <ResponsiveContainer>
        <LineChart data={data} margin={{ top: 8, right: 12, left: -16 }}>
          <CartesianGrid strokeDasharray="3 3" stroke="#1A1A2E15" />
          <XAxis dataKey="date" tick={{ fontSize: 12 }} />
          <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
          <Tooltip />
          <Legend wrapperStyle={{ fontSize: 12 }} />
          <Line type="monotone" dataKey="비판적사고" stroke="#FFB703" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="깊은이해" stroke="#06D6A0" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="창의적사고" stroke="#FF6B35" strokeWidth={2} dot={{ r: 3 }} />
          <Line type="monotone" dataKey="AI자립도" stroke="#1A1A2E" strokeWidth={2} dot={{ r: 3 }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  );
}
