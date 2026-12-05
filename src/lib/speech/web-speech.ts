"use client";
// Dịch vụ giọng nói có sẵn trong trình duyệt (miễn phí):
// - Nhận diện giọng nói: Web Speech API (Safari iPhone 14.5+, Chrome Android)
// - Đọc tiếng Trung: speechSynthesis với giọng zh-CN có sẵn trong máy
import type { SpeakOptions, SpeechRecognizer, SpeechSynthesizer, SttCallbacks, SttErrorCode } from "./types";

/* ---------------- Nhận diện giọng nói ---------------- */

// Kiểu tối thiểu cho Web Speech API (TypeScript chưa có sẵn)
interface SRAlternative {
  transcript: string;
  confidence: number;
}
interface SRResult {
  isFinal: boolean;
  length: number;
  [i: number]: SRAlternative;
}
interface SREvent {
  resultIndex: number;
  results: { length: number; [i: number]: SRResult };
}
interface SRInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((e: SREvent) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start(): void;
  stop(): void;
  abort(): void;
}
type SRCtor = new () => SRInstance;

function getCtor(): SRCtor | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as { SpeechRecognition?: SRCtor; webkitSpeechRecognition?: SRCtor };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

function mapError(e: string): SttErrorCode {
  switch (e) {
    case "not-allowed":
    case "service-not-allowed":
      return "not-allowed";
    case "no-speech":
      return "no-speech";
    case "network":
      return "network";
    case "audio-capture":
      return "audio-capture";
    case "aborted":
      return "aborted";
    default:
      return "unknown";
  }
}

export class WebSpeechRecognizer implements SpeechRecognizer {
  readonly name = "Nhận diện giọng nói của trình duyệt";
  private rec: SRInstance | null = null;

  isSupported() {
    return getCtor() !== null;
  }

  start(lang: string, cb: SttCallbacks) {
    const Ctor = getCtor();
    if (!Ctor) {
      cb.onError("not-supported");
      return;
    }
    this.abort();
    const rec = new Ctor();
    this.rec = rec;
    rec.lang = lang;
    rec.continuous = false;
    rec.interimResults = true;
    rec.maxAlternatives = 1;

    let finalText = "";
    let finalConf: number[] = [];
    let partial = "";
    let errored = false;

    rec.onresult = (e) => {
      let interim = "";
      finalText = "";
      finalConf = [];
      for (let i = 0; i < e.results.length; i++) {
        const r = e.results[i];
        const alt = r[0];
        if (!alt) continue;
        if (r.isFinal) {
          finalText += alt.transcript;
          if (typeof alt.confidence === "number" && alt.confidence > 0) finalConf.push(alt.confidence);
        } else {
          interim += alt.transcript;
        }
      }
      partial = (finalText + interim).trim();
      cb.onPartial?.(partial);
    };
    rec.onerror = (e) => {
      const code = mapError(e.error);
      // "no-speech" vẫn có thể đã có chữ tạm thời → để onend xử lý
      if (code === "no-speech" && partial) return;
      if (code === "aborted") return;
      errored = true;
      cb.onError(code);
    };
    rec.onend = () => {
      if (this.rec === rec) this.rec = null;
      if (!errored) {
        // iPhone đôi khi kết thúc mà chưa đánh dấu "final" → dùng bản tạm thời cuối cùng
        const text = (finalText || partial).trim();
        if (text) {
          const confidence = finalConf.length ? finalConf.reduce((a, b) => a + b, 0) / finalConf.length : undefined;
          cb.onResult({ text, confidence });
        } else {
          cb.onError("no-speech");
        }
      }
      cb.onEnd?.();
    };
    try {
      rec.start();
    } catch {
      this.rec = null;
      cb.onError("not-allowed");
      cb.onEnd?.();
    }
  }

  stop() {
    try {
      this.rec?.stop();
    } catch {
      /* bỏ qua */
    }
  }

  abort() {
    const r = this.rec;
    this.rec = null;
    if (!r) return;
    r.onresult = null;
    r.onerror = null;
    r.onend = null;
    try {
      r.abort();
    } catch {
      /* bỏ qua */
    }
  }
}

/* ---------------- Đọc tiếng Trung ---------------- */

const PREFERRED = ["tingting", "ting-ting", "lili", "yu-shu", "meijia", "普通话", "xiaoxiao", "yunxi", "huihui", "yaoyao"];

export class WebSpeechSynthesizer implements SpeechSynthesizer {
  readonly name = "Giọng đọc có sẵn trong máy";
  private voice: SpeechSynthesisVoice | null = null;
  private voicePromise: Promise<SpeechSynthesisVoice | null> | null = null;
  private current: SpeechSynthesisUtterance | null = null;

  isSupported() {
    return typeof window !== "undefined" && "speechSynthesis" in window;
  }

  unlock() {
    if (!this.isSupported()) return;
    // iPhone chỉ cho phát giọng nói sau một lần chạm → phát một câu rỗng ngay lúc chạm
    try {
      const u = new SpeechSynthesisUtterance(" ");
      u.volume = 0;
      window.speechSynthesis.speak(u);
    } catch {
      /* bỏ qua */
    }
    void this.loadVoice();
  }

  private loadVoice(): Promise<SpeechSynthesisVoice | null> {
    if (this.voice) return Promise.resolve(this.voice);
    if (this.voicePromise) return this.voicePromise;
    this.voicePromise = new Promise((resolve) => {
      if (!this.isSupported()) return resolve(null);
      const synth = window.speechSynthesis;
      let tries = 0;
      const pick = () => {
        const voices = synth.getVoices();
        if (voices.length) {
          const v = chooseVoice(voices);
          this.voice = v;
          resolve(v);
          return true;
        }
        return false;
      };
      if (pick()) return;
      const timer = setInterval(() => {
        tries++;
        if (pick() || tries > 30) {
          clearInterval(timer);
          if (tries > 30) resolve(null);
        }
      }, 100);
      synth.addEventListener?.("voiceschanged", () => {
        if (pick()) clearInterval(timer);
      });
    });
    const p = this.voicePromise;
    // nếu chưa tìm được giọng thì lần sau thử lại
    void p.then((v) => {
      if (!v) this.voicePromise = null;
    });
    return p;
  }

  async hasChineseVoice() {
    const v = await this.loadVoice();
    return !!v;
  }

  async speak(text: string, opts: SpeakOptions): Promise<void> {
    if (!this.isSupported()) throw new Error("not-supported");
    const voice = await this.loadVoice();
    const synth = window.speechSynthesis;
    synth.cancel();
    return new Promise<void>((resolve, reject) => {
      const u = new SpeechSynthesisUtterance(text);
      u.lang = voice?.lang ?? opts.lang ?? "zh-CN";
      if (voice) u.voice = voice;
      u.rate = opts.rate;
      u.pitch = opts.pitch ?? 1;
      this.current = u;
      let done = false;
      // Một số máy không báo "kết thúc" → tự kết thúc sau thời gian ước tính
      const estimate = (Array.from(text).length * 420) / Math.max(0.4, opts.rate) + 4000;
      const guard = setTimeout(() => finish(), estimate);
      const finish = (err?: Error) => {
        if (done) return;
        done = true;
        clearTimeout(guard);
        if (this.current === u) this.current = null;
        if (err) reject(err);
        else resolve();
      };
      u.onstart = () => opts.onStart?.();
      u.onend = () => finish();
      u.onerror = (e) => {
        const code = (e as SpeechSynthesisErrorEvent).error;
        finish(new Error(code === "interrupted" || code === "canceled" ? "interrupted" : code || "unknown"));
      };
      synth.speak(u);
    });
  }

  cancel() {
    if (!this.isSupported()) return;
    window.speechSynthesis.cancel();
  }
  pause() {
    if (this.isSupported()) window.speechSynthesis.pause();
  }
  resume() {
    if (this.isSupported()) window.speechSynthesis.resume();
  }
}

function chooseVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const norm = (l: string) => l.toLowerCase().replace("_", "-");
  const mainland = voices.filter((v) => ["zh-cn", "cmn-cn", "cmn-hans-cn", "zh-hans-cn"].includes(norm(v.lang)));
  const anyMandarin = voices.filter((v) => /^(zh|cmn)/i.test(v.lang) && !/hk|yue/i.test(v.lang));
  const pool = mainland.length ? mainland : anyMandarin;
  if (!pool.length) return null;
  for (const key of PREFERRED) {
    const v = pool.find((x) => x.name.toLowerCase().includes(key));
    if (v) return v;
  }
  return pool.find((v) => v.localService) ?? pool[0];
}
