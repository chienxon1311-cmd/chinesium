"use client";
import type { LiveTokenRequest, LiveTokenResponse } from "./live-contract";
// Gọi API máy chủ từ trình duyệt, chuyển lỗi thành thông báo tiếng Việt dễ hiểu
import type {
  ApiErrorBody,
  SentenceCheckRequest,
  SentenceCheckResponse,
  TutorHintRequest,
  TutorHintResponse,
  TutorReportRequest,
  TutorReportResponse,
  TutorTurnRequest,
  TutorTurnResponse,
} from "./tutor-contract";

export class ApiClientError extends Error {
  constructor(
    public code: string,
    public messageVi: string,
  ) {
    super(messageVi);
  }
}

const ACCESS_KEY = "zwxkt-access-code";
export function getAccessCode() {
  try {
    return localStorage.getItem(ACCESS_KEY) ?? "";
  } catch {
    return "";
  }
}
export function setAccessCode(code: string) {
  try {
    localStorage.setItem(ACCESS_KEY, code.trim());
  } catch {
    /* bỏ qua */
  }
}

async function post<T>(url: string, body: unknown, timeoutMs = 45000): Promise<T> {
  if (typeof navigator !== "undefined" && navigator.onLine === false)
    throw new ApiClientError("offline", "Điện thoại đang mất mạng. Hãy kiểm tra Wi-Fi hoặc 4G rồi thử lại.");
  let res: Response;
  try {
    res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-access-code": getAccessCode() },
      body: JSON.stringify(body),
      signal: AbortSignal.timeout(timeoutMs),
    });
  } catch (e) {
    const name = (e as Error)?.name;
    if (name === "TimeoutError") throw new ApiClientError("timeout", "Chờ AI quá lâu. Hãy kiểm tra mạng rồi thử lại.");
    throw new ApiClientError("offline", "Không kết nối được tới máy chủ. Hãy kiểm tra mạng rồi thử lại.");
  }
  let data: unknown = null;
  try {
    data = await res.json();
  } catch {
    /* bỏ qua */
  }
  if (!res.ok) {
    const err = (data as ApiErrorBody | null)?.error;
    throw new ApiClientError(err?.code ?? "unknown", err?.messageVi ?? "Có lỗi xảy ra. Vui lòng thử lại.");
  }
  return data as T;
}

export const tutorTurn = (r: TutorTurnRequest) => post<TutorTurnResponse>("/api/tutor", r);
export const tutorHint = (r: TutorHintRequest) => post<TutorHintResponse>("/api/tutor", r);
export const tutorReport = (r: TutorReportRequest) => post<TutorReportResponse>("/api/tutor", r, 60000);
export const checkSentence = (r: SentenceCheckRequest) => post<SentenceCheckResponse>("/api/sentence-check", r);
export const getLiveToken = (r: LiveTokenRequest) => post<LiveTokenResponse>("/api/live-token", r, 20000);

export interface AiStatus {
  aiReady: boolean;
  providers: string[];
  accessCodeRequired: boolean;
}
let statusCache: Promise<AiStatus | null> | null = null;
export function getAiStatus(force = false): Promise<AiStatus | null> {
  if (!statusCache || force) {
    statusCache = fetch("/api/status", { cache: "no-store" })
      .then((r) => (r.ok ? (r.json() as Promise<AiStatus>) : null))
      .catch(() => null);
    const p = statusCache;
    void p.then((v) => {
      if (!v) statusCache = null;
    });
  }
  return statusCache;
}
