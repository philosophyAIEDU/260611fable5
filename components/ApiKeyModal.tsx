"use client";

import { useEffect, useState } from "react";
import { getApiKey, setApiKey } from "@/lib/storage";

export default function ApiKeyModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [value, setValue] = useState("");
  const [show, setShow] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (open) {
      setValue(getApiKey());
      setSaved(Boolean(getApiKey()));
    }
  }, [open]);

  if (!open) return null;

  const save = () => {
    setApiKey(value.trim());
    setSaved(Boolean(value.trim()));
    if (value.trim()) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-primary/60 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-lift"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mb-1 flex items-center justify-between">
          <h2 className="text-lg font-bold">🔑 Gemini API 키 설정</h2>
          {saved && (
            <span className="chip bg-success/15 text-success">연결됨 ✓</span>
          )}
        </div>
        <p className="mb-4 text-sm text-primary/60">
          사고력 분석과 트레이닝에 Gemini API 키가 필요해요.
        </p>

        <div className="relative mb-3">
          <input
            type={show ? "text" : "password"}
            className="input-base pr-12 font-mono"
            placeholder="AIza..."
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && save()}
            autoFocus
          />
          <button
            type="button"
            aria-label={show ? "키 숨기기" : "키 보기"}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-lg"
            onClick={() => setShow((s) => !s)}
          >
            {show ? "🙈" : "👁️"}
          </button>
        </div>

        <a
          href="https://aistudio.google.com/apikey"
          target="_blank"
          rel="noreferrer"
          className="mb-4 inline-block text-sm font-bold text-accent underline underline-offset-2"
        >
          Gemini API 키 발급 받기 →
        </a>

        <div className="mb-4 rounded-xl bg-secondary p-3 text-xs leading-relaxed text-primary/70">
          🔒 입력하신 API 키는 브라우저에만 저장되며, 서버로 전송되거나 외부에
          공유되지 않습니다.
        </div>

        <div className="flex gap-2">
          <button className="btn-accent flex-1" onClick={save}>
            저장하기
          </button>
          <button
            className="rounded-xl border border-primary/15 px-5 py-3 text-sm font-bold text-primary/60"
            onClick={onClose}
          >
            닫기
          </button>
        </div>
      </div>
    </div>
  );
}
