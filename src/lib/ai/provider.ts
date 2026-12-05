// Lớp AI dùng chung. Mỗi nhà cung cấp (Gemini, Groq, Claude…) chỉ cần
// cài đặt hàm generateJson theo giao diện này.
import "server-only";

export type AiErrorCode =
  | "not-configured" // chưa có API key
  | "quota" // hết lượt miễn phí / bị giới hạn tốc độ
  | "auth" // key sai
  | "provider" // nhà cung cấp báo lỗi
  | "timeout"
  | "network"
  | "bad-output" // AI trả về không đúng định dạng
  | "region" // nhà cung cấp không phục vụ khu vực của máy chủ
  | "model"; // tên model không tồn tại / không dùng được

export class AiError extends Error {
  constructor(
    public code: AiErrorCode,
    message: string,
    public provider?: string,
  ) {
    super(message);
  }
}

export interface GenerateRequest {
  system: string;
  prompt: string;
  temperature?: number;
  maxTokens?: number;
}

export interface AiProvider {
  readonly id: string;
  readonly label: string;
  isConfigured(): boolean;
  /** Trả về chuỗi JSON (chưa parse) */
  generateJson(req: GenerateRequest): Promise<string>;
}

export function parseJsonLoose(text: string): unknown {
  let t = text.trim();
  // bỏ ```json ... ``` nếu có
  const fence = t.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) t = fence[1].trim();
  try {
    return JSON.parse(t);
  } catch {
    const start = t.indexOf("{");
    const end = t.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(t.slice(start, end + 1));
      } catch {
        /* rơi xuống lỗi */
      }
    }
    throw new AiError("bad-output", "AI trả về dữ liệu không đúng định dạng JSON");
  }
}

export async function fetchWithTimeout(url: string, init: RequestInit, ms: number, provider: string) {
  try {
    return await fetch(url, { ...init, signal: AbortSignal.timeout(ms) });
  } catch (e) {
    const name = (e as Error)?.name;
    if (name === "TimeoutError" || name === "AbortError") throw new AiError("timeout", "AI phản hồi quá lâu", provider);
    const err = e as Error & { cause?: { code?: string; message?: string } };
    const detail = `${err?.message ?? e}${err?.cause ? ` | cause: ${err.cause.code ?? ""} ${err.cause.message ?? ""}` : ""}`;
    console.error(`[AI] ${provider} lỗi kết nối: ${detail}`);
    if (/header/i.test(detail)) throw new AiError("auth", "Khoá API có ký tự không hợp lệ", provider);
    throw new AiError("network", `Không kết nối được tới dịch vụ AI: ${detail}`, provider);
  }
}

/** Làm sạch khoá API: bỏ dấu cách, xuống dòng, dấu nháy, phần "TÊN=" nếu lỡ dán cả vào */
export function cleanKey(raw: string | undefined): string {
  let k = (raw ?? "").trim();
  const eq = k.match(/^[A-Z_]+\s*=\s*(.+)$/);
  if (eq) k = eq[1];
  return k.replace(/[\s"'“”‘’`]/g, "");
}

export function errorFromStatus(status: number, body: string, provider: string): AiError {
  if (/location is not supported|not available in your (country|region)|unsupported_country/i.test(body))
    return new AiError("region", "Máy chủ đặt ở khu vực mà dịch vụ AI không hỗ trợ", provider);
  if (status === 404 || /model.*(not found|does not exist|not supported)/i.test(body))
    return new AiError("model", `Tên model không dùng được (${status}): ${body.slice(0, 200)}`, provider);
  if (status === 429) return new AiError("quota", "Đã hết lượt miễn phí tạm thời", provider);
  if (status === 401 || status === 403) {
    if (/quota|billing|limit/i.test(body)) return new AiError("quota", "Đã hết hạn mức", provider);
    return new AiError("auth", "API key không hợp lệ", provider);
  }
  return new AiError("provider", `Lỗi từ dịch vụ AI (${status}): ${body.slice(0, 300)}`, provider);
}
