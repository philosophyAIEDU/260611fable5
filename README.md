# 💪 생각하는 힘 — AI 사고력 진단 & 성장 플랫폼

> 필로소피 AI 교육 × Gemini (`gemini-3.1-flash-lite`)

학생이 AI를 사용해 제출한 과제를 "AI 여부"로 판독하는 데 그치지 않고,
**어떤 사고력이 부족한지 진단하고, 그 근육을 직접 키우도록 돕는** 웹 앱입니다.

## 핵심 기능

| 기능 | 설명 |
| --- | --- |
| 🔬 사고력 분석 엔진 | 제출물 → 4축(비판적 사고 · 깊은 이해 · 창의성 · AI 의존도) 진단 리포트 |
| 🧔 소크라테스 트레이너 | 정답 없이 질문으로만 사고를 심화시키는 스트리밍 대화 (4단계) |
| 👩‍🏫 교사 대시보드 | 학급 평균 레이더 차트, "성장 기회가 많은 학생" 알림, 1-click 훈련 과제 발송 |
| 📈 성장 포트폴리오 | 시간에 따른 사고력 레이더/타임라인, 훈련 세션 히스토리, 피드백 모아보기 |

## 기술 스택

- **Next.js 14** (App Router) + TypeScript + Tailwind CSS
- **Google Gemini API** — `gemini-3.1-flash-lite` (`@google/generative-ai`)
- **Vercel AI SDK** — 소크라테스 트레이너 스트리밍 (`streamText` + `useChat`)
- **Supabase** — Auth + 기록 저장 (선택, RLS 적용) / 미설정 시 localStorage 데모 모드
- **Recharts** — 레이더 차트 / 성장 타임라인
- **Netlify** 배포 (`@netlify/plugin-nextjs`)

## 시작하기

```bash
npm install
npm run dev
```

http://localhost:3000 접속 후, 최초 진입 시 뜨는 모달에서
[Gemini API 키](https://aistudio.google.com/apikey)를 입력하면 바로 사용할 수 있습니다.

### 🔑 API 키 처리 방식

- API 키는 **브라우저 `localStorage`에만 저장**됩니다 (서버 저장 없음)
- API 호출 시 `x-api-key` 헤더로 Next.js API Route에 전달
- API Route는 요청 안에서만 키로 Gemini 클라이언트를 초기화하고 즉시 폐기

### Supabase 연동 (선택)

1. Supabase 프로젝트 생성 후 `supabase/schema.sql`을 SQL Editor에서 실행
2. `.env.example`을 `.env.local`로 복사하고 URL/anon key 입력
3. 미설정 시에도 앱은 localStorage 기반 데모 모드로 완전히 동작합니다

### Netlify 배포

`netlify.toml`이 포함되어 있어 저장소를 연결하면 바로 배포됩니다.
(빌드 명령 `npm run build`, `@netlify/plugin-nextjs` 자동 적용)

## 프로젝트 구조

```
/app
  /page.tsx                  # 랜딩 (API 키 온보딩 모달)
  /auth/login, /auth/signup  # Supabase 이메일 인증
  /teacher
    /dashboard               # 학급 현황 대시보드
    /analyze                 # 제출물 사고력 분석
    /students/[id]           # 개별 학생 리포트 (성장 비교)
  /student
    /dashboard               # 트레이닝 룸 (받은 과제 + 자체 점검)
    /train                   # 소크라테스 트레이너 (스트리밍)
    /portfolio               # 성장 포트폴리오
  /api
    /analyze                 # 사고력 분석 API (JSON)
    /trainer                 # 소크라테스 대화 API (streaming)
/components                  # RadarChart, AnalysisReport, SocraticChat 등
/lib                         # gemini, prompts, supabase, storage, types
/supabase/schema.sql         # 테이블 + RLS 정책
```
