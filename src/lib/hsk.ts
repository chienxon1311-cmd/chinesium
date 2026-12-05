// Tiện ích cho phần Giáo trình HSK: tra bài, tạo bài luyện nghe
import { HSK_LEVELS } from "@/data/hsk";
import type { HskDialogue, HskLesson } from "@/data/hsk-types";
import type { VocabWord } from "@/data/vocab-types";
import { getWord } from "./learner";

export function getLevel(level: number) {
  return HSK_LEVELS.find((l) => l.level === level);
}

export function getLesson(level: number, n: number): HskLesson | undefined {
  return getLevel(level)?.lessons.find((l) => l.n === n);
}

export function lessonWords(lesson: HskLesson): VocabWord[] {
  return lesson.words.map(getWord).filter((w): w is VocabWord => !!w);
}

export function lessonKey(level: number, n: number) {
  return `hsk${level}-${n}`;
}

/* ---------------- Bài luyện nghe ---------------- */

export type ListeningType = "word" | "sentence" | "qa" | "dialogue";

export const LISTENING_TYPES: { type: ListeningType; titleVi: string; descVi: string; icon: string }[] = [
  { type: "word", titleVi: "Nghe từ, chọn nghĩa", descVi: "Nghe một từ, chọn nghĩa tiếng Việt đúng.", icon: "👂" },
  { type: "sentence", titleVi: "Nghe câu, chọn chữ", descVi: "Nghe một câu, chọn câu chữ Hán đúng.", icon: "📝" },
  { type: "qa", titleVi: "Nghe hỏi, chọn trả lời", descVi: "Nghe câu hỏi, chọn câu trả lời hợp lý.", icon: "💬" },
  { type: "dialogue", titleVi: "Nghe hội thoại ngắn", descVi: "Nghe hai người nói, trả lời câu hỏi.", icon: "🗣️" },
];

export interface ListeningItem {
  id: string;
  type: ListeningType;
  /** Những câu sẽ được đọc lên (hội thoại có nhiều câu, A/B đổi giọng) */
  audio: { zh: string; who?: "A" | "B" }[];
  promptVi: string;
  options: { text: string; isZh: boolean }[];
  answer: number;
  /** Hiện sau khi trả lời */
  reveal: { zh: string; vi?: string; who?: "A" | "B" }[];
  wordId?: string;
}

function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pickOthers<T>(pool: T[], exclude: (x: T) => boolean, n: number, rnd: () => number): T[] {
  return shuffle(
    pool.filter((x) => !exclude(x)),
    rnd,
  ).slice(0, n);
}

function withOptions(correct: string, wrong: string[], isZh: boolean, rnd: () => number) {
  const opts = shuffle([correct, ...wrong], rnd);
  return { options: opts.map((t) => ({ text: t, isZh })), answer: opts.indexOf(correct) };
}

/**
 * Tạo bộ câu luyện nghe cho một bài. Lấy câu sai (nhiễu) từ các bài khác cùng cấp để không quá dễ.
 * rnd: hàm ngẫu nhiên (gọi khi người dùng bấm Bắt đầu).
 */
export function buildListening(level: number, n: number, types: ListeningType[], count: number, rnd: () => number): ListeningItem[] {
  const lv = getLevel(level);
  const lesson = getLesson(level, n);
  if (!lv || !lesson) return [];
  const words = lessonWords(lesson);
  const levelWords = lv.lessons.flatMap(lessonWords);
  const sentences = words.map((w) => ({ zh: w.ex.zh, vi: w.ex.vi }));
  const levelSentences = levelWords.map((w) => ({ zh: w.ex.zh, vi: w.ex.vi }));
  const levelAnswers = lv.lessons.flatMap((l) => l.qa.map((q) => q.a));
  const items: ListeningItem[] = [];

  if (types.includes("word"))
    for (const w of words) {
      const wrong = pickOthers(levelWords, (x) => x.vi === w.vi || x.zh === w.zh, 3, rnd).map((x) => x.vi);
      items.push({
        id: `w-${w.id}`,
        type: "word",
        audio: [{ zh: w.zh }],
        promptVi: "Bạn vừa nghe từ nào? Chọn nghĩa đúng.",
        ...withOptions(w.vi, wrong, false, rnd),
        reveal: [{ zh: w.zh, vi: w.vi }],
        wordId: w.id,
      });
    }

  if (types.includes("sentence")) {
    const pool = [...sentences, ...lesson.qa.map((q) => ({ zh: q.q, vi: q.qVi }))];
    for (const [i, s] of pool.entries()) {
      const wrong = pickOthers(
        [...sentences, ...levelSentences],
        (x) => x.zh === s.zh,
        2,
        rnd,
      ).map((x) => x.zh);
      items.push({
        id: `s-${n}-${i}`,
        type: "sentence",
        audio: [{ zh: s.zh }],
        promptVi: "Bạn vừa nghe câu nào?",
        ...withOptions(s.zh, [...new Set(wrong)], true, rnd),
        reveal: [{ zh: s.zh, vi: s.vi }],
      });
    }
  }

  if (types.includes("qa"))
    for (const [i, q] of lesson.qa.entries()) {
      const wrong = pickOthers(levelAnswers, (x) => x === q.a, 2, rnd);
      items.push({
        id: `q-${n}-${i}`,
        type: "qa",
        audio: [{ zh: q.q }],
        promptVi: "Nghe câu hỏi. Câu trả lời nào phù hợp?",
        ...withOptions(q.a, wrong, true, rnd),
        reveal: [
          { zh: q.q, vi: q.qVi },
          { zh: q.a, vi: q.aVi },
        ],
      });
    }

  if (types.includes("dialogue"))
    for (const [i, d] of lesson.dialogues.entries()) items.push(dialogueItem(d, `d-${n}-${i}`, rnd));

  // trộn và lấy đủ số câu, giữ cân bằng các dạng
  const byType = types.map((t) => shuffle(items.filter((x) => x.type === t), rnd));
  const out: ListeningItem[] = [];
  let k = 0;
  while (out.length < count && byType.some((b) => b.length)) {
    const b = byType[k % byType.length];
    const x = b.shift();
    if (x) out.push(x);
    k++;
  }
  return out;
}

function dialogueItem(d: HskDialogue, id: string, rnd: () => number): ListeningItem {
  const correct = d.options[d.answer];
  return {
    id,
    type: "dialogue",
    audio: d.lines.map((l) => ({ zh: l.zh, who: l.who })),
    promptVi: d.questionVi,
    ...withOptions(
      correct,
      d.options.filter((_, i) => i !== d.answer),
      false,
      rnd,
    ),
    reveal: d.lines.map((l) => ({ zh: l.zh, who: l.who })),
  };
}
