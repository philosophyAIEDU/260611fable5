"use client";

import { useChat } from "@ai-sdk/react";
import { useEffect, useMemo, useRef, useState } from "react";
import { getApiKey, newId, saveSession } from "@/lib/storage";

const STAGES = [
  { num: 1, label: "근거", desc: "왜 그렇게 생각해?" },
  { num: 2, label: "비판", desc: "반대 입장에서 보면?" },
  { num: 3, label: "연결", desc: "네 경험과 비슷한 것은?" },
  { num: 4, label: "메타인지", desc: "생각이 달라졌어?" },
];

const GREETING =
  "안녕! 나는 너의 사고력 트레이너야 💪 오늘 함께 생각을 단련해 보자.\n\n먼저, 네가 쓴 답안이나 요즘 고민 중인 주장 하나를 들려줄래? 어떤 주제든 좋아!";

export default function SocraticChat() {
  const [apiKey, setApiKeyState] = useState("");
  const [sessionId] = useState(() => newId());
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const sync = () => setApiKeyState(getApiKey());
    sync();
    window.addEventListener("tp-apikey-changed", sync);
    return () => window.removeEventListener("tp-apikey-changed", sync);
  }, []);

  const { messages, input, handleInputChange, handleSubmit, isLoading, error } =
    useChat({
      api: "/api/trainer",
      headers: { "x-api-key": apiKey },
      initialMessages: [
        { id: "greeting", role: "assistant", content: GREETING },
      ],
    });

  const userTurns = useMemo(
    () => messages.filter((m) => m.role === "user").length,
    [messages]
  );
  // 대화 진행도에 따라 현재 단계를 추정 (2턴마다 한 단계씩)
  const currentStage = Math.min(4, Math.floor(userTurns / 2) + 1);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // 세션 기록 저장 (포트폴리오의 훈련 히스토리용)
  useEffect(() => {
    if (userTurns === 0) return;
    const firstUser = messages.find((m) => m.role === "user");
    saveSession({
      id: sessionId,
      topic: firstUser ? firstUser.content.slice(0, 40) : "사고력 훈련",
      messageCount: userTurns,
      startedAt: new Date().toISOString(),
    });
  }, [userTurns, messages, sessionId]);

  return (
    <div className="flex h-[calc(100vh-180px)] min-h-[480px] flex-col">
      {/* 단계 표시기 */}
      <div className="mb-3 grid grid-cols-4 gap-1.5">
        {STAGES.map((s) => (
          <div
            key={s.num}
            className={`rounded-xl px-2 py-2 text-center transition ${
              s.num === currentStage
                ? "bg-accent text-primary"
                : s.num < currentStage
                  ? "bg-success/20 text-success"
                  : "bg-white text-primary/40"
            }`}
          >
            <p className="text-[10px] font-bold sm:text-xs">
              {s.num}단계 · {s.label}
            </p>
            <p className="hidden text-[10px] sm:block">{s.desc}</p>
          </div>
        ))}
      </div>

      {/* 메시지 영역 */}
      <div className="flex-1 space-y-3 overflow-y-auto rounded-2xl bg-white p-4 shadow-card">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
          >
            <div
              className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                m.role === "user"
                  ? "rounded-br-md bg-primary text-white"
                  : "rounded-bl-md bg-secondary text-primary"
              }`}
            >
              {m.role === "assistant" && (
                <span className="mb-1 block text-xs font-bold text-primary/50">
                  🧔 소크라테스 코치
                </span>
              )}
              {m.content}
            </div>
          </div>
        ))}
        {isLoading && messages[messages.length - 1]?.role === "user" && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-secondary px-4 py-3 text-sm text-primary/50">
              생각을 자극할 질문을 고르는 중...
            </div>
          </div>
        )}
        {error && (
          <p className="rounded-xl bg-warning/10 px-4 py-3 text-sm font-bold text-warning">
            {error.message ||
              "대화 중 문제가 발생했어요. API 키와 연결 상태를 확인해 주세요."}
          </p>
        )}
        <div ref={bottomRef} />
      </div>

      {/* 입력 영역 */}
      {!apiKey ? (
        <p className="mt-3 rounded-xl bg-warning/10 px-4 py-3 text-center text-sm font-bold text-warning">
          트레이닝을 시작하려면 우측 상단 ⚙️ 설정에서 Gemini API 키를 연결해
          주세요.
        </p>
      ) : (
        <form onSubmit={handleSubmit} className="mt-3 flex gap-2">
          <input
            className="input-base flex-1"
            value={input}
            onChange={handleInputChange}
            placeholder="네 생각을 자유롭게 적어봐..."
            disabled={isLoading}
          />
          <button
            type="submit"
            className="btn-accent shrink-0"
            disabled={isLoading || !input.trim()}
          >
            보내기
          </button>
        </form>
      )}
    </div>
  );
}
