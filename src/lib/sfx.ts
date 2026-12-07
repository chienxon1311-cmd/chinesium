"use client";
// Âm thanh đúng / sai / hoàn thành — tự tạo bằng Web Audio, không cần file âm thanh.
import { getState } from "./store";

let ctx: AudioContext | null = null;

function ac(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!ctx) {
      const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      ctx = new Ctor();
    }
    if (ctx.state === "suspended") void ctx.resume();
    return ctx;
  } catch {
    return null;
  }
}

function tone(c: AudioContext, freq: number, start: number, dur: number, type: OscillatorType = "sine", vol = 0.18) {
  const o = c.createOscillator();
  const g = c.createGain();
  o.type = type;
  o.frequency.value = freq;
  const t0 = c.currentTime + start;
  g.gain.setValueAtTime(0.0001, t0);
  g.gain.exponentialRampToValueAtTime(vol, t0 + 0.015);
  g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
  o.connect(g).connect(c.destination);
  o.start(t0);
  o.stop(t0 + dur + 0.02);
}

export type Sfx = "correct" | "wrong" | "complete" | "tap";

export function playSfx(kind: Sfx) {
  if (!getState().settings.sfx) return;
  const c = ac();
  if (!c) return;
  if (kind === "correct") {
    tone(c, 784, 0, 0.12, "triangle");
    tone(c, 1175, 0.09, 0.22, "triangle");
  } else if (kind === "wrong") {
    tone(c, 220, 0, 0.16, "square", 0.07);
    tone(c, 185, 0.13, 0.24, "square", 0.07);
  } else if (kind === "complete") {
    [523, 659, 784, 1047].forEach((f, i) => tone(c, f, i * 0.11, 0.3, "triangle", 0.16));
    tone(c, 1319, 0.48, 0.5, "sine", 0.12);
  } else {
    tone(c, 600, 0, 0.05, "sine", 0.06);
  }
}

/** Gọi trong một thao tác chạm để iPhone cho phép phát âm thanh về sau */
export function unlockSfx() {
  ac();
}
