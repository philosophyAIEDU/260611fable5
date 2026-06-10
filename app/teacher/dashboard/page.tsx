"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import RadarChart from "@/components/RadarChart";
import { getAnalyses } from "@/lib/storage";
import type { AnalysisRecord, ThinkingScores } from "@/lib/types";

function averageScores(records: AnalysisRecord[]): ThinkingScores | null {
  if (records.length === 0) return null;
  const sum = records.reduce(
    (acc, r) => ({
      critical_thinking: acc.critical_thinking + r.result.scores.critical_thinking,
      deep_understanding: acc.deep_understanding + r.result.scores.deep_understanding,
      creative_thinking: acc.creative_thinking + r.result.scores.creative_thinking,
      ai_dependency: acc.ai_dependency + r.result.scores.ai_dependency,
    }),
    { critical_thinking: 0, deep_understanding: 0, creative_thinking: 0, ai_dependency: 0 }
  );
  const n = records.length;
  return {
    critical_thinking: Math.round(sum.critical_thinking / n),
    deep_understanding: Math.round(sum.deep_understanding / n),
    creative_thinking: Math.round(sum.creative_thinking / n),
    ai_dependency: Math.round(sum.ai_dependency / n),
  };
}

export default function TeacherDashboardPage() {
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [classFilter, setClassFilter] = useState("전체");

  useEffect(() => {
    setRecords(getAnalyses().filter((r) => r.mode === "teacher"));
  }, []);

  const classes = useMemo(
    () => [
      "전체",
      ...Array.from(new Set(records.map((r) => r.className).filter(Boolean))),
    ],
    [records]
  );

  const filtered = useMemo(
    () =>
      classFilter === "전체"
        ? records
        : records.filter((r) => r.className === classFilter),
    [records, classFilter]
  );

  // 학생별 최신 기록
  const byStudent = useMemo(() => {
    const map = new Map<string, AnalysisRecord[]>();
    for (const r of filtered) {
      const list = map.get(r.studentName) ?? [];
      list.push(r);
      map.set(r.studentName, list);
    }
    return map;
  }, [filtered]);

  const avg = averageScores(filtered);

  // "성장 기회가 많은 학생" — AI 의존도가 높은 학생 (낙인 방지 표현)
  const growthOpportunity = Array.from(byStudent.entries())
    .map(([name, list]) => ({ name, latest: list[0] }))
    .filter((s) => s.latest.result.scores.ai_dependency >= 65)
    .sort(
      (a, b) =>
        b.latest.result.scores.ai_dependency -
        a.latest.result.scores.ai_dependency
    );

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold">👩‍🏫 교사 대시보드</h1>
          <p className="mt-1 text-sm text-primary/60">
            우리 반 사고력 근육의 현재 상태를 한눈에 확인해요.
          </p>
        </div>
        <Link href="/teacher/analyze" className="btn-accent">
          + 새 제출물 분석
        </Link>
      </div>

      {records.length === 0 ? (
        <div className="card py-14 text-center">
          <p className="text-4xl">🏋️</p>
          <p className="mt-3 font-bold">아직 분석 기록이 없어요</p>
          <p className="mt-1 text-sm text-primary/60">
            첫 학생 제출물을 분석하면 학급 현황이 여기에 나타나요.
          </p>
          <Link href="/teacher/analyze" className="btn-primary mt-5">
            첫 분석 시작하기
          </Link>
        </div>
      ) : (
        <>
          {classes.length > 2 && (
            <div className="flex flex-wrap gap-2">
              {classes.map((c) => (
                <button
                  key={c}
                  onClick={() => setClassFilter(c)}
                  className={`chip ${
                    classFilter === c
                      ? "bg-primary text-white"
                      : "bg-white text-primary/60"
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          )}

          <div className="grid gap-4 lg:grid-cols-2">
            <div className="card">
              <h3 className="mb-1 font-bold">📊 학급 사고력 평균</h3>
              <p className="mb-2 font-mono text-xs text-primary/50">
                분석 {filtered.length}건 · 학생 {byStudent.size}명
              </p>
              {avg && <RadarChart scores={avg} label="학급 평균" />}
            </div>

            <div className="card">
              <h3 className="mb-3 font-bold">
                🌱 성장 기회가 많은 학생
              </h3>
              <p className="mb-3 text-xs text-primary/50">
                AI 도움 비중이 커 보이는 학생이에요. 꾸짖기보다 사고 훈련의
                기회로 안내해 주세요.
              </p>
              {growthOpportunity.length === 0 ? (
                <p className="rounded-xl bg-success/10 px-4 py-3 text-sm font-bold text-success">
                  ✓ 모든 학생이 스스로 생각하는 비중이 높아요!
                </p>
              ) : (
                <ul className="space-y-2">
                  {growthOpportunity.map((s) => (
                    <li key={s.name}>
                      <Link
                        href={`/teacher/students/${encodeURIComponent(s.name)}`}
                        className="flex items-center justify-between rounded-xl bg-surface px-4 py-3 transition hover:shadow-card"
                      >
                        <span className="font-bold">{s.name}</span>
                        <span className="font-mono text-sm text-warning">
                          AI 의존도 {s.latest.result.scores.ai_dependency}
                        </span>
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <div className="card">
            <h3 className="mb-3 font-bold">🗂 학생별 최근 분석</h3>
            <ul className="divide-y divide-primary/5">
              {Array.from(byStudent.entries()).map(([name, list]) => {
                const latest = list[0];
                return (
                  <li key={name}>
                    <Link
                      href={`/teacher/students/${encodeURIComponent(name)}`}
                      className="flex flex-wrap items-center justify-between gap-2 px-2 py-3 transition hover:bg-surface"
                    >
                      <div>
                        <span className="font-bold">{name}</span>
                        {latest.className && (
                          <span className="ml-2 text-xs text-primary/50">
                            {latest.className}
                          </span>
                        )}
                        <span className="ml-2 text-xs text-primary/40">
                          분석 {list.length}회
                        </span>
                      </div>
                      <div className="flex gap-3 font-mono text-xs">
                        <span>비판 {latest.result.scores.critical_thinking}</span>
                        <span>이해 {latest.result.scores.deep_understanding}</span>
                        <span>창의 {latest.result.scores.creative_thinking}</span>
                        <span
                          className={
                            latest.result.scores.ai_dependency >= 65
                              ? "text-warning"
                              : "text-success"
                          }
                        >
                          AI {latest.result.scores.ai_dependency}
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </>
      )}
    </div>
  );
}
