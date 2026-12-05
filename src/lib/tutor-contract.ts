// Hợp đồng dữ liệu giữa giao diện và máy chủ cho AI gia sư
import type { Correction, HintKeyword, MistakeCategory, SessionReport, SpeakingMode } from "./types";

export type Level = 1 | 2 | 3;

export interface TutorContext {
  mode: SpeakingMode;
  scenarioId: string | null;
  level: Level;
  addressVi: string; // cách AI gọi người học bằng tiếng Việt (bạn, chị, cô, bác…)
  learnerName?: string;
  reviewWords: { zh: string; vi: string }[];
  recentMistakes: { original: string; correctedZh: string }[];
  /** Bài giáo trình HSK đang học (nếu luyện nói theo bài) */
  lessonFocus?: { title: string; words: string[]; grammar: string[] };
}

export interface HistoryItem {
  role: "ai" | "learner";
  zh: string;
}

export interface TutorTurnRequest extends TutorContext {
  action: "start" | "reply";
  history: HistoryItem[];
  learnerText?: string;
  confidence?: number;
  typed?: boolean;
  /** Người học đã nhờ gợi ý trước khi trả lời */
  usedHint?: boolean;
}

export interface TutorTurnResponse {
  category: MistakeCategory | null;
  feedbackVi: string;
  correction: Omit<Correction, "original"> | null;
  replyZh: string;
  replyVi: string;
  hints: HintKeyword[];
  pattern: { zh: string; vi: string } | null;
  newWords: { zh: string; vi: string }[];
  needsConfirmation: boolean;
  confirmGuessZh: string | null;
  provider?: string;
}

export interface TutorHintRequest extends TutorContext {
  action: "hint";
  history: HistoryItem[];
  hintRound: number; // lần nhờ gợi ý thứ mấy cho cùng một câu hỏi
}

export interface TutorHintResponse {
  hints: HintKeyword[];
  pattern: { zh: string; vi: string } | null;
  tipVi: string;
  provider?: string;
}

export interface TutorReportRequest extends TutorContext {
  action: "report";
  durationMin: number;
  hintsUsed: number;
  turns: {
    role: "ai" | "learner";
    zh: string;
    category?: MistakeCategory | null;
    correctedZh?: string;
    typed?: boolean;
  }[];
}

export type TutorReportResponse = Omit<SessionReport, never> & { provider?: string };

export type TutorRequest = TutorTurnRequest | TutorHintRequest | TutorReportRequest;

export interface SentenceCheckRequest {
  taskVi: string;
  targetZh?: string; // từ bắt buộc phải dùng
  referenceZh?: string; // một đáp án tham khảo (nếu có)
  learnerZh: string;
  spoken?: boolean;
}

export interface SentenceCheckResponse {
  correct: boolean;
  category: MistakeCategory;
  learnerMeaningVi: string;
  correctedZh: string;
  explanationVi: string;
  betterZh: string;
  betterVi: string;
  provider?: string;
}

export interface ApiErrorBody {
  error: { code: string; messageVi: string };
}
