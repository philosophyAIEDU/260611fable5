// 사고력 4축 점수 (ai_dependency는 높을수록 의존도가 높음)
export interface ThinkingScores {
  critical_thinking: number;
  deep_understanding: number;
  creative_thinking: number;
  ai_dependency: number;
}

export interface AnalysisPoint {
  title: string;
  description: string;
}

export interface AnalysisResult {
  scores: ThinkingScores;
  strengths: AnalysisPoint[];
  growth_points: AnalysisPoint[];
  teacher_questions: string[];
  student_exercise: string;
  ai_usage_analysis: string;
  overall_message: string;
}

export interface AnalysisRecord {
  id: string;
  studentName: string;
  className: string;
  text: string;
  result: AnalysisResult;
  createdAt: string;
  mode: "teacher" | "student";
}

export interface Assignment {
  id: string;
  studentName: string;
  exercise: string;
  note: string;
  createdAt: string;
  done: boolean;
}

export interface TrainingSession {
  id: string;
  topic: string;
  messageCount: number;
  startedAt: string;
}

export const AXIS_LABELS: Record<keyof ThinkingScores, string> = {
  critical_thinking: "비판적 사고력",
  deep_understanding: "깊은 이해력",
  creative_thinking: "창의적 사고력",
  ai_dependency: "AI 의존도",
};
