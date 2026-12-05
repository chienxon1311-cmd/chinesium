// Phân tích dữ liệu học tập để cá nhân hoá (chạy trên máy người học)
import { VOCAB } from "@/data/vocab";
import { HSK_WORDS } from "@/data/hsk";
import type { VocabWord } from "@/data/vocab-types";
import { isDue } from "./srs";
import type { Level } from "./tutor-contract";
import type { AppState, CriterionKey } from "./types";
import { normalizeZh } from "./chinese";

export const ALL_WORDS: VocabWord[] = [...VOCAB, ...HSK_WORDS];
const BY_ID = new Map(ALL_WORDS.map((w) => [w.id, w]));
export function getWord(id: string): VocabWord | undefined {
  return BY_ID.get(id);
}

export function countDue(state: AppState) {
  const now = Date.now();
  return Object.values(state.words).filter((w) => isDue(w, now)).length;
}

export function dueWordIds(state: AppState) {
  const now = Date.now();
  return Object.values(state.words)
    .filter((w) => isDue(w, now))
    .sort((a, b) => (a.status === "review" ? -1 : 0) - (b.status === "review" ? -1 : 0) || a.due - b.due)
    .map((w) => w.wordId);
}

/** Các lượt trả lời của người học trong N buổi gần nhất */
function recentLearnerTurns(state: AppState, max = 40) {
  const turns = state.sessions.flatMap((s) => s.turns.filter((t) => t.role === "learner"));
  return turns.slice(-max);
}

export function computeLevel(state: AppState): Level {
  if (state.settings.levelOverride) return state.settings.levelOverride as Level;
  const turns = recentLearnerTurns(state, 40).filter((t) => t.category && t.category !== "E");
  const all = state.sessions.reduce((n, s) => n + s.turns.filter((t) => t.role === "learner").length, 0);
  const known = Object.values(state.words).filter((w) => w.status === "known").length;
  if (turns.length < 12) return 1;
  const good = turns.filter((t) => t.category === "A" || t.category === "B").length / turns.length;
  if (all >= 60 && good >= 0.75 && known >= 40) return 3;
  if (good >= 0.65) return 2;
  return 1;
}

/** Từ cần ôn: ưu tiên "Cần ôn tập" → đến hạn → hay quên */
export function getWeakWords(state: AppState, limit = 8): VocabWord[] {
  const now = Date.now();
  return Object.values(state.words)
    .filter((p) => p.status === "review" || (p.status === "learning" && isDue(p, now)))
    .sort((a, b) => {
      const pa = a.status === "review" ? 0 : 1;
      const pb = b.status === "review" ? 0 : 1;
      if (pa !== pb) return pa - pb;
      return b.lapses - a.lapses || a.due - b.due;
    })
    .map((p) => BY_ID.get(p.wordId))
    .filter((w): w is VocabWord => !!w)
    .slice(0, limit);
}

export function getRecentMistakes(state: AppState, limit = 5) {
  return state.mistakes
    .filter((m) => !m.resolved && m.category !== "E")
    .slice(-limit)
    .map((m) => ({ original: m.original, correctedZh: m.correctedZh }));
}

const SINGLE_CONTENT = new Set(Array.from("茶水鱼菜饭药床门票鞋钱斤块辣甜饿渴贵忙累疼热冷远近深浅试买卖喝吃住叫岁家"));

const IDS_BY_ZH = new Map<string, string[]>();
for (const w of ALL_WORDS) IDS_BY_ZH.set(w.zh, [...(IDS_BY_ZH.get(w.zh) ?? []), w.id]);
const ZH_SORTED = [...IDS_BY_ZH.keys()].sort((a, b) => b.length - a.length);

/** Tìm các từ vựng trong thư viện xuất hiện trong câu người học nói (trả về mọi id có cùng chữ) */
export function findVocabInText(text: string): string[] {
  let rest = normalizeZh(text);
  if (!rest) return [];
  const found: string[] = [];
  // ưu tiên từ dài để tránh đếm "买" khi đã có "买菜"
  for (const zh of ZH_SORTED) {
    // bỏ qua các chữ đơn quá phổ biến (我, 你, 是…) để thống kê có ý nghĩa
    if (zh.length === 1 && !SINGLE_CONTENT.has(zh)) continue;
    if (rest.includes(zh)) {
      found.push(...IDS_BY_ZH.get(zh)!);
      rest = rest.split(zh).join("　");
    }
  }
  return found;
}

/** Từ vựng gợi ý cho chủ đề (dùng khi luyện nói theo tình huống) */
export function topicWords(topicId?: string) {
  return topicId ? VOCAB.filter((w) => w.topic === topicId) : [];
}

export function streakDays(activeDays: string[]): number {
  if (!activeDays.length) return 0;
  const set = new Set(activeDays);
  const d = new Date();
  const key = (x: Date) =>
    `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, "0")}-${String(x.getDate()).padStart(2, "0")}`;
  // nếu hôm nay chưa học thì tính chuỗi tới hôm qua
  if (!set.has(key(d))) d.setDate(d.getDate() - 1);
  let n = 0;
  while (set.has(key(d))) {
    n++;
    d.setDate(d.getDate() - 1);
  }
  return n;
}

export const CRITERIA_LABEL: Record<CriterionKey, string> = {
  understanding: "Khả năng hiểu câu hỏi",
  reflex: "Khả năng phản xạ",
  vocabulary: "Khả năng sử dụng từ vựng",
  sentence: "Khả năng đặt câu",
  grammar: "Độ chính xác ngữ pháp",
  maintain: "Khả năng duy trì hội thoại",
};

export const LEVEL_NAME: Record<Level, string> = {
  1: "Mới bắt đầu",
  2: "Sơ cấp",
  3: "Sơ cấp nâng cao",
};
