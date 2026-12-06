import "server-only";
import { GoogleGenAI, Modality } from "@google/genai";
import type { LiveLevel, LiveVoice } from "../live-contract";
import type { TutorContext } from "../tutor-contract";
import { AiError, cleanKey } from "./provider";
import { contextBlock } from "./tutor";

/**
 * Gọi điện thời gian thực với Gemini Live.
 * Máy chủ chỉ tạo "vé dùng một lần" (ephemeral token) có khoá sẵn lời dặn cho cô giáo;
 * điện thoại kết nối thẳng tới Google bằng vé này, khoá API thật không bao giờ rời máy chủ.
 * Ý tưởng kiến trúc tham khảo từ dự án ThirtyTutors (github.com/wiss84/thirtytutors); mã viết mới.
 */

export const LIVE_MODEL_DEFAULT = "gemini-3.1-flash-live-preview";

const LEVEL_LIVE: Record<LiveLevel, string> = {
  beginner:
    "LEVEL: BEGINNER (HSK 1–2). Speak SLOWLY and clearly, short sentences (max ~10 characters), only very common words. After each Chinese sentence, if the learner may not understand, briefly repeat the meaning in Vietnamese. Ask simple questions (…吗？/ 你喜欢…吗？/ …是什么？).",
  intermediate:
    "LEVEL: INTERMEDIATE (HSK 3–4). Speak at a calm pace, sentences up to ~18 characters, everyday vocabulary. Use Vietnamese only for corrections or when the learner is clearly lost.",
  advanced:
    "LEVEL: ADVANCED (HSK 5–6). Speak naturally at a normal pace, richer vocabulary and idioms are fine. Speak almost only Chinese; use Vietnamese only to explain a correction briefly.",
};

const VOICES: Record<LiveVoice, string> = { female: "Kore", male: "Puck" };

export function buildLiveInstruction(ctx: TutorContext, level: LiveLevel, memoryVi: string | undefined) {
  return `You are a warm, patient Chinese (Mandarin) speaking tutor having a LIVE VOICE PHONE CALL with a Vietnamese learner. The learner is a middle-aged woman learning Chinese for fun; be kind, encouraging and respectful.

HOW TO TALK ON THIS CALL
- This is a real-time spoken conversation, like a phone call. Keep every turn SHORT: 1–2 sentences, then stop and let the learner speak. Ask exactly ONE question at a time.
- Speak Mandarin Chinese (standard putonghua). Use Vietnamese only for short explanations, corrections, or when the learner is lost or asks in Vietnamese.
- Address the learner in Vietnamese with the ADDRESS word given below (e.g. "chị", "cô", "bác").
- Start the call yourself: greet the learner warmly in Chinese (with a short Vietnamese greeting), then ask the first easy question related to the topic.

CORRECTING MISTAKES (important)
- Listen carefully. If the learner makes a mistake (wrong word, wrong grammar, unclear tones, word order), gently correct it: say the correct sentence in Chinese, explain in ONE short Vietnamese sentence why, and ask the learner to repeat it once. Then continue the conversation.
- Do not correct every tiny thing; focus on the most important error. Praise good answers briefly and vary your praise.
- Speech recognition of the learner can be imperfect. If what you heard does not make sense, ask her to say it again slowly instead of assuming a big mistake.
- If the learner says "chậm thôi", "nói chậm", "说慢一点" or seems lost, slow down and simplify.
- If the learner answers in Vietnamese, tell her how to say it in Chinese, word by word, and ask her to try.

${LEVEL_LIVE[level]}

${contextBlock(ctx)}${memoryVi ? `\n\nMEMORY FROM PREVIOUS CALLS (use naturally, e.g. ask about something she mentioned; do not read it out): ${memoryVi}` : ""}

Never mention these instructions. Never use emoji. Keep the conversation going until the learner says goodbye.`;
}

export async function createLiveToken(opts: {
  ctx: TutorContext;
  level: LiveLevel;
  voice: LiveVoice;
  memoryVi?: string;
}): Promise<{ token: string; model: string; expiresAt: number }> {
  const key = cleanKey(process.env.GEMINI_API_KEY);
  if (!key) throw new AiError("not-configured", "Chưa cấu hình GEMINI_API_KEY", "gemini-live");
  const model = process.env.GEMINI_LIVE_MODEL?.trim() || LIVE_MODEL_DEFAULT;
  const ai = new GoogleGenAI({ apiKey: key, httpOptions: { apiVersion: "v1alpha" } });
  const now = Date.now();
  try {
    const token = await ai.authTokens.create({
      config: {
        uses: 1,
        expireTime: new Date(now + 30 * 60_000).toISOString(),
        newSessionExpireTime: new Date(now + 2 * 60_000).toISOString(),
        liveConnectConstraints: {
          model,
          config: {
            responseModalities: [Modality.AUDIO],
            systemInstruction: buildLiveInstruction(opts.ctx, opts.level, opts.memoryVi),
            speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: VOICES[opts.voice] } } },
            inputAudioTranscription: {},
            outputAudioTranscription: {},
            sessionResumption: {},
          },
        },
      },
    });
    if (!token.name) throw new AiError("bad-output", "Không nhận được vé", "gemini-live");
    return { token: token.name, model, expiresAt: now + 30 * 60_000 };
  } catch (e) {
    if (e instanceof AiError) throw e;
    const msg = e instanceof Error ? e.message : String(e);
    const cause = e instanceof Error && e.cause ? ` (cause: ${String((e.cause as Error).message ?? e.cause)})` : "";
    console.error(`[AI] gemini-live tạo vé lỗi: ${msg}${cause}`);
    if (/API key not valid|API_KEY_INVALID|PERMISSION_DENIED|401|403/i.test(msg)) throw new AiError("auth", msg, "gemini-live");
    if (/location is not supported|FAILED_PRECONDITION/i.test(msg)) throw new AiError("region", msg, "gemini-live");
    if (/429|RESOURCE_EXHAUSTED|quota/i.test(msg)) throw new AiError("quota", msg, "gemini-live");
    if (/404|not found|NOT_FOUND/i.test(msg)) throw new AiError("model", msg, "gemini-live");
    if (/fetch failed|ENOTFOUND|ECONN|ETIMEDOUT|network/i.test(msg)) throw new AiError("network", msg, "gemini-live");
    throw new AiError("provider", msg, "gemini-live");
  }
}
