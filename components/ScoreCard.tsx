"use client";

interface Props {
  label: string;
  score: number;
  /** true면 점수가 낮을수록 좋은 지표 (예: AI 의존도) */
  inverted?: boolean;
  hint?: string;
}

export default function ScoreCard({ label, score, inverted, hint }: Props) {
  const good = inverted ? score <= 40 : score >= 70;
  const mid = inverted ? score <= 65 : score >= 45;
  const tone = good ? "text-success" : mid ? "text-accent" : "text-warning";
  const bar = good ? "bg-success" : mid ? "bg-accent" : "bg-warning";

  return (
    <div className="card flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-2">
        <span className="text-sm font-bold text-primary/70">{label}</span>
        <span className={`font-mono text-2xl font-bold ${tone}`}>{score}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-primary/10">
        <div
          className={`h-full rounded-full transition-all duration-700 ${bar}`}
          style={{ width: `${score}%` }}
        />
      </div>
      {hint && <p className="text-xs text-primary/50">{hint}</p>}
    </div>
  );
}
