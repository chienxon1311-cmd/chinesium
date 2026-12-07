// Tạo bài trắc nghiệm / luyện tập từ dữ liệu một bài HSK.
// Mọi câu hỏi lấy từ câu ví dụ, mẫu ngữ pháp, hỏi–đáp của chính bài (và câu nhiễu từ bài khác cùng cấp).
import type { HskGrammar, HskLesson } from "@/data/hsk-types";
import type { VocabWord } from "@/data/vocab-types";
import { getLevel, lessonWords } from "./hsk";
import { ALL_WORDS } from "./learner";

export type QuizType = "listen" | "zh2vi" | "vi2zh" | "pinyin" | "cloze" | "order" | "grammar" | "translate" | "qa";

export const QUIZ_TYPES: { type: QuizType; titleVi: string; descVi: string; icon: string }[] = [
  { type: "cloze", titleVi: "Điền từ vào câu", descVi: "Câu ví dụ bị che một từ, chọn từ đúng.", icon: "🧩" },
  { type: "order", titleVi: "Sắp xếp thành câu", descVi: "Chạm các mảnh theo đúng thứ tự câu.", icon: "🔀" },
  { type: "grammar", titleVi: "Chọn câu đúng ngữ pháp", descVi: "Một câu đúng, các câu kia sai trật tự từ.", icon: "✅" },
  { type: "translate", titleVi: "Dịch câu Việt → Trung", descVi: "Đọc câu tiếng Việt, chọn câu tiếng Trung.", icon: "🔁" },
  { type: "qa", titleVi: "Hỏi – đáp", descVi: "Chọn câu trả lời hợp với câu hỏi.", icon: "💬" },
  { type: "listen", titleVi: "Nghe chọn chữ", descVi: "Nghe đọc một từ, chọn chữ Hán đúng.", icon: "👂" },
  { type: "zh2vi", titleVi: "Chữ Hán → nghĩa", descVi: "Nhìn từ, chọn nghĩa tiếng Việt.", icon: "👀" },
  { type: "vi2zh", titleVi: "Nghĩa → chữ Hán", descVi: "Đọc nghĩa, chọn đúng chữ Hán.", icon: "✍️" },
  { type: "pinyin", titleVi: "Chọn pinyin đúng", descVi: "Nhìn chữ, chọn cách đọc đúng thanh điệu.", icon: "🔤" },
];

export interface ChoiceQuestion {
  kind: "choice";
  id: string;
  type: QuizType;
  promptVi: string;
  /** Câu/chữ hiển thị lớn (có thể có chỗ trống ＿＿). audio: chỉ phát âm, không hiện chữ */
  stem?: { text: string; isZh: boolean; hint?: string; audio?: boolean };
  options: { text: string; isZh: boolean }[];
  answer: number;
  explain: { zh?: string; vi?: string; noteVi?: string };
  wordId?: string;
  /** Câu nghe: các câu sẽ đọc lên (hội thoại A/B), câu hỏi nằm ở promptVi */
  audio?: { zh: string; who?: "A" | "B" }[];
}

export interface OrderQuestion {
  kind: "order";
  id: string;
  type: "order";
  promptVi: string;
  hintVi: string;
  pieces: string[]; // đã xáo trộn
  answer: string; // câu đúng (không có dấu câu cuối)
  ending: string; // dấu câu cuối
  explain: { zh: string; vi: string; noteVi?: string };
}

export type Question = ChoiceQuestion | OrderQuestion;

/* ---------- tiện ích ---------- */

export function shuffle<T>(arr: T[], rnd: () => number): T[] {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function pick<T>(pool: T[], n: number, rnd: () => number, exclude: (x: T) => boolean = () => false): T[] {
  return shuffle(
    pool.filter((x) => !exclude(x)),
    rnd,
  ).slice(0, n);
}

function choice(correct: string, wrong: string[], rnd: () => number) {
  const uniq = [...new Set(wrong.filter((w) => w && w !== correct))].slice(0, 3);
  const opts = shuffle([correct, ...uniq], rnd);
  return { opts, answer: opts.indexOf(correct) };
}

const PUNCT = /[，。！？、：；“”"（）,.!?…]/;
const DICT = new Set(ALL_WORDS.map((w) => w.zh).filter((z) => z.length > 1 && z.length <= 5));

/** Tách câu thành các mảnh có nghĩa (khớp từ dài nhất trong kho từ). */
export function segment(sentence: string): string[] {
  const out: string[] = [];
  const chars = [...sentence];
  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    if (PUNCT.test(c) || c === " ") {
      if (out.length && c !== " ") out[out.length - 1] += c;
      i++;
      continue;
    }
    let len = 0;
    for (let k = Math.min(5, chars.length - i); k >= 2; k--) {
      if (DICT.has(chars.slice(i, i + k).join(""))) {
        len = k;
        break;
      }
    }
    if (!len) {
      // chữ số / chữ Latin liền nhau giữ chung
      len = 1;
      if (/[0-9A-Za-z]/.test(c)) while (i + len < chars.length && /[0-9A-Za-z]/.test(chars[i + len])) len++;
    }
    out.push(chars.slice(i, i + len).join(""));
    i += len;
  }
  return out;
}

/** Gộp thành 3–6 mảnh để sắp xếp vừa sức (gộp hư từ một chữ vào mảnh bên cạnh) */
function chunksForOrder(sentence: string): string[] | null {
  const core = sentence.replace(/[。！？!?.]$/, "");
  if (/[，,；;]/.test(core)) {
    // câu có dấu phẩy: tách theo vế trước, rồi tách tiếp vế dài
    const parts = core.split(/(?<=[，,；;])/);
    if (parts.length > 4) return null;
  }
  let segs = segment(core).filter(Boolean);
  const GLUE = new Set(["的", "了", "吗", "呢", "吧", "着", "过", "们", "得", "地", "啊", "呀"]);
  const merged: string[] = [];
  for (const s of segs) {
    if (merged.length && (GLUE.has(s) || /^[，,；;]$/.test(s))) merged[merged.length - 1] += s;
    else merged.push(s);
  }
  segs = merged;
  while (segs.length > 6) {
    // gộp cặp ngắn nhất
    let best = 0;
    for (let k = 1; k < segs.length - 1; k++) if (segs[k].length + segs[k + 1].length < segs[best].length + segs[best + 1].length) best = k;
    segs = [...segs.slice(0, best), segs[best] + segs[best + 1], ...segs.slice(best + 2)];
  }
  if (segs.length < 3) return null;
  return segs;
}

/** Tạo câu sai trật tự: đổi chỗ hai mảnh cạnh nhau */
function scrambled(sentence: string, rnd: () => number, n: number): string[] {
  const end = sentence.match(/[。！？!?.]$/)?.[0] ?? "";
  const segs = chunksForOrder(sentence);
  if (!segs) return [];
  const res = new Set<string>();
  for (let tries = 0; tries < 20 && res.size < n; tries++) {
    const k = Math.floor(rnd() * (segs.length - 1));
    const s = [...segs];
    [s[k], s[k + 1]] = [s[k + 1], s[k]];
    const t = s.join("") + end;
    if (t !== sentence) res.add(t);
  }
  return [...res];
}

interface Sent {
  zh: string;
  vi: string;
  note?: string;
}

/** Tất cả câu mẫu của bài: ví dụ của từ, ví dụ ngữ pháp, hỏi–đáp */
export function lessonSentences(lesson: HskLesson): Sent[] {
  const words = lessonWords(lesson);
  return [
    ...lesson.grammar.flatMap((g) => g.examples.map((e) => ({ zh: e.zh, vi: e.vi, note: `Ngữ pháp: ${g.titleVi}` }))),
    ...words.filter((w) => w.ex.zh).map((w) => ({ zh: w.ex.zh, vi: w.ex.vi, note: `Từ: ${w.zh} (${w.py}) – ${w.vi}` })),
    ...lesson.qa.flatMap((q) => [
      { zh: q.q, vi: q.qVi },
      { zh: q.a, vi: q.aVi },
    ]),
  ].filter((s) => s.zh && s.vi && [...s.zh].length >= 4 && [...s.zh].length <= 22);
}

/** Ngữ pháp có liên quan tới một từ (ví dụ ngữ pháp chứa từ đó) */
export function grammarForWord(lesson: HskLesson, w: VocabWord): HskGrammar | undefined {
  return lesson.grammar.find((g) => g.titleVi.includes(w.zh) || g.examples.some((e) => e.zh.includes(w.zh)));
}

/* ---------- từng dạng câu hỏi ---------- */

export function clozeFor(w: VocabWord, pool: VocabWord[], rnd: () => number, sentence?: Sent): ChoiceQuestion | null {
  const s = sentence ?? (w.ex.zh ? { zh: w.ex.zh, vi: w.ex.vi } : null);
  if (!s || !s.zh.includes(w.zh)) return null;
  const stem = s.zh.replace(w.zh, "＿＿");
  // câu nhiễu: từ cùng bài, ưu tiên cùng độ dài & không có sẵn trong câu
  const cands = pool.filter((x) => x.zh !== w.zh && !s.zh.includes(x.zh));
  const same = cands.filter((x) => [...x.zh].length === [...w.zh].length);
  const wrong = [...pick(same, 3, rnd), ...pick(cands, 3, rnd)].map((x) => x.zh);
  const { opts, answer } = choice(w.zh, wrong, rnd);
  if (opts.length < 3) return null;
  return {
    kind: "choice",
    id: `cloze:${w.id}`,
    type: "cloze",
    promptVi: "Chọn từ điền vào chỗ trống:",
    stem: { text: stem, isZh: true, hint: s.vi },
    options: opts.map((t) => ({ text: t, isZh: true })),
    answer,
    explain: { zh: s.zh, vi: s.vi, noteVi: `${w.zh} (${w.py}): ${w.vi}` },
    wordId: w.id,
  };
}

export function orderFor(s: Sent, id: string, rnd: () => number): OrderQuestion | null {
  const segs = chunksForOrder(s.zh);
  if (!segs) return null;
  const ending = s.zh.match(/[。！？!?.]$/)?.[0] ?? "";
  let pieces = shuffle(segs, rnd);
  for (let t = 0; t < 5 && pieces.join("") === segs.join(""); t++) pieces = shuffle(segs, rnd);
  return {
    kind: "order",
    id,
    type: "order",
    promptVi: "Sắp xếp các mảnh thành câu đúng:",
    hintVi: s.vi,
    pieces,
    answer: segs.join(""),
    ending,
    explain: { zh: s.zh, vi: s.vi, noteVi: s.note },
  };
}

function grammarChoice(s: Sent, id: string, rnd: () => number): ChoiceQuestion | null {
  const wrong = scrambled(s.zh, rnd, 3);
  if (wrong.length < 2) return null;
  const { opts, answer } = choice(s.zh, wrong, rnd);
  return {
    kind: "choice",
    id,
    type: "grammar",
    promptVi: "Câu nào đúng trật tự / ngữ pháp?",
    stem: { text: s.vi, isZh: false },
    options: opts.map((t) => ({ text: t, isZh: true })),
    answer,
    explain: { zh: s.zh, vi: s.vi, noteVi: s.note },
  };
}

/** Câu hỏi về một từ: nghe chọn chữ, chữ → nghĩa, nghĩa → chữ, chọn pinyin */
export function wordChoice(
  type: "listen" | "zh2vi" | "vi2zh" | "pinyin",
  w: VocabWord,
  pool: VocabWord[],
  rnd: () => number,
): ChoiceQuestion {
  const base = { kind: "choice" as const, id: `${type}:${w.id}`, type, wordId: w.id, explain: { zh: w.ex.zh, vi: w.ex.vi, noteVi: `${w.zh} (${w.py}): ${w.vi}` } };
  if (type === "listen") {
    const { opts, answer } = choice(w.zh, pick(pool, 3, rnd, (x) => x.zh === w.zh || x.py === w.py).map((x) => x.zh), rnd);
    return { ...base, promptVi: "Nghe và chọn từ đúng", stem: { text: w.zh, isZh: true, audio: true }, options: opts.map((t) => ({ text: t, isZh: true })), answer };
  }
  if (type === "zh2vi") {
    const { opts, answer } = choice(w.vi, pick(pool, 3, rnd, (x) => x.vi === w.vi).map((x) => x.vi), rnd);
    return { ...base, promptVi: "Từ này nghĩa là gì?", stem: { text: w.zh, isZh: true }, options: opts.map((t) => ({ text: t, isZh: false })), answer };
  }
  if (type === "vi2zh") {
    const { opts, answer } = choice(w.zh, pick(pool, 3, rnd, (x) => x.zh === w.zh).map((x) => x.zh), rnd);
    return { ...base, promptVi: "Chữ Hán nào có nghĩa này?", stem: { text: w.vi, isZh: false }, options: opts.map((t) => ({ text: t, isZh: true })), answer };
  }
  const sameLen = pool.filter((x) => x.py !== w.py && x.py.split(" ").length === w.py.split(" ").length);
  const wrong = [...pick(sameLen, 3, rnd), ...pick(pool, 3, rnd, (x) => x.py === w.py)].map((x) => x.py);
  const { opts, answer } = choice(w.py, wrong, rnd);
  return { ...base, explain: { ...base.explain, noteVi: `${w.zh} đọc là ${w.py}` }, promptVi: "Từ này đọc là gì?", stem: { text: w.zh, isZh: true, hint: w.vi }, options: opts.map((t) => ({ text: t, isZh: false })), answer };
}

/* ---------- tạo bộ đề ---------- */

export function buildQuiz(level: number, lesson: HskLesson, types: QuizType[], count: number, rnd: () => number): Question[] {
  const words = lessonWords(lesson);
  const levelLessons = getLevel(level)?.lessons ?? [];
  const otherWords = levelLessons.filter((l) => l.n !== lesson.n).flatMap(lessonWords);
  const pool = words.length >= 4 ? words : [...words, ...otherWords];
  const sents = lessonSentences(lesson);
  const grammarSents = sents.filter((s) => s.note?.startsWith("Ngữ pháp"));
  const otherSents = levelLessons.filter((l) => l.n !== lesson.n).flatMap(lessonSentences);
  const otherAnswers = levelLessons.filter((l) => l.n !== lesson.n).flatMap((l) => l.qa.map((q) => q.a));

  const byType: Record<QuizType, () => Question[]> = {
    listen: () => shuffle(words, rnd).map((w) => wordChoice("listen", w, pool, rnd)),
    zh2vi: () =>
      shuffle(words, rnd).map((w) => {
        const { opts, answer } = choice(w.vi, pick(pool, 3, rnd, (x) => x.vi === w.vi).map((x) => x.vi), rnd);
        return {
          kind: "choice",
          id: `zh2vi:${w.id}`,
          type: "zh2vi",
          promptVi: "Từ này nghĩa là gì?",
          stem: { text: w.zh, isZh: true },
          options: opts.map((t) => ({ text: t, isZh: false })),
          answer,
          explain: { zh: w.ex.zh, vi: w.ex.vi, noteVi: `${w.zh} (${w.py}): ${w.vi}` },
          wordId: w.id,
        } satisfies ChoiceQuestion;
      }),
    vi2zh: () =>
      shuffle(words, rnd).map((w) => {
        const { opts, answer } = choice(w.zh, pick(pool, 3, rnd, (x) => x.zh === w.zh).map((x) => x.zh), rnd);
        return {
          kind: "choice",
          id: `vi2zh:${w.id}`,
          type: "vi2zh",
          promptVi: "Chữ Hán nào có nghĩa này?",
          stem: { text: w.vi, isZh: false },
          options: opts.map((t) => ({ text: t, isZh: true })),
          answer,
          explain: { zh: w.ex.zh, vi: w.ex.vi, noteVi: `${w.zh} (${w.py}): ${w.vi}` },
          wordId: w.id,
        } satisfies ChoiceQuestion;
      }),
    pinyin: () =>
      shuffle(words, rnd).map((w) => {
        const sameLen = pool.filter((x) => x.py !== w.py && x.py.split(" ").length === w.py.split(" ").length);
        const wrong = [...pick(sameLen, 3, rnd), ...pick(pool, 3, rnd, (x) => x.py === w.py)].map((x) => x.py);
        const { opts, answer } = choice(w.py, wrong, rnd);
        return {
          kind: "choice",
          id: `pinyin:${w.id}`,
          type: "pinyin",
          promptVi: "Từ này đọc là gì?",
          stem: { text: w.zh, isZh: true, hint: w.vi },
          options: opts.map((t) => ({ text: t, isZh: false })),
          answer,
          explain: { zh: w.ex.zh, vi: w.ex.vi, noteVi: `${w.zh} đọc là ${w.py}` },
          wordId: w.id,
        } satisfies ChoiceQuestion;
      }),
    cloze: () =>
      shuffle(words, rnd)
        .map((w) => clozeFor(w, pool, rnd))
        .filter((q): q is ChoiceQuestion => !!q),
    order: () =>
      shuffle(sents, rnd)
        .map((s, i) => orderFor(s, `order:${lesson.n}:${i}`, rnd))
        .filter((q): q is OrderQuestion => !!q),
    grammar: () =>
      shuffle(grammarSents.length >= 3 ? grammarSents : sents, rnd)
        .map((s, i) => grammarChoice(s, `grammar:${lesson.n}:${i}`, rnd))
        .filter((q): q is ChoiceQuestion => !!q),
    translate: () =>
      shuffle(sents, rnd).map((s, i) => {
        const len = [...s.zh].length;
        const near = otherSents.filter((o) => Math.abs([...o.zh].length - len) <= 4);
        const { opts, answer } = choice(s.zh, pick(near.length >= 3 ? near : otherSents, 3, rnd).map((o) => o.zh), rnd);
        return {
          kind: "choice",
          id: `translate:${lesson.n}:${i}`,
          type: "translate",
          promptVi: "Câu tiếng Trung nào có nghĩa này?",
          stem: { text: s.vi, isZh: false },
          options: opts.map((t) => ({ text: t, isZh: true })),
          answer,
          explain: { zh: s.zh, vi: s.vi, noteVi: s.note },
        } satisfies ChoiceQuestion;
      }),
    qa: () =>
      shuffle(lesson.qa, rnd).map((q, i) => {
        const { opts, answer } = choice(q.a, pick(otherAnswers, 3, rnd), rnd);
        return {
          kind: "choice",
          id: `qa:${lesson.n}:${i}`,
          type: "qa",
          promptVi: "Chọn câu trả lời phù hợp:",
          stem: { text: q.q, isZh: true, hint: q.qVi },
          options: opts.map((t) => ({ text: t, isZh: true })),
          answer,
          explain: { zh: q.a, vi: q.aVi },
        } satisfies ChoiceQuestion;
      }),
  };

  // trộn đều các dạng đã chọn
  const buckets = types.map((t) => byType[t]()).filter((b) => b.length);
  const out: Question[] = [];
  let k = 0;
  while (out.length < count && buckets.some((b) => b.length)) {
    const b = buckets[k % buckets.length];
    const q = b.shift();
    if (q && !out.some((o) => o.id === q.id)) out.push(q);
    k++;
  }
  return out;
}
