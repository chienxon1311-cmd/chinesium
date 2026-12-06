import "server-only";
import type { HistoryItem, TutorContext } from "@/lib/tutor-contract";
import type { SpeakingMode } from "@/lib/types";

const MODES: SpeakingMode[] = ["free", "scenario", "guided", "reflex"];
export const s = (v: unknown, max: number) => (typeof v === "string" ? v.slice(0, max) : "");

export function parseContext(o: Record<string, unknown>): TutorContext | null {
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

