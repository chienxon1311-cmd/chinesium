// Sinh src/data/hsk.ts từ scripts/hsk/hsk*.txt
// Chạy: node --experimental-strip-types scripts/build-hsk.mjs
import { readFileSync, writeFileSync, readdirSync } from "node:fs";
import { pinyin } from "pinyin-pro";
import * as OpenCC from "opencc-js";
import { sentencePinyin as core } from "../src/lib/pinyin-core.ts";

const root = new URL("..", import.meta.url);
const toTrad = OpenCC.Converter({ from: "cn", to: "tw" });
const FIXES = JSON.parse(readFileSync(new URL("src/lib/pinyin-fixes.json", root), "utf8"));
const py = (t) => core(t, FIXES);
const POS = {
  n: "Danh từ", v: "Động từ", adj: "Tính từ", pr: "Đại từ", adv: "Phó từ", num: "Số từ", m: "Lượng từ",
  ph: "Cụm từ", conj: "Liên từ", prep: "Giới từ", part: "Trợ từ", int: "Thán từ", mv: "Động từ năng nguyện",
  nm: "Số lượng từ", prop: "Danh từ riêng", "v/prep": "Động từ / Giới từ", "v/n": "Động từ / Danh từ",
  "n/v": "Danh từ / Động từ", "mv/adj": "Động từ năng nguyện / Tính từ", "v/adj": "Động từ / Tính từ", "adj/v": "Tính từ / Động từ", "n/adj": "Danh từ / Tính từ",
  "m/n": "Lượng từ / Danh từ",
};
const norm = (s) => s.normalize("NFC").toLowerCase().replace(/[\s'’]/g, "");

const files = readdirSync(new URL("scripts/hsk/", root)).filter((f) => /^hsk\d\.txt$/.test(f)).sort();
const levels = [];
const words = [];
const warnings = [];
for (const f of files) {
  const level = Number(f.match(/\d/)[0]);
  const lessons = [];
  let cur = null;
  const src = readFileSync(new URL(`scripts/hsk/${f}`, root), "utf8");
  for (const raw of src.split("\n")) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const p = line.split("|");
    const kind = p[0];
    if (kind === "L") {
      cur = { n: Number(p[1]), titleZh: p[2], titleTrad: toTrad(p[2]), titleVi: p[3], topicVi: p[4], words: [], grammar: [], qa: [], dialogues: [] };
      lessons.push(cur);
    } else if (kind === "W") {
      const [, zh, wpy, pos, vi, exZh, exVi] = p;
      if (!exVi) throw new Error("Thiếu cột: " + line);
      if (!POS[pos] && !pos.split("/").every((x) => POS[x])) throw new Error("Từ loại sai: " + line);
      if (!POS[pos]) POS[pos] = pos.split("/").map((x) => POS[x]).join(" / ");
      const id = `h${level}-${String(cur.n).padStart(2, "0")}-${String(cur.words.length + 1).padStart(2, "0")}`;
      const auto = pinyin(zh, { toneType: "symbol" });
      if (norm(auto) !== norm(wpy)) warnings.push(`${id} ${zh}: "${wpy}" | máy: "${auto}"`);
      const parts = zh.split("…").filter(Boolean);
      if (!parts.every((p) => exZh.includes(p)) && !(zh === "一点儿" && exZh.includes("点儿"))) warnings.push(`${id} ví dụ thiếu từ ${zh}: ${exZh}`);
      words.push({
        id, topic: `hsk${level}-${cur.n}`, zh, zhTrad: toTrad(zh), py: wpy, pos: POS[pos], vi,
        ex: { zh: exZh, zhTrad: toTrad(exZh), py: py(exZh), vi: exVi },
      });
      cur.words.push(id);
    } else if (kind === "G") {
      const [, titleVi, explainVi, ex] = p;
      cur.grammar.push({
        titleVi, explainVi,
        examples: (ex ?? "").split(";").filter(Boolean).map((e) => {
          const [zh, vi] = e.split("="); if (!vi) throw new Error("Ví dụ ngữ pháp thiếu nghĩa: " + line);
          return { zh, vi };
        }),
      });
    } else if (kind === "Q") {
      const [, q, a, qVi, aVi] = p;
      cur.qa.push({ q, a, qVi, aVi });
    } else if (kind === "D") {
      const [, lines, questionVi, correct, w1, w2] = p;
      cur.dialogues.push({
        lines: lines.split("/").map((l) => {
          const m = l.match(/^([AB]):(.*)$/);
          if (!m) throw new Error("Lời thoại sai: " + l);
          return { who: m[1], zh: m[2] };
        }),
        questionVi, options: [correct, w1, w2], answer: 0,
      });
    } else throw new Error("Dòng lạ: " + line);
  }
  levels.push({ level, lessons });
}

// trùng từ giữa các bài/cấp
const seen = new Map();
for (const w of words) {
  if (seen.has(w.zh)) warnings.push(`Trùng: ${w.zh} (${seen.get(w.zh)} & ${w.id})`);
  seen.set(w.zh, w.id);
}

const out = `// FILE TỰ SINH bởi scripts/build-hsk.mjs — sửa dữ liệu trong scripts/hsk/*.txt
// Thứ tự bài và danh sách từ theo "Giáo trình chuẩn HSK"; câu ví dụ, giải thích và bài nghe do 中文小课堂 tự soạn.
import type { VocabWord } from "./vocab-types";
import type { HskLevelData } from "./hsk-types";

export const HSK_WORDS: VocabWord[] = ${JSON.stringify(words)};

export const HSK_LEVELS: HskLevelData[] = ${JSON.stringify(levels)};
`;
writeFileSync(new URL("src/data/hsk.ts", root), out);
writeFileSync(
  "/tmp/hsk-review.txt",
  words.map((w) => `${w.id}\t${w.ex.zh}\t${w.ex.py}`).join("\n") + "\n",
);
console.log(`Đã tạo ${levels.map((l) => `HSK${l.level}: ${l.lessons.length} bài`).join(", ")}; ${words.length} từ.`);
if (warnings.length) console.log("CẦN KIỂM TRA:\n" + warnings.join("\n"));
