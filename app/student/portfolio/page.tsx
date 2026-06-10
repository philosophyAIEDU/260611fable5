"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import GrowthTimeline from "@/components/GrowthTimeline";
import RadarChart from "@/components/RadarChart";
import { getAnalyses, getSessions } from "@/lib/storage";
import type { AnalysisRecord, TrainingSession } from "@/lib/types";

export default function PortfolioPage() {
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [sessions, setSessions] = useState<TrainingSession[]>([]);

  useEffect(() => {
    setRecords(getAnalyses());
    setSessions(getSessions());
  }, []);

  const latest = records[0];
  const previous = records[1];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">📈 나의 성장 포트폴리오</h1>
        <p className="mt-1 text-sm text-primary/60">
          사고력 근육이 자라온 기록이에요. 어제의 나와 비교해 봐요.
        </p>
      </div>

      {!latest ? (
        <div className="card py-14 text-center">
          <p className="text-4xl">🌱</p>
          <p className="mt-3 font-bold">아직 기록이 없어요</p>
          <p className="mt-1 text-sm text-primary/60">
            자체 점검이나 트레이닝을 시작하면 성장 기록이 쌓여요.
          </p>
          <Link href="/student/dashboard" className="btn-primary mt-5">
            트레이닝 룸으로 가기
          </Link>
        </div>
      ) : (
        <>
          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card">
              <h3 className="mb-2 font-bold">🧠 현재 사고력 근육 지도</h3>
              <RadarChart
                scores={latest.result.scores}
                compareScores={previous?.result.scores}
                label="최근"
                compareLabel="이전"
              />
            </div>
            <div className="card">
              <h3 className="mb-2 font-bold">💪 사고력 근육 성장 기록</h3>
              <GrowthTimeline records={records} />
            </div>
          </div>

          <div className="grid gap-4 md:grid-cols-2">
            <div className="card">
              <h3 className="mb-3 font-bold">🏋️ 훈련 세션 히스토리</h3>
              {sessions.length === 0 ? (
                <p className="rounded-xl bg-surface px-4 py-3 text-sm text-primary/50">
                  아직 훈련 세션이 없어요.{" "}
                  <Link href="/student/train" className="font-bold text-accent">
                    첫 세션 시작하기 →
                  </Link>
                </p>
              ) : (
                <ul className="space-y-2">
                  {sessions.map((s) => (
                    <li
                      key={s.id}
                      className="flex items-center justify-between rounded-xl bg-surface px-4 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-bold">{s.topic}</p>
                        <p className="text-xs text-primary/40">
                          {new Date(s.startedAt).toLocaleDateString("ko-KR")}
                        </p>
                      </div>
                      <span className="shrink-0 font-mono text-xs text-primary/50">
                        {s.messageCount}턴
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="card">
              <h3 className="mb-3 font-bold">💬 코치 & 선생님 피드백 모음</h3>
              <ul className="space-y-2">
                {records
                  .filter((r) => r.result.overall_message)
                  .slice(0, 6)
                  .map((r) => (
                    <li
                      key={r.id}
                      className="rounded-xl bg-secondary px-4 py-3 text-sm"
                    >
                      “{r.result.overall_message}”
                      <span className="mt-1 block text-xs text-primary/40">
                        {new Date(r.createdAt).toLocaleDateString("ko-KR")}
                      </span>
                    </li>
                  ))}
              </ul>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
