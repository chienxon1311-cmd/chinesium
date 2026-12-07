"use client";
// Điểm đăng ký dịch vụ giọng nói. Đổi nhà cung cấp tại đây.
import type { SpeechRate } from "../types";
import type { SpeechRecognizer, SpeechSynthesizer } from "./types";
import { WebSpeechRecognizer, WebSpeechSynthesizer } from "./web-speech";

let recognizer: SpeechRecognizer | null = null;
let synthesizer: SpeechSynthesizer | null = null;

export function getRecognizer(): SpeechRecognizer {
  if (!recognizer) recognizer = new WebSpeechRecognizer();
  return recognizer;
}

export function getSynthesizer(): SpeechSynthesizer {
  if (!synthesizer) synthesizer = new WebSpeechSynthesizer();
  return synthesizer;
}

export const RATE_VALUE: Record<SpeechRate, number> = {
  slow: 0.62,
  normal: 0.82,
  natural: 1.0,
};

export const RATE_LABEL: Record<SpeechRate, string> = {
  slow: "Chậm",
  normal: "Vừa phải",
  natural: "Tự nhiên",
};

/** Đọc một câu tiếng Trung, bỏ qua lỗi (dùng cho các nút "nghe phát âm") */
export async function sayZh(text: string, rate: SpeechRate | number = "slow") {
  const synth = getSynthesizer();
  if (!synth.isSupported()) return false;
  try {
    await synth.speak(text, { rate: typeof rate === "number" ? rate : RATE_VALUE[rate], lang: "zh-CN" });
    return true;
  } catch {
    return false;
  }
}

export type { SpeechRecognizer, SpeechSynthesizer };

/** Đọc lần lượt nhiều câu (hội thoại: A giọng trầm, B giọng cao). Trả về false nếu bị dừng/lỗi. */
let seqId = 0;
export async function saySeq(lines: { zh: string; who?: "A" | "B" }[], rate: SpeechRate | number = "slow") {
  const synth = getSynthesizer();
  if (!synth.isSupported()) return false;
  const my = ++seqId;
  const r = typeof rate === "number" ? rate : RATE_VALUE[rate];
  for (const a of lines) {
    if (seqId !== my) return false;
    try {
      await synth.speak(a.zh, { rate: r, lang: "zh-CN", pitch: a.who === "B" ? 1.35 : a.who === "A" ? 0.85 : 1 });
    } catch {
      return false;
    }
    if (lines.length > 1) await new Promise((res) => setTimeout(res, 350));
  }
  return true;
}
