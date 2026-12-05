// Tạo pinyin cho câu tiếng Trung (giản thể).
// pinyin-pro cho kết quả từng chữ; sau đó sửa thanh nhẹ và âm "nhi hoá" (儿) theo bảng từ.
import { pinyin } from "pinyin-pro";

const PUNCT: Record<string, string> = {
  "，": ",",
  "。": ".",
  "？": "?",
  "！": "!",
  "：": ":",
  "；": ";",
  "、": ",",
  "（": "(",
  "）": ")",
  "“": "“",
  "”": "”",
};

const HAN = /\p{Script=Han}/u;

export function sentencePinyin(text: string, fixes: Record<string, string>): string {
  if (!text) return "";
  const chars = Array.from(text);
  const syl = pinyin(text, { toneType: "symbol", type: "array" }) as string[];
  if (syl.length !== chars.length) {
    // không thẳng hàng được → trả kết quả thô
    return syl.join(" ");
  }
  const slots = [...syl];
  // Áp dụng bảng sửa, ưu tiên từ dài
  const words = Object.keys(fixes).sort((a, b) => b.length - a.length);
  const locked = new Array(chars.length).fill(false);
  for (const w of words) {
    const wc = Array.from(w);
    const parts = fixes[w].split(" ");
    let from = 0;
    while (true) {
      const idx = indexOfSeq(chars, wc, from);
      if (idx < 0) break;
      from = idx + 1;
      if (locked.slice(idx, idx + wc.length).some(Boolean)) continue;
      for (let k = 0; k < wc.length; k++) {
        slots[idx + k] = k < parts.length ? parts[k] : ""; // 儿 bị gộp vào âm trước
        locked[idx + k] = true;
      }
    }
  }
  // 得 làm trợ từ bổ ngữ (说得很好, 跑得快…) đọc nhẹ "de"
  for (let i = 1; i < chars.length - 1; i++) {
    if (
      chars[i] === "得" &&
      !locked[i] &&
      HAN.test(chars[i - 1]) &&
      !/[我你他她它们谁也还就都不没]/.test(chars[i - 1]) &&
      !/[到了]/.test(chars[i + 1])
    ) {
      slots[i] = "de";
    }
  }
  // 儿 đơn lẻ sau 哪/这/那 chưa có trong bảng
  for (let i = 1; i < chars.length; i++) {
    if (chars[i] === "儿" && !locked[i] && /[哪这那]/.test(chars[i - 1])) {
      slots[i - 1] += "r";
      slots[i] = "";
    }
  }
  // Ghép: chữ Hán cách nhau bằng dấu cách, ký tự khác (số, chữ Latinh) giữ liền
  let out = "";
  let prevWasWord = false;
  for (let i = 0; i < chars.length; i++) {
    const c = chars[i];
    const s = slots[i];
    if (HAN.test(c)) {
      if (!s) continue;
      out += (prevWasWord ? " " : "") + s;
      prevWasWord = true;
    } else if (PUNCT[c]) {
      out += PUNCT[c];
      prevWasWord = true;
    } else if (/\s/.test(c)) {
      prevWasWord = out.length > 0;
    } else {
      // số / chữ cái: thêm cách nếu trước đó là chữ Hán
      const prevChar = chars[i - 1] ?? "";
      out += (prevWasWord && (HAN.test(prevChar) || PUNCT[prevChar]) ? " " : "") + c;
      prevWasWord = true;
    }
  }
  return out
    .replace(/\s+([,.?!:;)”])/g, "$1")
    .replace(/“\s+/g, "“")
    .replace(/([,.?!:;])(?=[^\s”])/g, "$1 ")
    .replace(/\s+/g, " ")
    .trim();
}

function indexOfSeq(arr: string[], seq: string[], from: number) {
  outer: for (let i = from; i <= arr.length - seq.length; i++) {
    for (let k = 0; k < seq.length; k++) if (arr[i + k] !== seq[k]) continue outer;
    return i;
  }
  return -1;
}
