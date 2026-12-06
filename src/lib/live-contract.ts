// Hợp đồng dữ liệu cho chế độ "Gọi điện với cô giáo" (Gemini Live)
import type { TutorContext } from "./tutor-contract";

export type LiveLevel = "beginner" | "intermediate" | "advanced";
export type LiveVoice = "female" | "male";

export interface LiveTokenRequest extends TutorContext {
  liveLevel: LiveLevel;
  voice: LiveVoice;
  /** Tóm tắt ngắn các buổi trước để cô giáo "nhớ" người học */
  memoryVi?: string;
}

export interface LiveTokenResponse {
  token: string;
  model: string;
  expiresAt: number;
}
