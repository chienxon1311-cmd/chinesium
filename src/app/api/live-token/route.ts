import { createLiveToken } from "@/lib/ai/live";
import { accessDenied, aiErrorResponse, errorResponse, rateLimited, readJson } from "@/lib/ai/http";
import { parseContext, s } from "@/lib/ai/parse-context";
import type { LiveLevel, LiveVoice } from "@/lib/live-contract";

const LEVELS: LiveLevel[] = ["beginner", "intermediate", "advanced"];

export async function POST(req: Request) {
  if (accessDenied(req)) return errorResponse("access-denied", 401);
  if (rateLimited(req, 6)) return errorResponse("rate-limited", 429);
  const body = (await readJson(req)) as Record<string, unknown> | null;
  if (!body) return errorResponse("bad-request", 400);
  const ctx = parseContext(body);
  if (!ctx) return errorResponse("bad-request", 400);
  const level = LEVELS.includes(body.liveLevel as LiveLevel) ? (body.liveLevel as LiveLevel) : "beginner";
  const voice: LiveVoice = body.voice === "male" ? "male" : "female";
  try {
    const res = await createLiveToken({ ctx, level, voice, memoryVi: s(body.memoryVi, 600) || undefined });
    return Response.json(res, { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return aiErrorResponse(e);
  }
}
