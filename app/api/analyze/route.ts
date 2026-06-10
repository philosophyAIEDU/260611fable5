import { NextRequest, NextResponse } from "next/server";
import { createAnalysisModel, friendlyGeminiError } from "@/lib/gemini";
import { ANALYSIS_SYSTEM_PROMPT } from "@/lib/prompts";
import type { AnalysisResult } from "@/lib/types";

export const runtime = "nodejs";
export const maxDuration = 60;

const clamp = (n: unknown) =>
  Math.max(0, Math.min(100, Math.round(Number(n) || 0)));

export async function POST(req: NextRequest) {
  // 사용자 API 키는 헤더로 전달받아 이 요청 안에서만 사용하고 폐기한다.
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey) {
    return NextResponse.json(
      { error: "Gemini API 키가 필요해요. 설정에서 API 키를 입력해 주세요." },
      { status: 401 }
    );
  }

  let text: string;
  try {
    const body = await req.json();
    text = String(body?.text ?? "").trim();
  } catch {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }

  if (text.length < 30) {
    return NextResponse.json(
      { error: "분석하려면 최소 30자 이상의 글이 필요해요." },
      { status: 400 }
    );
  }

  try {
    const model = createAnalysisModel(apiKey, ANALYSIS_SYSTEM_PROMPT);
    const result = await model.generateContent(
      `다음 학생 제출물을 분석하라:\n\n---\n${text}\n---`
    );
    const raw = result.response.text();

    // 모델이 코드블록으로 감싸는 경우를 대비해 JSON 본문만 추출
    const jsonText = raw.replace(/^```(?:json)?\s*|\s*```$/g, "").trim();
    const parsed = JSON.parse(jsonText) as AnalysisResult;

    const safe: AnalysisResult = {
      scores: {
        critical_thinking: clamp(parsed.scores?.critical_thinking),
        deep_understanding: clamp(parsed.scores?.deep_understanding),
        creative_thinking: clamp(parsed.scores?.creative_thinking),
        ai_dependency: clamp(parsed.scores?.ai_dependency),
      },
      strengths: (parsed.strengths ?? []).slice(0, 3),
      growth_points: (parsed.growth_points ?? []).slice(0, 3),
      teacher_questions: (parsed.teacher_questions ?? []).slice(0, 3),
      student_exercise: parsed.student_exercise ?? "",
      ai_usage_analysis: parsed.ai_usage_analysis ?? "",
      overall_message: parsed.overall_message ?? "",
    };

    return NextResponse.json(safe);
  } catch (err) {
    if (err instanceof SyntaxError) {
      return NextResponse.json(
        { error: "분석 결과를 해석하지 못했어요. 다시 한 번 시도해 주세요." },
        { status: 502 }
      );
    }
    const { message, status } = friendlyGeminiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
