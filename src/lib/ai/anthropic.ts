import "server-only";
import { AiError, cleanKey, errorFromStatus, fetchWithTimeout, type AiProvider, type GenerateRequest } from "./provider";

// Claude API (trả phí) — tuỳ chọn. Chỉ dùng khi có ANTHROPIC_API_KEY.
export class AnthropicProvider implements AiProvider {
  readonly id = "claude";
  readonly label = "Claude";

  private get key() {
    return cleanKey(process.env.ANTHROPIC_API_KEY);
  }
  private get model() {
    return process.env.ANTHROPIC_MODEL?.trim() || "claude-haiku-5-5";
  }

  isConfigured() {
    return this.key.length > 0;
  }

  async generateJson(req: GenerateRequest): Promise<string> {
    if (!this.isConfigured()) throw new AiError("not-configured", "Chưa cấu hình ANTHROPIC_API_KEY", this.id);
    const res = await fetchWithTimeout(
      "https://api.anthropic.com/v1/messages",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-api-key": this.key,
          "anthropic-version": "2023-06-01",
        },
        body: JSON.stringify({
          model: this.model,
          max_tokens: req.maxTokens ?? 1200,
          temperature: req.temperature ?? 0.7,
          system: req.system,
          messages: [
            { role: "user", content: req.prompt + "\n\nChỉ trả về một đối tượng JSON hợp lệ, không thêm chữ nào khác." },
          ],
        }),
      },
      30000,
      this.id,
    );
    const text = await res.text();
    if (!res.ok) throw errorFromStatus(res.status, text, this.id);
    try {
      const data = JSON.parse(text) as { content?: { type: string; text?: string }[] };
      const out = (data.content ?? [])
        .filter((c) => c.type === "text")
        .map((c) => c.text)
        .join("");
      if (!out) throw new Error("empty");
      return out;
    } catch {
      throw new AiError("bad-output", "Claude không trả lời", this.id);
    }
  }
}
