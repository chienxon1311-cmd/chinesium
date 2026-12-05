// Ôn tập lặp lại ngắt quãng (dựa trên SM-2, đơn giản hoá cho người mới học)
import type { WordProgress, WordStatus } from "./types";

const DAY = 24 * 60 * 60 * 1000;

export function newProgress(wordId: string, now = Date.now()): WordProgress {
  return {
    wordId,
    status: "new",
    ease: 2.3,
    interval: 0,
    due: now,
    reps: 0,
    lapses: 0,
    lastReviewed: 0,
    usedInSpeaking: 0,
    createdAt: now,
  };
}

/** Người học tự đánh giá: "remembered" = đã nhớ, "forgot" = chưa nhớ */
export function review(p: WordProgress, result: "remembered" | "forgot", now = Date.now()): WordProgress {
  const next = { ...p, lastReviewed: now };
  if (result === "forgot") {
    next.reps = 0;
    next.lapses = p.lapses + 1;
    next.ease = Math.max(1.3, p.ease - 0.2);
    next.interval = 0;
    next.due = now + 10 * 60 * 1000; // ôn lại sau 10 phút
    next.status = p.status === "new" ? "learning" : "review";
    return next;
  }
  next.reps = p.reps + 1;
  if (next.reps === 1) next.interval = 1;
  else if (next.reps === 2) next.interval = 3;
  else next.interval = Math.round(p.interval * p.ease);
  next.ease = Math.min(2.8, p.ease + 0.05);
  next.due = startOfDay(now) + next.interval * DAY;
  next.status = statusFor(next);
  return next;
}

/** Ghi nhận người học tự dùng được từ khi luyện nói → coi như một lần nhớ đúng nhẹ */
export function markUsedInSpeaking(p: WordProgress, now = Date.now()): WordProgress {
  const isDue = p.due <= now;
  const updated = isDue && p.status !== "new" ? review(p, "remembered", now) : { ...p };
  updated.usedInSpeaking = p.usedInSpeaking + 1;
  if (updated.status === "new") updated.status = "learning";
  return updated;
}

/** Từ bị phát hiện dùng sai / quên trong hội thoại → đưa vào danh sách cần ôn */
export function markWeak(p: WordProgress, now = Date.now()): WordProgress {
  return { ...p, status: "review", reps: 0, due: now, lapses: p.lapses + 1, ease: Math.max(1.3, p.ease - 0.15) };
}

function statusFor(p: WordProgress): WordStatus {
  if (p.reps >= 3 && p.interval >= 7) return "known";
  return "learning";
}

export function isDue(p: WordProgress, now = Date.now()) {
  return p.status !== "new" && p.due <= endOfDay(now);
}

export function startOfDay(t: number) {
  const d = new Date(t);
  d.setHours(0, 0, 0, 0);
  return d.getTime();
}
export function endOfDay(t: number) {
  return startOfDay(t) + DAY - 1;
}

export function dayKey(t = Date.now()) {
  const d = new Date(t);
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

export const STATUS_LABEL: Record<WordStatus, string> = {
  new: "Mới học",
  learning: "Đang ghi nhớ",
  known: "Đã nhớ",
  review: "Cần ôn tập",
};
