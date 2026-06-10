"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import AnalyzeForm from "@/components/AnalyzeForm";
import {
  getAnalyses,
  getAssignments,
  toggleAssignmentDone,
} from "@/lib/storage";
import type { AnalysisRecord, Assignment } from "@/lib/types";

export default function StudentDashboardPage() {
  const [assignments, setAssignments] = useState<Assignment[]>([]);
  const [latest, setLatest] = useState<AnalysisRecord | null>(null);
  const [showSelfCheck, setShowSelfCheck] = useState(false);

  useEffect(() => {
    setAssignments(getAssignments());
    setLatest(getAnalyses()[0] ?? null);
  }, []);

  const toggle = (id: string) => {
    toggleAssignmentDone(id);
    setAssignments(getAssignments());
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">🎒 나의 트레이닝 룸</h1>
        <p className="mt-1 text-sm text-primary/60">
          오늘도 사고력 근육 한 세트, 시작해 볼까요?
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Link
          href="/student/train"
          className="card flex items-center gap-4 transition hover:shadow-lift"
        >
          <span className="text-4xl">🧔</span>
          <div>
            <h3 className="font-bold">소크라테스 트레이너</h3>
            <p className="text-sm text-primary/60">
              질문으로 단련하는 사고력 대화 세션
            </p>
          </div>
        </Link>
        <Link
          href="/student/portfolio"
          className="card flex items-center gap-4 transition hover:shadow-lift"
        >
          <span className="text-4xl">📈</span>
          <div>
            <h3 className="font-bold">성장 포트폴리오</h3>
            <p className="text-sm text-primary/60">
              내 사고력 근육의 성장 기록 보기
            </p>
          </div>
        </Link>
      </div>

      {/* 교사가 발송한 맞춤 훈련 과제 */}
      <div className="card">
        <h3 className="mb-3 font-bold">📨 받은 훈련 과제</h3>
        {assignments.length === 0 ? (
          <p className="rounded-xl bg-surface px-4 py-3 text-sm text-primary/50">
            아직 받은 과제가 없어요. 선생님이 보내주시면 여기에 표시돼요.
          </p>
        ) : (
          <ul className="space-y-2">
            {assignments.map((a) => (
              <li
                key={a.id}
                className={`flex items-start gap-3 rounded-xl px-4 py-3 ${
                  a.done ? "bg-success/10" : "bg-accent/10"
                }`}
              >
                <input
                  type="checkbox"
                  checked={a.done}
                  onChange={() => toggle(a.id)}
                  className="mt-1 h-4 w-4 accent-[#06D6A0]"
                />
                <div className="min-w-0 flex-1">
                  <p
                    className={`text-sm leading-relaxed ${
                      a.done ? "text-primary/40 line-through" : ""
                    }`}
                  >
                    {a.exercise}
                  </p>
                  <p className="mt-1 text-xs text-primary/40">
                    {a.studentName} ·{" "}
                    {new Date(a.createdAt).toLocaleDateString("ko-KR")}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* 자체 점검 */}
      <div className="card">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold">🪞 내 답안 자체 점검</h3>
            <p className="text-sm text-primary/60">
              제출하기 전, 내 글의 사고력을 스스로 점검해 봐요.
            </p>
          </div>
          <button
            className="btn-primary"
            onClick={() => setShowSelfCheck((s) => !s)}
          >
            {showSelfCheck ? "접기" : "점검 시작"}
          </button>
        </div>
        {latest && !showSelfCheck && (
          <p className="mt-3 rounded-xl bg-secondary px-4 py-3 text-sm text-primary/70">
            마지막 점검:{" "}
            {new Date(latest.createdAt).toLocaleDateString("ko-KR")} — “
            {latest.result.overall_message}”
          </p>
        )}
      </div>

      {showSelfCheck && <AnalyzeForm mode="student" defaultStudentName="나" />}
    </div>
  );
}
