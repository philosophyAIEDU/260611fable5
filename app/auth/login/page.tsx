"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { supabase, isSupabaseConfigured } from "@/lib/supabase";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const login = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;
    setLoading(true);
    setError("");
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });
    setLoading(false);
    if (error) {
      setError("이메일 또는 비밀번호를 확인해 주세요.");
      return;
    }
    router.push("/");
  };

  return (
    <div className="mx-auto max-w-sm py-10">
      <h1 className="text-center text-2xl font-bold">로그인</h1>
      <p className="mt-2 text-center text-sm text-primary/60">
        다시 만나서 반가워요. 오늘도 사고력 근육을 키워봐요!
      </p>

      {!isSupabaseConfigured ? (
        <div className="card mt-6 space-y-4 text-center">
          <p className="text-sm leading-relaxed text-primary/70">
            Supabase 환경변수가 설정되지 않아 현재{" "}
            <b>로그인 없이 사용하는 데모 모드</b>로 동작해요. 기록은 이
            브라우저에만 저장됩니다.
          </p>
          <Link href="/" className="btn-primary w-full">
            데모 모드로 계속하기
          </Link>
        </div>
      ) : (
        <form onSubmit={login} className="card mt-6 space-y-3">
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
            placeholder="비밀번호"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
          {error && (
            <p className="text-sm font-bold text-warning">{error}</p>
          )}
          <button type="submit" className="btn-primary w-full" disabled={loading}>
            {loading ? "로그인 중..." : "로그인"}
          </button>
          <p className="text-center text-sm text-primary/60">
            처음이신가요?{" "}
            <Link href="/auth/signup" className="font-bold text-accent">
              회원가입
            </Link>
          </p>
        </form>
      )}
    </div>
  );
}
