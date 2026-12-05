// Sinh file src/data/vocab.ts từ scripts/vocab-source.txt
// - Chuyển phồn thể bằng OpenCC (chuẩn Đài Loan)
// - Tạo pinyin câu ví dụ bằng pinyin-pro, sau đó áp dụng bảng sửa tay (FIX) cho các chỗ đa âm
// - Báo những từ có pinyin viết tay khác với pinyin-pro để kiểm tra lại
// Chạy: node --experimental-strip-types scripts/build-vocab.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { pinyin } from "pinyin-pro";
import * as OpenCC from "opencc-js";
import { sentencePinyin as sentencePinyinCore } from "../src/lib/pinyin-core.ts";

const toTrad = OpenCC.Converter({ from: "cn", to: "tw" });
const root = new URL("..", import.meta.url);
const src = readFileSync(new URL("scripts/vocab-source.txt", root), "utf8");

// Sửa tay pinyin câu ví dụ (đã kiểm tra) — key: câu ví dụ, value: pinyin đúng
const FIX = JSON.parse(readFileSync(new URL("scripts/example-pinyin-fixes.json", root), "utf8"));

const FIXES = JSON.parse(readFileSync(new URL("src/lib/pinyin-fixes.json", root), "utf8"));
const sentencePinyin = (t) => sentencePinyinCore(t, FIXES);

const norm = (s) =>
  s
    .normalize("NFC")
    .toLowerCase()
    .replace(/[\s'’]/g, "");

const POS = {
  n: "Danh từ",
  v: "Động từ",
  adj: "Tính từ",
  pr: "Đại từ",
  adv: "Phó từ",
  num: "Số từ",
  m: "Lượng từ",
  ph: "Cụm từ",
  conj: "Liên từ",
  prep: "Giới từ",
};

const words = [];
const warnings = [];
const counters = {};
for (const line of src.split("\n")) {
  if (!line.trim() || line.startsWith("#")) continue;
  const [topic, zh, py, pos, vi, exZh, exVi] = line.split("|").map((s) => s.trim());
  if (!exVi) throw new Error("Thiếu cột: " + line);
  if (!POS[pos]) throw new Error("Từ loại sai: " + line);
  counters[topic] = (counters[topic] ?? 0) + 1;
  const id = `${topic}-${String(counters[topic]).padStart(2, "0")}`;
  const auto = pinyin(zh, { toneType: "symbol" });
  if (norm(auto) !== norm(py)) warnings.push(`TỪ ${zh}: viết tay "${py}" | pinyin-pro "${auto}"`);
  if (!exZh.includes(zh) && !(zh === "怎么卖" && exZh.includes("怎么卖")))
    warnings.push(`VÍ DỤ không chứa từ ${zh}: ${exZh}`);
  const exPyAuto = sentencePinyin(exZh);
  const exPy = FIX[exZh] ?? exPyAuto;
  words.push({
    id,
    topic,
    zh,
    zhTrad: toTrad(zh),
    py,
    pos: POS[pos],
    vi,
    ex: { zh: exZh, zhTrad: toTrad(exZh), py: exPy, vi: exVi },
  });
}

const ids = new Set();
const seen = new Map();
for (const w of words) {
  if (ids.has(w.id)) throw new Error("Trùng id " + w.id);
  ids.add(w.id);
  if (seen.has(w.zh)) warnings.push(`TRÙNG TỪ ${w.zh} (${seen.get(w.zh)} và ${w.topic})`);
  seen.set(w.zh, w.topic);
}

const header = `// FILE TỰ SINH bởi scripts/build-vocab.mjs — sửa dữ liệu trong scripts/vocab-source.txt
// Chữ Hán, pinyin và nghĩa đã được kiểm tra; phồn thể chuyển bằng OpenCC (chuẩn Đài Loan).
import type { VocabWord } from "./vocab-types";

export const VOCAB: VocabWord[] = `;
writeFileSync(new URL("src/data/vocab.ts", root), header + JSON.stringify(words, null, 2) + ";\n");

writeFileSync(
  new URL("scripts/example-pinyin-review.txt", root),
  words.map((w) => `${w.ex.zh}\t${w.ex.py}`).join("\n") + "\n",
);
console.log(`Đã tạo ${words.length} từ.`);
console.log(Object.entries(counters).map(([k, v]) => `${k}:${v}`).join("  "));
if (warnings.length) console.log("\nCẦN KIỂM TRA:\n" + warnings.join("\n"));
