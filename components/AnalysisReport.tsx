"use client";

import type { AnalysisResult } from "@/lib/types";
import RadarChart from "./RadarChart";
import ScoreCard from "./ScoreCard";

export default function AnalysisReport({
  result,
  showTeacherSection = true,
  onCreateAssignment,
}: {
  result: AnalysisResult;
  showTeacherSection?: boolean;
  onCreateAssignment?: () => void;
}) {
  const s = result.scores;

  return (
    <div className="space-y-6">
      {result.overall_message && (
        <div className="rounded-2xl bg-primary p-5 text-center text-white">
          <p className="text-sm text-white/60">코치의 한마디</p>
          <p className="mt-1 font-display text-lg font-bold text-accent">
            “{result.overall_message}”
          </p>
        </div>
      )}

      {/* 레이더 차트를 숫자보다 먼저 보여준다 */}
      <div className="card">
        <h3 className="mb-2 font-bold">🧠 사고력 근육 지도</h3>
        <RadarChart scores={s} />
        <p className="text-center text-xs text-primary/50">
          * AI 자립도 = 100 − AI 의존도 (모든 축은 클수록 단단한 근육)
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <ScoreCard label="비판적 사고력" score={s.critical_thinking} />
        <ScoreCard label="깊은 이해력" score={s.deep_understanding} />
        <ScoreCard label="창의적 사고력" score={s.creative_thinking} />
        <ScoreCard
          label="AI 의존도"
          score={s.ai_dependency}
          inverted
          hint="낮을수록 스스로 생각한 글이에요"
        />
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="card border-l-4 border-success">
          <h3 className="mb-3 font-bold text-success">💪 단단한 근육 (강점)</h3>
          <ul className="space-y-3">
            {result.strengths.map((p, i) => (
              <li key={i}>
                <p className="text-sm font-bold">{p.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-primary/70">
                  {p.description}
                </p>
              </li>
            ))}
          </ul>
        </div>

        <div className="card border-l-4 border-warning">
          <h3 className="mb-3 font-bold text-warning">
            🌱 키울 근육 (성장 포인트)
          </h3>
          <ul className="space-y-3">
            {result.growth_points.map((p, i) => (
              <li key={i}>
                <p className="text-sm font-bold">{p.title}</p>
                <p className="mt-0.5 text-sm leading-relaxed text-primary/70">
                  {p.description}
                </p>
              </li>
            ))}
          </ul>
        </div>
      </div>

      {result.ai_usage_analysis && (
        <div className="card bg-secondary">
          <h3 className="mb-2 font-bold">🤝 AI와의 협업 방식 분석</h3>
          <p className="text-sm leading-relaxed text-primary/80">
            {result.ai_usage_analysis}
          </p>
          <p className="mt-2 text-xs text-primary/50">
            * 이 분석은 “AI 도움을 받은 것으로 보이는 부분”에 대한 추정이며,
            평가가 아닌 성장을 위한 참고 자료예요.
          </p>
        </div>
      )}

      {showTeacherSection && result.teacher_questions.length > 0 && (
        <div className="card">
          <h3 className="mb-3 font-bold">
            👩‍🏫 교사용 — 이 학생에게 추천하는 후속 질문
          </h3>
          <ol className="list-decimal space-y-2 pl-5">
            {result.teacher_questions.map((q, i) => (
              <li key={i} className="text-sm leading-relaxed">
                {q}
              </li>
            ))}
          </ol>
        </div>
      )}

      {result.student_exercise && (
        <div className="card border-2 border-accent bg-accent/5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
              <h3 className="mb-2 font-bold">
                🏋️ 오늘의 사고 훈련 (학생이 바로 해보기)
              </h3>
              <p className="text-sm leading-relaxed">
                {result.student_exercise}
              </p>
            </div>
            {onCreateAssignment && (
              <button className="btn-accent shrink-0" onClick={onCreateAssignment}>
                📨 훈련 과제로 발송
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
