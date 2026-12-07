"use client";
// Lưu trữ dữ liệu học tập ngay trên điện thoại (localStorage).
// Toàn bộ thao tác đọc/ghi dữ liệu đi qua file này, nên sau này có thể thay bằng Supabase
// mà không phải sửa các trang.
import { useSyncExternalStore } from "react";
import type { AppState, Mistake, SentenceResult, Settings, SpeakingSession, WordProgress } from "./types";
import { dayKey, markUsedInSpeaking, markWeak, newProgress, review } from "./srs";

const KEY = "zwxkt-state-v1";

export const DEFAULT_SETTINGS: Settings = {
  learnerName: "",
  addressVi: "bạn",
  levelOverride: 0,
  script: "simplified",
  rate: "slow",
  showPinyin: true,
  showVietnamese: true,
  autoListen: true,
  privacyAcknowledged: false,
  dailyGoal: 2,
  sfx: true,
};

export function defaultState(): AppState {
  return {
    version: 1,
    settings: { ...DEFAULT_SETTINGS },
    words: {},
    mistakes: [],
    sessions: [],
    sentenceResults: [],
    activeDays: [],
    lessonsDone: [],
    doneDays: {},
    pathDone: [],
    pathLevel: 0,
  };
}

const SERVER_STATE = defaultState();
let state: AppState = SERVER_STATE;
let loaded = false;
let storageOk = true;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<AppState>;
      state = {
        ...defaultState(),
        ...parsed,
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings ?? {}) },
      };
      // bản cũ tính mục tiêu bằng XP (10–50) → đổi sang số phần học
      if (state.settings.dailyGoal > 10) state.settings.dailyGoal = 2;
    } else {
      state = defaultState();
    }
  } catch {
    storageOk = false;
    state = defaultState();
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
    storageOk = true;
  } catch {
    storageOk = false;
  }
}

function setState(updater: (s: AppState) => AppState) {
  load();
  state = updater(state);
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  load();
  listeners.add(l);
  // đồng bộ khi mở nhiều tab
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      l();
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

function getSnapshot() {
  load();
  return state;
}

export function useAppState(): AppState {
  return useSyncExternalStore(subscribe, getSnapshot, () => SERVER_STATE);
}

/** true sau khi đã đọc dữ liệu thật từ máy (tránh hiển thị số 0 giả trong lúc tải) */
export function useHydrated(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}

export function getState() {
  load();
  return state;
}

export function isStorageWorking() {
  return storageOk;
}

// ---------- Hành động ----------

function touchToday(s: AppState): AppState {
  const today = dayKey();
  if (s.activeDays.includes(today)) return s;
  return { ...s, activeDays: [...s.activeDays, today].slice(-400) };
}

export function updateSettings(patch: Partial<Settings>) {
  setState((s) => ({ ...s, settings: { ...s.settings, ...patch } }));
}

export function seeWord(wordId: string) {
  setState((s) => {
    if (s.words[wordId]) return s;
    return touchToday({ ...s, words: { ...s.words, [wordId]: newProgress(wordId) } });
  });
}

export function rateWord(wordId: string, result: "remembered" | "forgot") {
  setState((s) => {
    const cur = s.words[wordId] ?? newProgress(wordId);
    return touchToday({ ...s, words: { ...s.words, [wordId]: review(cur, result) } });
  });
}

export function recordWordsUsed(wordIds: string[]) {
  if (!wordIds.length) return;
  setState((s) => {
    const words = { ...s.words };
    for (const id of wordIds) words[id] = markUsedInSpeaking(words[id] ?? newProgress(id));
    return { ...s, words };
  });
}

export function recordWeakWords(wordIds: string[]) {
  if (!wordIds.length) return;
  setState((s) => {
    const words = { ...s.words };
    for (const id of wordIds) words[id] = markWeak(words[id] ?? newProgress(id));
    return { ...s, words };
  });
}

export function addMistake(m: Omit<Mistake, "id" | "at" | "resolved">) {
  setState((s) => ({
    ...s,
    mistakes: [...s.mistakes, { ...m, id: uid(), at: Date.now(), resolved: false }].slice(-300),
  }));
}

export function resolveMistake(id: string) {
  setState((s) => ({ ...s, mistakes: s.mistakes.map((m) => (m.id === id ? { ...m, resolved: true } : m)) }));
}

export function saveSession(session: SpeakingSession) {
  setState((s) => {
    const others = s.sessions.filter((x) => x.id !== session.id);
    return touchToday({ ...s, sessions: [...others, session].slice(-100) });
  });
}

export function addSentenceResult(r: Omit<SentenceResult, "at"> & { at?: number }) {
  const full: SentenceResult = { ...r, at: r.at ?? Date.now() };
  setState((s) => touchToday({ ...s, sentenceResults: [...s.sentenceResults, full].slice(-1000) }));
}

export function markLessonDone(lessonId: string) {
  setState((s) => (s.lessonsDone.includes(lessonId) ? s : { ...s, lessonsDone: [...s.lessonsDone, lessonId] }));
}

/** Hoàn thành một nút trên bản đồ: đếm số phần học trong ngày; nếu là nút cuối của bài thì đánh dấu xong bài */
export function completePathNode(nodeKey: string, lessonDoneKey?: string) {
  setState((s) => {
    const today = dayKey();
    const doneDays: Record<string, number> = {};
    // chỉ giữ 120 ngày gần nhất
    for (const k of Object.keys(s.doneDays ?? {}).sort().slice(-119)) doneDays[k] = s.doneDays[k];
    doneDays[today] = (doneDays[today] ?? 0) + 1;
    const pathDone = s.pathDone.includes(nodeKey) ? s.pathDone : [...s.pathDone, nodeKey];
    const lessonsDone =
      lessonDoneKey && !s.lessonsDone.includes(lessonDoneKey) ? [...s.lessonsDone, lessonDoneKey] : s.lessonsDone;
    return touchToday({ ...s, doneDays, pathDone, lessonsDone });
  });
}

export function setPathLevel(level: number) {
  setState((s) => ({ ...s, pathLevel: level }));
}

export function resetAll() {
  setState(() => ({ ...defaultState(), settings: { ...getState().settings } }));
}

export function exportData(): string {
  return JSON.stringify(getState(), null, 2);
}

export function importData(json: string): boolean {
  try {
    const parsed = JSON.parse(json) as AppState;
    if (parsed?.version !== 1 || typeof parsed.words !== "object") return false;
    setState(() => ({ ...defaultState(), ...parsed, settings: { ...DEFAULT_SETTINGS, ...parsed.settings } }));
    return true;
  } catch {
    return false;
  }
}

export function uid() {
  return Math.random().toString(36).slice(2, 10) + Date.now().toString(36);
}

export type { WordProgress };
