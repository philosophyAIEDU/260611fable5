"use client";

import Link from "next/link";
import { useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function SignupPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"teacher" | "student">("student");
  const [error, setError] = useState("");
  const [done, setDone] = useState(false);
  const [loading, setLoading] = useState(false);

  const signup = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { role } },
    });
    setLoading(false);
    if (error) {
      setError(
        error.message.includes("already")
          ? "이미 가입된 이메일이에요."
          : "가입에 실패했어요. 비밀번호는 6자 이상이어야 해요."
      );
      return;
    }
    setDone(true);
  };

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-center text-2xl font-bold">회원가입</h1>
      <p className="mt-2 text-center text-sm text-primary/60">
        사고력 트레이닝의 첫 걸음을 환영해요 💪
      </p>

      {!isSupabaseConfigured ? (
        <div className="card mt-6 space-y-4 text-center">
          <p className="text-sm leading-relaxed text-primary/70">
            Supabase 환경변수가 설정되지 않아 현재{" "}
            <b>가입 없이 사용하는 데모 모드</b>로 동작해요.
          </p>
          <Link href="/" className="btn-primary w-full">
            데모 모드로 계속하기
          </Link>
        </div>
      ) : done ? (
        <div className="card mt-6 text-center">
          <p className="text-3xl">📬</p>
          <p className="mt-2 text-sm leading-relaxed text-primary/70">
            확인 이메일을 보냈어요. 메일함에서 인증을 완료한 뒤 로그인해
            주세요.
          </p>
          <Link href="/auth/login" className="btn-primary mt-4 w-full">
            로그인하러 가기
          </Link>
        </div>
      ) : (
        <form onSubmit={signup} className="card mt-6 space-y-3">
          <div className="grid grid-cols-2 gap-2">
            {(["student", "teacher"] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRole(r)}
                className={`rounded-xl border-2 px-4 py-3 text-sm font-bold transition ${
                  role === r
                    ? "border-accent bg-accent/10"
                    : "border-primary/10 text-primary/50"
                }`}
              >
                {r === "student" ? "🎒 학생" : "👩‍🏫 교사"}
              </button>
            ))}
          </div>
          <input
            type="email"
            className="input-base"
            placeholder="이메일"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            className="input-base"
            placeholder="비밀번호 (6자 이상)"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            minLength={6}
          />
          {error && <p className="text-sm font-bold text-warning">{error}</p>}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "가입 중..." : "가입하기"}
          </button>
          <p className="text-center text-sm text-primary/60">
            이미 계정이 있나요?{" "}
            <Link href="/auth/login" className="font-bold text-accent">
              로그인
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
