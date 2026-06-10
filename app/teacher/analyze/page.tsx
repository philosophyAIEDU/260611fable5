import AnalyzeForm from "@/components/AnalyzeForm";

export default function TeacherAnalyzePage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">🔬 제출물 사고력 분석</h1>
        <p className="mt-1 text-sm text-primary/60">
          학생 제출물을 붙여넣으면 사고력 4축 진단 리포트를 만들어 드려요.
          단순 AI 판독이 아닌, 성장 방향을 함께 제시합니다.
        </p>
      </div>
      <AnalyzeForm mode="teacher" />
    </div>
  );
}
