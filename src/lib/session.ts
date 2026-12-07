// Tạo chuỗi bước cho một lượt học kiểu Duolingo từ một nút trên bản đồ.
import type { HskGrammar } from "@/data/hsk-types";
import type { VocabWord } from "@/data/vocab-types";
import { getLesson, lessonWords } from "./hsk";
import type { PathNode } from "./path";
import { buildQuiz, clozeFor, grammarForWord, orderFor, shuffle, wordChoice, type Question } from "./quiz";

export type SessionStep =
  | { kind: "teach"; id: string; w: VocabWord; g?: HskGrammar }
  | { kind: "grammar"; id: string; g: HskGrammar }
  | { kind: "q"; id: string; q: Question };

const WORD_TYPES = ["listen", "zh2vi", "vi2zh"] as const;

export function buildSession(node: PathNode, redo: boolean, rnd: () => number = Math.random): SessionStep[] {
  const lesson = getLesson(node.level, node.n);
  if (!lesson) return [];
  const all = lessonWords(lesson);
  const pool = all.length >= 4 ? all : node.words;

  if (node.kind === "review") {
    const qs = buildQuiz(node.level, lesson, ["cloze", "order", "grammar", "listen", "translate", "qa", "zh2vi"], 14, rnd);
    return qs.map((q) => ({ kind: "q", id: q.id, q }));
  }

  const steps: SessionStep[] = [];
  const ws = node.words;
  // 1) học từng cặp từ: thẻ từ (có câu mẫu) → hỏi lại ngay
  for (let i = 0; i < ws.length; i += 2) {
    const pair = ws.slice(i, i + 2);
    if (!redo) for (const w of pair) steps.push({ kind: "teach", id: `teach:${w.id}`, w, g: grammarForWord(lesson, w) });
    pair.forEach((w, k) => {
      const t = WORD_TYPES[(i + k) % WORD_TYPES.length];
      const q = wordChoice(t, w, pool, rnd);
      steps.push({ kind: "q", id: q.id, q });
    });
  }
  // 2) dùng từ trong câu: điền từ vào câu mẫu
  for (const w of shuffle(ws, rnd)) {
    const q = clozeFor(w, pool, rnd);
    if (q) steps.push({ kind: "q", id: q.id, q });
  }
  // 3) ngữ pháp của phần này (chia đều các điểm ngữ pháp của bài cho các phần) + sắp xếp câu theo mẫu
  const parts = Math.max(1, Math.round(all.length / 6));
  const grammars = lesson.grammar.filter((_, gi) => gi % parts === node.part);
  for (const [gi, g] of grammars.entries()) {
    if (!redo) steps.push({ kind: "grammar", id: `grammar:${node.key}:${gi}`, g });
    const ex = g.examples[Math.floor(rnd() * g.examples.length)];
    const oq = ex && orderFor({ zh: ex.zh, vi: ex.vi, note: `Ngữ pháp: ${g.titleVi}` }, `order:${node.key}:g${gi}`, rnd);
    if (oq) steps.push({ kind: "q", id: oq.id, q: oq });
  }
  // 4) một câu sắp xếp từ câu mẫu của từ mới (nếu chưa có câu sắp xếp nào)
  if (!steps.some((s) => s.kind === "q" && s.q.kind === "order")) {
    for (const w of shuffle(ws, rnd)) {
      const oq = w.ex.zh ? orderFor({ zh: w.ex.zh, vi: w.ex.vi }, `order:${w.id}`, rnd) : null;
      if (oq) {
        steps.push({ kind: "q", id: oq.id, q: oq });
        break;
      }
    }
  }
  // 5) chọn pinyin cho 1 từ để luyện thanh điệu
  const pw = ws[Math.floor(rnd() * ws.length)];
  if (pw) {
    const q = wordChoice("pinyin", pw, pool, rnd);
    steps.push({ kind: "q", id: q.id, q });
  }
  return steps;
}

export const PRAISE = ["Tuyệt vời!", "Giỏi quá!", "Chính xác!", "Hay lắm!", "Đúng rồi!", "Xuất sắc!"];
export const COMFORT = ["Chưa đúng rồi", "Không sao, nhớ lại nhé", "Sai một chút thôi"];
