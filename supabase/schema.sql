-- 생각하는 힘 — Supabase 스키마 + RLS
-- Supabase SQL Editor에서 실행하세요.

-- 사용자 프로필 (auth.users 확장)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  role text not null default 'student' check (role in ('teacher', 'student')),
  display_name text,
  class_name text,
  created_at timestamptz not null default now()
);

-- 사고력 분석 기록
create table if not exists public.analyses (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete set null,
  student_id uuid references auth.users(id) on delete set null,
  student_name text not null,
  class_name text,
  submission_text text not null,
  result jsonb not null,
  created_at timestamptz not null default now()
);

-- 맞춤 훈련 과제
create table if not exists public.assignments (
  id uuid primary key default gen_random_uuid(),
  teacher_id uuid references auth.users(id) on delete set null,
  student_id uuid references auth.users(id) on delete cascade,
  exercise text not null,
  note text,
  done boolean not null default false,
  created_at timestamptz not null default now()
);

-- 소크라테스 훈련 세션
create table if not exists public.training_sessions (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references auth.users(id) on delete cascade,
  topic text,
  message_count int not null default 0,
  started_at timestamptz not null default now()
);

-- 회원가입 시 프로필 자동 생성
create or replace function public.handle_new_user()
returns trigger
language plpgsql security definer set search_path = public
as $$
begin
  insert into public.profiles (id, role)
  values (new.id, coalesce(new.raw_user_meta_data ->> 'role', 'student'));
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ─────────────────────────────────────────────
-- RLS: 분석 결과는 해당 교사 + 해당 학생만 접근 가능
-- ─────────────────────────────────────────────
alter table public.profiles enable row level security;
alter table public.analyses enable row level security;
alter table public.assignments enable row level security;
alter table public.training_sessions enable row level security;

-- 프로필: 본인만 조회/수정
create policy "profiles_select_own" on public.profiles
  for select using (auth.uid() = id);
create policy "profiles_update_own" on public.profiles
  for update using (auth.uid() = id);

-- 분석: 작성 교사 또는 해당 학생만 조회
create policy "analyses_select_owner" on public.analyses
  for select using (auth.uid() = teacher_id or auth.uid() = student_id);
create policy "analyses_insert_owner" on public.analyses
  for insert with check (auth.uid() = teacher_id or auth.uid() = student_id);
create policy "analyses_delete_teacher" on public.analyses
  for delete using (auth.uid() = teacher_id);

-- 과제: 발송 교사 또는 수신 학생만 접근
create policy "assignments_select_owner" on public.assignments
  for select using (auth.uid() = teacher_id or auth.uid() = student_id);
create policy "assignments_insert_teacher" on public.assignments
  for insert with check (auth.uid() = teacher_id);
create policy "assignments_update_student" on public.assignments
  for update using (auth.uid() = student_id or auth.uid() = teacher_id);

-- 훈련 세션: 본인만
create policy "sessions_select_own" on public.training_sessions
  for select using (auth.uid() = student_id);
create policy "sessions_insert_own" on public.training_sessions
  for insert with check (auth.uid() = student_id);
create policy "sessions_update_own" on public.training_sessions
  for update using (auth.uid() = student_id);
