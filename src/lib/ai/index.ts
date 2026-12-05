import "server-only";
import { AnthropicProvider } from "./anthropic";
import { GeminiProvider } from "./gemini";
import { createGroq } from "./openai-compatible";
import { AiError, parseJsonLoose, type AiProvider, type GenerateRequest } from "./provider";

// Thứ tự thử: Gemini (miễn phí) → Groq (miễn phí, dự phòng) → Claude (nếu có key).
// Có thể đổi thứ tự bằng biến môi trường AI_PROVIDER_ORDER, ví dụ "groq,gemini".
const ALL: AiProvider[] = [new GeminiProvider(), createGroq(), new AnthropicProvider()];

function ordered(): AiProvider[] {
  const order = (process.env.AI_PROVIDER_ORDER ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);
  if (!order.length) return ALL;
  const first = order.map((id) => ALL.find((p) => p.id === id)).filter((p): p is AiProvider => !!p);
  return [...first, ...ALL.filter((p) => !first.includes(p))];
}

export function configuredProviders() {
  return ordered().filter((p) => p.isConfigured());
}

export interface AiResult<T> {
  data: T;
  provider: string;
}

/**
 * Gọi AI và nhận JSON. Nếu nhà cung cấp đầu tiên hết lượt / lỗi, tự chuyển sang nhà cung cấp tiếp theo.
 */
export async function generateJson<T>(req: GenerateRequest, validate: (raw: unknown) => T): Promise<AiResult<T>> {
  const providers = configuredProviders();
  if (!providers.length) throw new AiError("not-configured", "Chưa cấu hình API key cho AI");
  const errors: AiError[] = [];
  for (const p of providers) {
    // Mỗi nhà cung cấp được thử tối đa 2 lần nếu AI trả sai định dạng
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const text = await p.generateJson(req);
        const data = validate(parseJsonLoose(text));
        return { data, provider: p.label };
      } catch (e) {
        const err = e instanceof AiError ? e : new AiError("provider", String((e as Error)?.message ?? e), p.id);
        err.provider ??= p.id;
        errors.push(err);
        console.error(`[AI] ${p.id} lỗi (${err.code}): ${err.message}`);
        if (err.code !== "bad-output") break; // lỗi khác → chuyển nhà cung cấp
      }
    }
  }
  // Ưu tiên báo lỗi có ý nghĩa nhất cho người dùng
  const priority: AiError["code"][] = ["quota", "auth", "region", "model", "timeout", "network", "bad-output", "provider"];
  errors.sort((a, b) => priority.indexOf(a.code) - priority.indexOf(b.code));
  throw errors[0];
}

export { AiError };
