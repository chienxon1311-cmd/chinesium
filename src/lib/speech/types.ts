// Giao diện chung cho dịch vụ giọng nói.
// Muốn đổi sang nhà cung cấp khác (Azure, Google, OpenAI…) chỉ cần viết một lớp mới
// theo đúng giao diện này và đăng ký trong speech/index.ts.

export type SttErrorCode =
  | "not-supported" // trình duyệt không hỗ trợ nhận diện giọng nói
  | "not-allowed" // người dùng từ chối quyền micro (hoặc tắt Đọc chính tả trên iPhone)
  | "no-speech" // không nghe thấy gì
  | "network" // mất mạng
  | "audio-capture" // không có micro
  | "aborted"
  | "unknown";

export interface SttResult {
  text: string;
  /** 0–1; undefined nếu nhà cung cấp không trả về */
  confidence?: number;
}

export interface SttCallbacks {
  onPartial?: (text: string) => void;
  onResult: (r: SttResult) => void;
  onError: (code: SttErrorCode) => void;
  onEnd?: () => void;
}

export interface SpeechRecognizer {
  readonly name: string;
  isSupported(): boolean;
  start(lang: string, cb: SttCallbacks): void;
  stop(): void;
  abort(): void;
}

export type TtsErrorCode = "not-supported" | "no-voice" | "interrupted" | "unknown";

export interface SpeakOptions {
  rate: number; // 0.5 – 1.2
  pitch?: number; // 0.5 – 1.5 (đổi giọng khi đọc hội thoại)
  lang?: string;
  onStart?: () => void;
}

export interface SpeechSynthesizer {
  readonly name: string;
  isSupported(): boolean;
  /** Gọi trong lúc người dùng chạm màn hình để iPhone cho phép phát âm thanh */
  unlock(): void;
  hasChineseVoice(): Promise<boolean>;
  speak(text: string, opts: SpeakOptions): Promise<void>;
  cancel(): void;
  pause(): void;
  resume(): void;
}
