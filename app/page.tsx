"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ApiKeyModal from "@/components/ApiKeyModal";
import { getApiKey } from "@/lib/storage";

const FEATURES = [
  {
    emoji: "🔬",
    title: "사고력 4축 진단",
    desc: "비판적 사고 · 깊은 이해 · 창의성 · AI 의존도를 정밀 분석해 레이더 차트로 보여줘요.",
  },
  {
    emoji: "🧔",
    title: "소크라테스 트레이너",
    desc: "정답을 주지 않아요. 질문으로 생각의 근육을 직접 움직이게 해요.",
  },
  {
    emoji: "📈",
    title: "성장 포트폴리오",
    desc: "제출할 때마다 쌓이는 기록. 사고력 근육이 자라는 과정을 눈으로 확인해요.",
  },
];

export default function LandingPage() {
  const [modalOpen, setModalOpen] = useState(false);
  const [hasKey, setHasKey] = useState(true);

  // 최초 진입 시 API 키가 없으면 설정 모달을 자동 노출
  useEffect(() => {
    const key = getApiKey();
    setHasKey(Boolean(key));
    if (!key) setModalOpen(true);
  }, []);

  return (
    <div className="space-y-14 py-6">
      <section className="rounded-3xl bg-primary px-6 py-14 text-center text-white sm:py-20">
        <p className="mb-3 font-mono text-sm text-accent">
          필로소피 AI 교육 × Gemini
        </p>
        <h1 className="mx-auto max-w-2xl text-3xl font-bold leading-snug sm:text-5xl">
          AI 시대, 진짜 실력은
          <br />
          <span className="text-accent">생각하는 힘</span>입니다
        </h1>
        <p className="mx-auto mt-5 max-w-xl text-sm leading-relaxed text-white/70 sm:text-base">
          헬스장이 몸의 근육을 키우듯, 여기는 사고력 근육을 단련하는
          트레이닝 공간이에요. AI를 썼는지 판독하는 게 아니라,{" "}
          <b className="text-white">어떤 사고력이 자랄 차례인지</b> 진단하고
          함께 키웁니다.
        </p>
        <div className="mt-8 flex flex-col items-center justify-center gap-3 sm:flex-row">
          <Link href="/teacher/analyze" className="btn-accent w-full sm:w-auto">
            👩‍🏫 교사로 시작하기
          </Link>
          <Link
            href="/student/dashboard"
            className="w-full rounded-xl border-2 border-white/30 px-5 py-3 font-display font-bold text-white transition hover:bg-white/10 sm:w-auto"
          >
            🎒 학생으로 시작하기
          </Link>
        </div>
        {!hasKey && (
          <button
            onClick={() => setModalOpen(true)}
            className="mt-5 text-sm text-accent underline underline-offset-4"
          >
            🔑 시작하려면 Gemini API 키를 연결하세요 →
          </button>
        )}
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {FEATURES.map((f) => (
          <div key={f.title} className="card text-center">
            <div className="text-4xl">{f.emoji}</div>
            <h3 className="mt-3 font-bold">{f.title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-primary/60">
              {f.desc}
            </p>
          </div>
        ))}
      </section>

      <section className="card bg-secondary text-center">
        <h2 className="text-xl font-bold">💪 사고력도 근육입니다</h2>
        <p className="mx-auto mt-3 max-w-2xl text-sm leading-relaxed text-primary/70">
          AI에게만 맡기면 사고력 근육은 퇴화해요. 하지만 AI와{" "}
          <b>함께 생각하는 법</b>을 배우면 근육은 더 빨리 자랍니다. 우리는
          학생을 처벌하지 않아요 — 성장의 기회를 찾아줄 뿐이에요.
        </p>
      </section>

      <ApiKeyModal open={modalOpen} onClose={() => setModalOpen(false)} />
    </div>
  );
}
