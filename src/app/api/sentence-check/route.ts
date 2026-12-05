import { generateJson } from "@/lib/ai";
import { accessDenied, aiErrorResponse, errorResponse, rateLimited, readJson } from "@/lib/ai/http";
import { SENTENCE_SYSTEM, buildSentencePrompt, validateSentence } from "@/lib/ai/tutor";
import type { SentenceCheckRequest } from "@/lib/tutor-contract";

const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max).trim() : "");

export async function POST(req: Request) {
  if (accessDenied(req)) return errorResponse("access-denied", 401);
  if (rateLimited(req)) return errorResponse("rate-limited", 429);
  const body = (await readJson(req, 5000)) as Record<string, unknown> | null;
  if (!body) return errorResponse("bad-request", 400);
  const r: SentenceCheckRequest = {
    taskVi: s(body.taskVi, 300),
    targetZh: s(body.targetZh, 30) || undefined,
    referenceZh: s(body.referenceZh, 120) || undefined,
    learnerZh: s(body.learnerZh, 200),
    spoken: body.spoken === true,
  };
  if (!r.taskVi || !r.learnerZh) return errorResponse("bad-request", 400);
  try {
    const { data, provider } = await generateJson(
      { system: SENTENCE_SYSTEM, prompt: buildSentencePrompt(r), temperature: 0.2, maxTokens: 800 },
      validateSentence,
    );
    return Response.json({ ...data, provider });
  } catch (e) {
    return aiErrorResponse(e);
  }
}
