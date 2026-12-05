import "server-only";
import { AiError, cleanKey, errorFromStatus, fetchWithTimeout, type AiProvider, type GenerateRequest } from "./provider";

// Google Gemini (có gói miễn phí tại https://aistudio.google.com/apikey)
export class GeminiProvider implements AiProvider {
  readonly id = "gemini";
  readonly label = "Google Gemini";
  private noThinkingConfig = false;

  private get key() {
    return cleanKey(process.env.GEMINI_API_KEY);
  }
  private get model() {
    return process.env.GEMINI_MODEL?.trim() || "gemini-3.1-flash-lite";
  }

  isConfigured() {
    return this.key.length > 0;
  }

  async generateJson(req: GenerateRequest): Promise<string> {
    if (!this.isConfigured()) throw new AiError("not-configured", "Chưa cấu hình GEMINI_API_KEY", this.id);
    try {
      return await this.call(req, !this.noThinkingConfig);
    } catch (e) {
      // Một số model không nhận tham số "thinking" → thử lại không có tham số đó
      if (e instanceof AiError && e.code === "provider" && /thinking/i.test(e.message) && !this.noThinkingConfig) {
        this.noThinkingConfig = true;
        return this.call(req, false);
      }
      throw e;
    }
  }

  private async call(req: GenerateRequest, withThinking: boolean): Promise<string> {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(this.model)}:generateContent`;
    const generationConfig: Record<string, unknown> = {
      responseMimeType: "application/json",
      temperature: req.temperature ?? 0.7,
      maxOutputTokens: req.maxTokens ?? 1200,
    };
    // Suy nghĩ ít để phản hồi nhanh trong hội thoại
    if (withThinking) generationConfig.thinkingConfig = { thinkingLevel: "low" };
    const res = await fetchWithTimeout(
      url,
      {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-goog-api-key": this.key },
        body: JSON.stringify({
          systemInstruction: { parts: [{ text: req.system }] },
          contents: [{ role: "user", parts: [{ text: req.prompt }] }],
          generationConfig,
        }),
      },
      30000,
      this.id,
    );
    const body = await res.text();
    if (!res.ok) throw errorFromStatus(res.status, body, this.id);
    let data: {
      candidates?: { content?: { parts?: { text?: string; thought?: boolean }[] }; finishReason?: string }[];
      promptFeedback?: { blockReason?: string };
    };
    try {
      data = JSON.parse(body);
    } catch {
      throw new AiError("bad-output", "Gemini trả về dữ liệu lạ", this.id);
    }
    if (data.promptFeedback?.blockReason)
      throw new AiError("provider", `Gemini từ chối nội dung (${data.promptFeedback.blockReason})`, this.id);
    const parts = data.candidates?.[0]?.content?.parts ?? [];
    const text = parts
      .filter((p) => !p.thought && typeof p.text === "string")
      .map((p) => p.text)
      .join("");
    if (!text) throw new AiError("bad-output", "Gemini không trả lời", this.id);
    return text;
  }
}
