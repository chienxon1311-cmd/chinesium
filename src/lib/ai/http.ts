import "server-only";
import { AiError } from "./provider";

const MESSAGES: Record<string, string> = {
  "not-configured":
    "AI chưa được kết nối: trang web chưa có khoá API. Người quản lý cần thêm GEMINI_API_KEY (xem hướng dẫn cài đặt).",
  quota: "AI đã dùng hết lượt miễn phí tạm thời. Vui lòng nghỉ một lát (khoảng 1 phút) rồi thử lại.",
  auth: "Khoá API của AI không đúng (sai, thừa ký tự hoặc đã bị khoá). Người cài đặt cần dán lại khoá GEMINI_API_KEY trên Vercel.",
  timeout: "AI trả lời quá lâu. Vui lòng thử lại.",
  network: "Máy chủ không kết nối được tới AI. Vui lòng thử lại sau.",
  "bad-output": "AI trả lời không rõ ràng. Vui lòng thử lại.",
  provider: "Dịch vụ AI đang gặp lỗi. Vui lòng thử lại sau.",
  region:
    "Dịch vụ AI không phục vụ khu vực đặt máy chủ. Người cài đặt cần đặt Function Region của Vercel là Washington, D.C. (iad1).",
  model: "Tên model AI không dùng được. Người cài đặt cần kiểm tra biến GEMINI_MODEL (hoặc xoá biến này).",
  "bad-request": "Dữ liệu gửi lên không hợp lệ.",
  "rate-limited": "Bạn đang gửi quá nhanh. Vui lòng chờ vài giây.",
  "access-denied": "Cần nhập đúng mã truy cập trong phần Cài đặt.",
};

export function errorResponse(code: string, status: number) {
  return Response.json({ error: { code, messageVi: MESSAGES[code] ?? MESSAGES.provider } }, { status });
}

export function aiErrorResponse(e: unknown) {
  if (e instanceof AiError) {
    console.error(`[AI] trả lỗi cho người dùng: ${e.code} – ${e.message}`);
    const status = e.code === "not-configured" ? 503 : e.code === "quota" ? 429 : 502;
    return errorResponse(e.code, status);
  }
  console.error("[API] lỗi không xác định", e);
  return errorResponse("provider", 500);
}

// Giới hạn tốc độ đơn giản theo IP (bảo vệ lượt miễn phí nếu đường link bị lộ)
const hits = new Map<string, number[]>();
export function rateLimited(req: Request, perMinute = 30): boolean {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const arr = (hits.get(ip) ?? []).filter((t) => now - t < 60_000);
  arr.push(now);
  hits.set(ip, arr);
  if (hits.size > 5000) hits.clear();
  return arr.length > perMinute;
}

/** Nếu đặt ACCESS_CODE, chỉ ai nhập đúng mã mới dùng được AI */
export function accessDenied(req: Request): boolean {
  const code = process.env.ACCESS_CODE?.trim();
  if (!code) return false;
  return (req.headers.get("x-access-code") ?? "").trim() !== code;
}

export async function readJson(req: Request, maxBytes = 40_000): Promise<unknown | null> {
  try {
    const text = await req.text();
    if (text.length > maxBytes) return null;
    return JSON.parse(text);
  } catch {
    return null;
  }
}
