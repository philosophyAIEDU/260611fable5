"use client";

import type { AnalysisRecord, Assignment, TrainingSession } from "./types";

// 브라우저 localStorage 기반 저장소.
// Supabase가 설정된 경우에도 클라이언트 캐시로 함께 사용된다.
const KEYS = {
  apiKey: "gemini_api_key",
  analyses: "tp_analyses",
  assignments: "tp_assignments",
  sessions: "tp_sessions",
} as const;

function read<T>(key: string, fallback: T): T {
  if (typeof window === "undefined") return fallback;
  try {
    const raw = window.localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(key, JSON.stringify(value));
}

// ---------- API 키 ----------
export function getApiKey(): string {
  if (typeof window === "undefined") return "";
  return window.localStorage.getItem(KEYS.apiKey) ?? "";
}

export function setApiKey(key: string) {
  if (typeof window === "undefined") return;
  if (key) window.localStorage.setItem(KEYS.apiKey, key);
  else window.localStorage.removeItem(KEYS.apiKey);
  window.dispatchEvent(new Event("tp-apikey-changed"));
}

// ---------- 분석 이력 ----------
export function getAnalyses(): AnalysisRecord[] {
  return read<AnalysisRecord[]>(KEYS.analyses, []);
}

export function saveAnalysis(record: AnalysisRecord) {
  const all = getAnalyses();
  all.unshift(record);
  write(KEYS.analyses, all);
}

export function getAnalysesByStudent(studentName: string): AnalysisRecord[] {
  return getAnalyses().filter((a) => a.studentName === studentName);
}

// ---------- 훈련 과제 ----------
export function getAssignments(studentName?: string): Assignment[] {
  const all = read<Assignment[]>(KEYS.assignments, []);
  return studentName ? all.filter((a) => a.studentName === studentName) : all;
}

export function saveAssignment(assignment: Assignment) {
  const all = read<Assignment[]>(KEYS.assignments, []);
  all.unshift(assignment);
  write(KEYS.assignments, all);
}

export function toggleAssignmentDone(id: string) {
  const all = read<Assignment[]>(KEYS.assignments, []);
  write(
    KEYS.assignments,
    all.map((a) => (a.id === id ? { ...a, done: !a.done } : a))
  );
}

// ---------- 훈련 세션 ----------
export function getSessions(): TrainingSession[] {
  return read<TrainingSession[]>(KEYS.sessions, []);
}

export function saveSession(session: TrainingSession) {
  const all = getSessions();
  const idx = all.findIndex((s) => s.id === session.id);
  if (idx >= 0) all[idx] = session;
  else all.unshift(session);
  write(KEYS.sessions, all);
}

export function newId(): string {
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}
