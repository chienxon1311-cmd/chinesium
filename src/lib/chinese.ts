// Xử lý chữ Hán: tạo Pinyin có dấu thanh điệu và chuyển giản thể ↔ phồn thể.
// Dùng thư viện chạy ngay trong trình duyệt (không cần AI) để kết quả ổn định, không bị "bịa".
import { sentencePinyin } from "./pinyin-core";
import FIXES from "./pinyin-fixes.json";
import * as OpenCC from "opencc-js";
import type { Script } from "./types";

// Giản thể (Đại lục) → Phồn thể (chuẩn Đài Loan, có chuyển cả cách dùng từ)
let s2t: ((s: string) => string) | null = null;
function toTraditional(text: string) {
  if (!s2t) s2t = OpenCC.Converter({ from: "cn", to: "tw" });
  return s2t(text);
}

export function convertScript(text: string, script: Script): string {
  if (!text) return text;
  return script === "traditional" ? toTraditional(text) : text;
}

/** Pinyin có dấu cho một câu tiếng Trung (giản thể). */
export function toPinyin(text: string): string {
  return sentencePinyin(text, FIXES as Record<string, string>);
}

const HAN_RE = /\p{Script=Han}/u;
export function hasChinese(text: string) {
  return HAN_RE.test(text);
}

/** Bỏ dấu câu/khoảng trắng để so sánh câu nói với đáp án */
export function normalizeZh(text: string) {
  return text.replace(/[\s，。？！、,.?!:;：；“”"'‘’（）()…—\-]/g, "");
}
