// Kiểu dữ liệu dùng chung cho toàn bộ ứng dụng

export type Script = "simplified" | "traditional";
export type SpeechRate = "slow" | "normal" | "natural";

export interface Settings {
  learnerName: string;
  /** Cách AI gọi người học bằng tiếng Việt: bạn, chị, cô, bác, anh, chú */
  addressVi: string;
  /** 0 = tự động theo tiến bộ; 1–3 = cố định độ khó */
  levelOverride: 0 | 1 | 2 | 3;
  script: Script;
  rate: SpeechRate;
  showPinyin: boolean;
  showVietnamese: boolean;
  autoListen: boolean;
  privacyAcknowledged: boolean;
  /** Mục tiêu XP mỗi ngày (kiểu Duolingo) */
  dailyGoal: number;
  /** Âm thanh đúng/sai khi làm bài */
  sfx: boolean;
}

/** Trạng thái ghi nhớ của một từ (theo yêu cầu: Mới học / Đang ghi nhớ / Đã nhớ / Cần ôn tập) */
export type WordStatus = "new" | "learning" | "known" | "review";

export interface WordProgress {
  wordId: string;
  status: WordStatus;
  ease: number; // hệ số dễ nhớ (SM-2)
  interval: number; // số ngày tới lần ôn tiếp
  due: number; // thời điểm cần ôn (ms)
  reps: number; // số lần nhớ đúng liên tiếp
  lapses: number; // số lần quên
  lastReviewed: number;
  usedInSpeaking: number; // số lần tự dùng khi luyện nói
  createdAt: number; // lần đầu học
}

export type MistakeCategory = "A" | "B" | "C" | "D" | "E";

export interface Correction {
  original: string;
  correctedZh: string;
  correctedVi?: string;
  explanationVi: string;
  practiceZh?: string;
  practiceVi?: string;
}

export interface Mistake {
  id: string;
  at: number;
  source: "speaking" | "sentence";
  category: MistakeCategory;
  original: string;
  correctedZh: string;
  explanationVi: string;
  topicId?: string;
  resolved: boolean;
}

export type SpeakingMode = "free" | "scenario" | "guided" | "reflex";

export interface HintKeyword {
  vi: string;
  zh: string;
}

export interface SessionTurn {
  id: string;
  role: "ai" | "learner";
  zh: string;
  vi?: string;
  at: number;
  /** Độ tin cậy nhận diện giọng nói (0–1) nếu trình duyệt cung cấp */
  confidence?: number;
  typed?: boolean;
  category?: MistakeCategory;
  feedbackVi?: string;
  correction?: Correction | null;
  hints?: HintKeyword[];
  pattern?: { zh: string; vi: string } | null;
  confirmGuessZh?: string | null;
}

export type CriterionLevel = "good" | "ok" | "practice" | "insufficient";

export interface SessionReport {
  summaryVi: string;
  goodSentences: { zh: string; vi: string }[];
  mistakes: { original: string; correctedZh: string; explanationVi: string }[];
  weakWords: { zh: string; vi: string }[];
  reflexVi: string;
  nextFocusVi: string;
  criteria: Record<CriterionKey, { level: CriterionLevel; noteVi: string }>;
}

export type CriterionKey = "understanding" | "reflex" | "vocabulary" | "sentence" | "grammar" | "maintain";

export interface SpeakingSession {
  id: string;
  mode: SpeakingMode;
  topicId: string | null;
  startedAt: number;
  endedAt?: number;
  activeMs: number; // thời gian luyện thực tế (không tính lúc tạm dừng)
  turns: SessionTurn[];
  hintsUsed: number;
  wordsUsed: string[]; // id từ vựng người học đã tự nói ra
  newWords: { zh: string; vi: string }[];
  report?: SessionReport;
  reportError?: string;
  /** Buổi gọi điện thời gian thực (Gemini Live) */
  live?: boolean;
}

export interface SentenceResult {
  exerciseId: string;
  correct: boolean;
  at: number;
}

export interface AppState {
  version: 1;
  settings: Settings;
  words: Record<string, WordProgress>;
  mistakes: Mistake[];
  sessions: SpeakingSession[];
  sentenceResults: SentenceResult[];
  activeDays: string[]; // YYYY-MM-DD theo giờ máy
  lessonsDone: string[];
  /** Tổng điểm kinh nghiệm */
  xp: number;
  /** XP theo ngày (YYYY-MM-DD → XP) */
  xpDays: Record<string, number>;
  /** Các nút đã xong trên bản đồ bài học: "L-N-p" */
  pathDone: string[];
  /** Cấp HSK đang xem trên bản đồ */
  pathLevel: number;
}
