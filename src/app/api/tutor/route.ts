import { generateJson } from "@/lib/ai";
import { accessDenied, aiErrorResponse, errorResponse, rateLimited, readJson } from "@/lib/ai/http";
import {
  REPORT_SYSTEM,
  TUTOR_SYSTEM,
  buildHintPrompt,
  buildReportPrompt,
  buildTurnPrompt,
  validateHint,
  validateReport,
  validateTurn,
} from "@/lib/ai/tutor";
import type { HistoryItem, TutorContext, TutorHintRequest, TutorReportRequest, TutorTurnRequest } from "@/lib/tutor-contract";
import type { MistakeCategory, SpeakingMode } from "@/lib/types";

const MODES: SpeakingMode[] = ["free", "scenario", "guided", "reflex"];
const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

function parseContext(o: Record<string, unknown>): TutorContext | null {
  const mode = o.mode as SpeakingMode;
  if (!MODES.includes(mode)) return null;
  const level = [1, 2, 3].includes(Number(o.level)) ? (Number(o.level) as 1 | 2 | 3) : 1;
  const words = Array.isArray(o.reviewWords) ? o.reviewWords.slice(0, 8) : [];
  const mistakes = Array.isArray(o.recentMistakes) ? o.recentMistakes.slice(0, 5) : [];
  const lf = o.lessonFocus as { title?: unknown; words?: unknown; grammar?: unknown } | undefined;
  const lessonFocus =
    lf && typeof lf.title === "string"
      ? {
          title: lf.title.slice(0, 80),
          words: (Array.isArray(lf.words) ? lf.words : []).slice(0, 25).map((w) => s(w, 40)).filter(Boolean),
          grammar: (Array.isArray(lf.grammar) ? lf.grammar : []).slice(0, 5).map((g) => s(g, 120)).filter(Boolean),
        }
      : undefined;
  return {
    lessonFocus,
    mode,
    scenarioId: typeof o.scenarioId === "string" ? o.scenarioId.slice(0, 40) : null,
    level,
    addressVi: s(o.addressVi, 12) || "bạn",
    learnerName: s(o.learnerName, 40) || undefined,
    reviewWords: words
      .map((w) => ({ zh: s((w as HistoryItem & { vi: string })?.zh, 20), vi: s((w as { vi?: string })?.vi, 60) }))
      .filter((w) => w.zh),
    recentMistakes: mistakes
      .map((m) => ({
        original: s((m as { original?: string })?.original, 80),
        correctedZh: s((m as { correctedZh?: string })?.correctedZh, 80),
      }))
      .filter((m) => m.original && m.correctedZh),
  };
}

function parseHistory(v: unknown): HistoryItem[] {
  if (!Array.isArray(v)) return [];
  return v
    .slice(-30)
    .map((h) => ({
      role: (h as HistoryItem)?.role === "learner" ? ("learner" as const) : ("ai" as const),
      zh: s((h as HistoryItem)?.zh, 300),
    }))
    .filter((h) => h.zh);
}

export async function POST(req: Request) {
  if (accessDenied(req)) return errorResponse("access-denied", 401);
  if (rateLimited(req)) return errorResponse("rate-limited", 429);
  const body = await readJson(req);
  if (!body || typeof body !== "object") return errorResponse("bad-request", 400);
  const o = body as Record<string, unknown>;
  const ctx = parseContext(o);
  if (!ctx) return errorResponse("bad-request", 400);

  try {
    if (o.action === "start" || o.action === "reply") {
      const learnerText = s(o.learnerText, 300).trim();
      if (o.action === "reply" && !learnerText) return errorResponse("bad-request", 400);
      const r: TutorTurnRequest = {
        ...ctx,
        action: o.action,
        history: parseHistory(o.history),
        learnerText,
        confidence: typeof o.confidence === "number" ? o.confidence : undefined,
        typed: o.typed === true,
        usedHint: o.usedHint === true,
      };
      const { data, provider } = await generateJson(
        { system: TUTOR_SYSTEM, prompt: buildTurnPrompt(r), temperature: 0.7, maxTokens: 1200 },
        validateTurn,
      );
      if (r.action === "start") {
        data.category = null;
        data.correction = null;
        data.needsConfirmation = false;
      }
      return Response.json({ ...data, provider });
    }

    if (o.action === "hint") {
      const r: TutorHintRequest = {
        ...ctx,
        action: "hint",
        history: parseHistory(o.history),
        hintRound: Math.min(5, Math.max(1, Number(o.hintRound) || 1)),
      };
      const { data, provider } = await generateJson(
        { system: TUTOR_SYSTEM, prompt: buildHintPrompt(r), temperature: 0.5, maxTokens: 700 },
        validateHint,
      );
      return Response.json({ ...data, provider });
    }

    if (o.action === "report") {
      const turns = Array.isArray(o.turns) ? o.turns.slice(-60) : [];
      const r: TutorReportRequest = {
        ...ctx,
        action: "report",
        durationMin: Math.max(0, Math.round(Number(o.durationMin) || 0)),
        hintsUsed: Math.max(0, Number(o.hintsUsed) || 0),
        turns: turns
          .map((t) => {
            const x = t as Record<string, unknown>;
            return {
              role: x.role === "learner" ? ("learner" as const) : ("ai" as const),
              zh: s(x.zh, 300),
              category: (typeof x.category === "string" ? x.category : null) as MistakeCategory | null,
              correctedZh: s(x.correctedZh, 160) || undefined,
              typed: x.typed === true,
            };
          })
          .filter((t) => t.zh),
      };
      const { data, provider } = await generateJson(
        { system: REPORT_SYSTEM, prompt: buildReportPrompt(r), temperature: 0.3, maxTokens: 2000 },
        validateReport,
      );
      return Response.json({ ...data, provider });
    }

    return errorResponse("bad-request", 400);
  } catch (e) {
    return aiErrorResponse(e);
  }
}
