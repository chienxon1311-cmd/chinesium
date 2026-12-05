import "server-only";
import { AiError, cleanKey, errorFromStatus, fetchWithTimeout, type AiProvider, type GenerateRequest } from "./provider";

// Nhà cung cấp dùng chuẩn API kiểu OpenAI. Mặc định là Groq (có gói miễn phí, không cần thẻ).
export class OpenAiCompatibleProvider implements AiProvider {
  private noReasoningParam = false;

  constructor(
    readonly id: string,
    readonly label: string,
    private baseUrl: string,
    private keyEnv: string,
    private modelEnv: string,
    private defaultModel: string,
  ) {}

  private get key() {
    return cleanKey(process.env[this.keyEnv]);
  }
  private get model() {
    return process.env[this.modelEnv]?.trim() || this.defaultModel;
  }

  isConfigured() {
    return this.key.length > 0;
  }

  async generateJson(req: GenerateRequest): Promise<string> {
    if (!this.isConfigured()) throw new AiError("not-configured", `Chưa cấu hình ${this.keyEnv}`, this.id);
    try {
      return await this.call(req, !this.noReasoningParam);
    } catch (e) {
      if (e instanceof AiError && e.code === "provider" && /reasoning/i.test(e.message) && !this.noReasoningParam) {
        this.noReasoningParam = true;
        return this.call(req, false);
      }
      throw e;
    }
  }

  private async call(req: GenerateRequest, withReasoning: boolean) {
    const body: Record<string, unknown> = {
      model: this.model,
      messages: [
        { role: "system", content: req.system },
        { role: "user", content: req.prompt },
      ],
      temperature: req.temperature ?? 0.7,
      max_completion_tokens: req.maxTokens ?? 1500,
      response_format: { type: "json_object" },
    };
    if (withReasoning) body.reasoning_effort = "low";
    const res = await fetchWithTimeout(
      `${this.baseUrl}/chat/completions`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${this.key}` },
        body: JSON.stringify(body),
      },
      30000,
      this.id,
    );
    const text = await res.text();
    if (!res.ok) throw errorFromStatus(res.status, text, this.id);
    try {
      const data = JSON.parse(text) as { choices?: { message?: { content?: string } }[] };
      const content = data.choices?.[0]?.message?.content;
      if (!content) throw new Error("empty");
      return content;
    } catch {
      throw new AiError("bad-output", `${this.label} không trả lời`, this.id);
    }
  }
}

export function createGroq() {
  return new OpenAiCompatibleProvider(
    "groq",
    "Groq",
    process.env.GROQ_BASE_URL?.trim() || "https://api.groq.com/openai/v1",
    "GROQ_API_KEY",
    "GROQ_MODEL",
    "openai/gpt-oss-120b",
  );
}
