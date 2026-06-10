import { GoogleGenerativeAI } from "@google/generative-ai";

export const GEMINI_MODEL_ID = "gemini-3.1-flash-lite";

/**
 * 요청마다 사용자 API 키로 클라이언트를 동적으로 생성한다.
 * 키는 서버에 저장하지 않고 요청 처리 후 즉시 폐기된다.
 */
export function createAnalysisModel(apiKey: string, systemPrompt: string) {
  const genAI = new GoogleGenerativeAI(apiKey);
  return genAI.getGenerativeModel({
    model: GEMINI_MODEL_ID,
    systemInstruction: systemPrompt,
    generationConfig: {
      responseMimeType: "application/json",
      temperature: 0.4,
    },
  });
}

/** Gemini 오류를 사용자 친화적 한국어 메시지로 변환 */
export function friendlyGeminiError(err: unknown): {
  message: string;
  status: number;
} {
  const raw = err instanceof Error ? err.message : String(err);

  if (/API key not valid|API_KEY_INVALID|PERMISSION_DENIED|403|401/i.test(raw)) {
    return {
      message:
        "API 키가 유효하지 않아요. 우측 상단 설정에서 Gemini API 키를 다시 확인해 주세요.",
      status: 401,
    };
  }
  if (/429|RESOURCE_EXHAUSTED|quota|rate/i.test(raw)) {
    return {
      message:
        "요청이 너무 많아 잠시 쉬어가는 중이에요. 1분 뒤에 다시 시도해 주세요. (Gemini 사용량 한도)",
      status: 429,
    };
  }
  if (/SAFETY|blocked/i.test(raw)) {
    return {
      message:
        "입력하신 글이 안전 정책에 의해 처리되지 않았어요. 내용을 조금 수정해서 다시 시도해 주세요.",
      status: 422,
    };
  }
  return {
    message: "분석 중 문제가 발생했어요. 잠시 후 다시 시도해 주세요.",
    status: 500,
  };
}
