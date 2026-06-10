"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import AnalysisReport from "@/components/AnalysisReport";
import GrowthTimeline from "@/components/GrowthTimeline";
import RadarChart from "@/components/RadarChart";
import {
  getAnalysesByStudent,
  newId,
  saveAssignment,
} from "@/lib/storage";
import type { AnalysisRecord } from "@/lib/types";

export default function StudentReportPage() {
  const params = useParams<{ id: string }>();
  const studentName = decodeURIComponent(params.id);
  const [records, setRecords] = useState<AnalysisRecord[]>([]);
  const [selected, setSelected] = useState(0);
  const [sent, setSent] = useState(false);

  useEffect(() => {
    setRecords(getAnalysesByStudent(studentName));
  }, [studentName]);

  if (records.length === 0) {
    return (
      <div className="card py-14 text-center">
        <p className="font-bold">‘{studentName}’ 학생의 분석 기록이 없어요.</p>
        <Link href="/teacher/dashboard" className="btn-primary mt-5">
          대시보드로 돌아가기
        </Link>
      </div>
    );
  }

  const current = records[selected];
  const previous = records[selected + 1]; // records는 최신순

  const sendAssignment = () => {
    saveAssignment({
      id: newId(),
      studentName,
      exercise: current.result.student_exercise,
      note: current.result.overall_message,
      createdAt: new Date().toISOString(),
      done: false,
    });
    setSent(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Link
            href="/teacher/dashboard"
            className="text-sm text-primary/50 hover:text-primary"
          >
            ← 대시보드
          </Link>
          <h1 className="text-2xl font-bold">
            {studentName}{" "}
            <span className="text-base font-normal text-primary/50">
              {current.className}
            </span>
          </h1>
        </div>
        <button className="btn-accent" onClick={sendAssignment}>
          📨 맞춤 훈련 과제 발송
        </button>
      </div>

      {sent && (
        <p className="rounded-xl bg-success/10 px-4 py-3 text-sm font-bold text-success">
          ✓ 훈련 과제가 {studentName} 학생에게 발송되었어요.
        </p>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <div className="card">
          <h3 className="mb-2 font-bold">
            📊 이번 vs 지난 제출 비교
          </h3>
          <RadarChart
            scores={current.result.scores}
            compareScores={previous?.result.scores}
            label="이번 제출"
            compareLabel="지난 제출"
          />
          {!previous && (
            <p className="text-center text-xs text-primary/50">
              다음 제출부터 성장 비교가 표시돼요.
            </p>
          )}
        </div>
        <div className="card">
          <h3 className="mb-2 font-bold">📈 성장 추이</h3>
          <GrowthTimeline records={records} />
        </div>
      </div>

      <div className="card">
        <h3 className="mb-3 font-bold">🗂 분석 이력</h3>
        <div className="flex flex-wrap gap-2">
          {records.map((r, i) => (
            <button
              key={r.id}
              onClick={() => {
                setSelected(i);
                setSent(false);
              }}
              className={`chip ${
                i === selected
                  ? "bg-primary text-white"
                  : "bg-surface text-primary/60"
              }`}
            >
              {new Date(r.createdAt).toLocaleDateString("ko-KR")}
            </button>
          ))}
        </div>
      </div>

      <AnalysisReport result={current.result} />

      <details className="card">
        <summary className="cursor-pointer font-bold">
          📄 제출 원문 보기
        </summary>
        <p className="mt-3 whitespace-pre-wrap rounded-xl bg-surface p-4 text-sm leading-relaxed text-primary/70">
          {current.text}
        </p>
      </details>
    </div>
  );
}
