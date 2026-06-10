import { NextRequest, NextResponse } from "next/server";
import { createGoogleGenerativeAI } from "@ai-sdk/google";
import { streamText, convertToCoreMessages, type Message } from "ai";
import { SOCRATIC_SYSTEM_PROMPT } from "@/lib/prompts";
import { GEMINI_MODEL_ID, friendlyGeminiError } from "@/lib/gemini";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(req: NextRequest) {
  // 사용자 API 키는 헤더로 전달받아 이 요청 안에서만 사용하고 폐기한다.
  const apiKey = req.headers.get("x-api-key");
  if (!apiKey) {
    return NextResponse.json(
      { error: "Gemini API 키가 필요해요. 설정에서 API 키를 입력해 주세요." },
      { status: 401 }
    );
  }

  let messages: Message[];
  try {
    const body = await req.json();
    messages = body?.messages ?? [];
  } catch {
    return NextResponse.json({ error: "잘못된 요청이에요." }, { status: 400 });
  }

  try {
    const google = createGoogleGenerativeAI({ apiKey });
    const result = streamText({
      model: google(GEMINI_MODEL_ID),
      system: SOCRATIC_SYSTEM_PROMPT,
      messages: convertToCoreMessages(messages),
      temperature: 0.7,
    });

    return result.toDataStreamResponse({
      getErrorMessage: (err) => friendlyGeminiError(err).message,
    });
  } catch (err) {
    const { message, status } = friendlyGeminiError(err);
    return NextResponse.json({ error: message }, { status });
  }
}
