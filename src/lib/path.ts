// Bản đồ bài học kiểu Duolingo: mỗi bài HSK là một "chặng", chia thành các nút nhỏ.
// - Nút từ vựng: ~6 từ mới, học qua câu mẫu + bài tập.
// - Nút luyện nghe: nghe từ, nghe câu, nghe hỏi–đáp, nghe hội thoại.
// - Nút luyện tập: điền từ, sắp xếp câu, ngữ pháp, dịch, hỏi–đáp.
// - Nút cuối: ôn cả bài (trộn tất cả các dạng).
import type { HskLesson } from "@/data/hsk-types";
import type { VocabWord } from "@/data/vocab-types";
import { getLevel, lessonKey, lessonWords } from "./hsk";
import type { AppState } from "./types";

export const GROUP_SIZE = 6;

export type PathNodeKind = "words" | "listen" | "practice" | "review";

export interface PathNode {
  key: string; // "L-N-p"
  level: number;
  n: number; // số bài
  part: number; // 0..; nút ôn = parts
  kind: PathNodeKind;
  index: number; // thứ tự trong cả cấp
  words: VocabWord[]; // từ của nút (nút ôn: cả bài)
  lessonKey: string;
  isLast: boolean;
}

export interface PathUnit {
  lesson: HskLesson;
  nodes: PathNode[];
}

export function nodeKey(level: number, n: number, part: number) {
  return `${level}-${n}-${part}`;
}

export function lessonNodes(level: number, lesson: HskLesson, startIndex = 0): PathNode[] {
  const words = lessonWords(lesson);
  // chia đều để nhóm cuối không quá ít từ
  const parts = Math.max(1, Math.round(words.length / GROUP_SIZE));
  const size = Math.ceil(words.length / parts);
  const nodes: PathNode[] = [];
  for (let p = 0; p < parts; p++) {
    const ws = words.slice(p * size, (p + 1) * size);
    if (!ws.length) continue;
    nodes.push({
      key: nodeKey(level, lesson.n, p),
      level,
      n: lesson.n,
      part: p,
      kind: "words",
      index: startIndex + nodes.length,
      words: ws,
      lessonKey: lessonKey(level, lesson.n),
      isLast: false,
    });
  }
  for (const kind of ["listen", "practice", "review"] as const) {
    nodes.push({
      key: nodeKey(level, lesson.n, nodes.length),
      level,
      n: lesson.n,
      part: nodes.length,
      kind,
      index: startIndex + nodes.length,
      words,
      lessonKey: lessonKey(level, lesson.n),
      isLast: kind === "review",
    });
  }
  return nodes;
}

export function levelUnits(level: number): PathUnit[] {
  const data = getLevel(level);
  if (!data) return [];
  let idx = 0;
  return data.lessons.map((lesson) => {
    const nodes = lessonNodes(level, lesson, idx);
    idx += nodes.length;
    return { lesson, nodes };
  });
}

export function findNode(level: number, n: number, part: number): PathNode | undefined {
  const lesson = getLevel(level)?.lessons.find((l) => l.n === n);
  if (!lesson) return undefined;
  return lessonNodes(level, lesson).find((x) => x.part === part);
}

/** Nút đã xong: đã làm xong nút, hoặc cả bài đã được đánh dấu học xong (cách học cũ) */
export function isNodeDone(state: Pick<AppState, "pathDone" | "lessonsDone">, node: Pick<PathNode, "key" | "lessonKey">) {
  return state.pathDone.includes(node.key) || state.lessonsDone.includes(node.lessonKey);
}

/** Số phần từ mới của một bài (để ghi "Phần 1/3") */
export function wordParts(nodes: PathNode[]) {
  return nodes.filter((x) => x.kind === "words").length;
}

/** Chỉ số nút "nên học tiếp" (nút chưa xong đầu tiên) trong cấp; -1 nếu đã xong hết */
export function currentIndex(state: Pick<AppState, "pathDone" | "lessonsDone">, units: PathUnit[]) {
  for (const u of units) for (const nd of u.nodes) if (!isNodeDone(state, nd)) return nd.index;
  return -1;
}

/** Cấp nên mở mặc định: cấp đã chọn, nếu chưa chọn thì cấp cao nhất đang học dở */
/** Cấp đã có tiến độ (đã xong ít nhất một phần) */
export function levelStarted(state: Pick<AppState, "pathDone" | "lessonsDone">, level: number) {
  return state.pathDone.some((k) => k.startsWith(`${level}-`)) || state.lessonsDone.some((k) => k.startsWith(`hsk${level}-`));
}

export function defaultLevel(state: Pick<AppState, "pathLevel" | "pathDone" | "lessonsDone">) {
  if (state.pathLevel >= 1 && state.pathLevel <= 6) return state.pathLevel;
  let lv = 1;
  const keys = [...state.pathDone, ...state.lessonsDone.filter((k) => k.startsWith("hsk")).map((k) => k.slice(3))];
  for (const k of keys) {
    const n = Number(k.split("-")[0]);
    if (n > lv && n <= 6) lv = n;
  }
  return lv;
}


