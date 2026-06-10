"use client";

import { useState } from "react";
import type { AnalysisRecord, AnalysisResult } from "@/lib/types";
import {
  getApiKey,
  newId,
  saveAnalysis,
  saveAssignment,
} from "@/lib/storage";
import AnalysisReport from "./AnalysisReport";

const LOADING_MESSAGES = [
  "사고력 근육을 살펴보는 중...",
  "주장과 근거의 연결을 추적하는 중...",
  "글쓴이만의 관점을 찾는 중...",
  "성장 포인트를 정리하는 중...",
];

export default function AnalyzeForm({
  mode,
  defaultStudentName = "",
}: {
  mode: "teacher" | "student";
  defaultStudentName?: string;
}) {
  const [studentName, setStudentName] = useState(defaultStudentName);
  const [className, setClassName] = useState("");
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingMsg, setLoadingMsg] = useState(LOADING_MESSAGES[0]);
  const [error, setError] = useState("");
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [sent, setSent] = useState(false);

  const isTeacher = mode === "teacher";

  const analyze = async () => {
    const apiKey = getApiKey();
    if (!apiKey) {
      setError(
        "Gemini API 키가 아직 연결되지 않았어요. 우측 상단 ⚙️ 설정에서 키를 입력해 주세요."
      );
      return;
    }
    if (isTeacher && !studentName.trim()) {
      setError("학생 이름을 입력해 주세요.");
      return;
    }
    if (text.trim().length < 30) {
      setError("분석하려면 최소 30자 이상의 글이 필요해요.");
      return;
    }

    setError("");
    setResult(null);
    setSent(false);
    setLoading(true);
    const ticker = setInterval(() => {
      setLoadingMsg(
        LOADING_MESSAGES[Math.floor(Math.random() * LOADING_MESSAGES.length)]
      );
    }, 1800);

    try {
      const res = await fetch("/api/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": apiKey,
        },
        body: JSON.stringify({ text }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error ?? "분석 중 문제가 발생했어요.");
        return;
      }

      const record: AnalysisRecord = {
        id: newId(),
        studentName: isTeacher ? studentName.trim() : studentName.trim() || "나",
        className: className.trim(),
        text,
        result: data,
        createdAt: new Date().toISOString(),
        mode,
      };
      saveAnalysis(record);
      setResult(data);
    } catch {
      setError("네트워크 오류가 발생했어요. 연결을 확인하고 다시 시도해 주세요.");
    } finally {
      clearInterval(ticker);
      setLoading(false);
    }
  };

  const createAssignment = () => {
    if (!result) return;
    saveAssignment({
      id: newId(),
      studentName: studentName.trim() || "나",
      exercise: result.student_exercise,
      note: result.overall_message,
      createdAt: new Date().toISOString(),
      done: false,
    });
    setSent(true);
  };

  return (
    <div className="space-y-6">
      <div className="card space-y-3">
        {isTeacher && (
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              className="input-base"
              placeholder="학생 이름 (예: 김민준)"
              value={studentName}
              onChange={(e) => setStudentName(e.target.value)}
            />
            <input
              className="input-base"
              placeholder="반 (예: 2학년 3반) — 선택"
              value={className}
              onChange={(e) => setClassName(e.target.value)}
            />
          </div>
        )}
        <textarea
          className="input-base min-h-[220px] resize-y leading-relaxed"
          placeholder={
            isTeacher
              ? "학생 제출물(과제, 수행평가, 시험 답안 등)을 붙여넣어 주세요..."
              : "내가 작성한 답안을 붙여넣고 스스로 점검해 보세요..."
          }
          value={text}
          onChange={(e) => setText(e.target.value)}
        />
        <div className="flex items-center justify-between gap-3">
          <span className="font-mono text-xs text-primary/40">
            {text.length}자
          </span>
          <button className="btn-primary" onClick={analyze} disabled={loading}>
            {loading ? (
              <>
                <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-accent" />
                {loadingMsg}
              </>
            ) : (
              "🧠 사고력 분석하기"
            )}
          </button>
        </div>
        {error && (
          <p className="rounded-xl bg-warning/10 px-4 py-3 text-sm font-bold text-warning">
            {error}
          </p>
        )}
      </div>

      {sent && (
        <p className="rounded-xl bg-success/10 px-4 py-3 text-sm font-bold text-success">
          ✓ 훈련 과제가 {studentName || "학생"} 계정으로 발송되었어요. (학생
          대시보드에서 확인 가능)
        </p>
      )}

      {result && (
        <AnalysisReport
          result={result}
          showTeacherSection={isTeacher}
          onCreateAssignment={isTeacher ? createAssignment : undefined}
        />
      )}
    </div>
  );
}
