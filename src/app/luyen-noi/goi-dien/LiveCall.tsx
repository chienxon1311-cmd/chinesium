"use client";
// "Gọi điện với cô giáo": hội thoại giọng nói hai chiều, thời gian thực (Gemini Live).
// Ý tưởng tham khảo ThirtyTutors (github.com/wiss84/thirtytutors); mã viết mới cho web này.
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { SCENARIOS, getScenario } from "@/data/scenarios";
import { ApiClientError, getLiveToken, tutorReport } from "@/lib/api-client";
import { convertScript, hasChinese, toPinyin } from "@/lib/chinese";
import { getLesson, lessonWords } from "@/lib/hsk";
import { computeLevel, findVocabInText, getRecentMistakes, getWeakWords } from "@/lib/learner";
import type { LiveLevel, LiveVoice } from "@/lib/live-contract";
import { LiveAudio } from "@/lib/live/audio";
import { getState, recordWeakWords, recordWordsUsed, saveSession, uid, useAppState } from "@/lib/store";
import type { TutorContext } from "@/lib/tutor-contract";
import type { SessionTurn, SpeakingSession } from "@/lib/types";
import { Mascot } from "@/components/Mascot";
import { Button, Notice, Segmented, Spinner, Toggle } from "@/components/ui";

type Phase = "setup" | "connecting" | "live" | "dropped" | "ending";
interface Line {
  id: string;
  role: "ai" | "learner";
  text: string;
  done: boolean;
  at: number;
}

const LEVEL_OPTIONS: { value: LiveLevel; label: string }[] = [
  { value: "beginner", label: "Mới học" },
  { value: "intermediate", label: "Trung cấp" },
  { value: "advanced", label: "Nâng cao" },
];

// Lời nhờ cô giáo (gửi dạng chữ vào cuộc gọi, cô giáo sẽ trả lời bằng giọng nói)
const ASK = {
  slow: "（学生请求：请说慢一点，用更简单的句子再说一遍。）",
  explain: "（学生没听懂：请先用越南语简单解释你刚才说的话，再用中文慢慢说一遍。）",
  repeat: "（学生请求：请把你刚才的话再说一遍。）",
};

function levelFromHsk(level: number): LiveLevel {
  return level >= 5 ? "advanced" : level >= 3 ? "intermediate" : "beginner";
}

function buildMemory(sessions: SpeakingSession[]): string {
  const parts = [...sessions]
    .reverse()
    .filter((s) => s.report)
    .slice(0, 3)
    .map((s) => `${new Date(s.startedAt).toLocaleDateString("vi-VN")}: ${s.report!.summaryVi} Cần luyện thêm: ${s.report!.nextFocusVi}`);
  return parts.join(" | ").slice(0, 600);
}

export function LiveCall() {
  const params = useSearchParams();
  const router = useRouter();
  const app = useAppState();
  const settings = app.settings;

  const hskParam = params.get("hsk")?.match(/^(\d)-(\d{1,2})$/);
  const hskLevel = hskParam ? Number(hskParam[1]) : 0;
  const hskLesson = hskParam ? getLesson(hskLevel, Number(hskParam[2])) : undefined;
  const [topic, setTopic] = useState<string>(params.get("topic") ?? "free");
  const scenario = topic === "free" ? undefined : getScenario(topic);

  const [level, setLevel] = useState<LiveLevel>(() =>
    hskLevel ? levelFromHsk(hskLevel) : computeLevel(getState()) >= 3 ? "intermediate" : "beginner",
  );
  const [voice, setVoice] = useState<LiveVoice>("female");
  const [bargeIn, setBargeIn] = useState(false);
  const [phase, _setPhase] = useState<Phase>("setup");
  const phaseRef = useRef<Phase>("setup");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    _setPhase(p);
  };
  const [error, setError] = useState<string | null>(null);
  const [lines, _setLines] = useState<Line[]>([]);
  const linesRef = useRef<Line[]>([]);
  const setLines = (l: Line[]) => {
    linesRef.current = l;
    _setLines(l);
  };
  const [muted, _setMuted] = useState(false);
  const mutedRef = useRef(false);
  const setMuted = (v: boolean) => {
    mutedRef.current = v;
    _setMuted(v);
  };
  const [aiTalking, setAiTalking] = useState(false);
  const [micPeak, setMicPeak] = useState(0);
  const [aiLevel, setAiLevel] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [showPinyin, setShowPinyin] = useState(settings.showPinyin);

  const audioRef = useRef<LiveAudio | null>(null);
  const sessionRef = useRef<{ sendRealtimeInput: (p: Record<string, unknown>) => void; close: () => void } | null>(null);
  const ctxRef = useRef<TutorContext | null>(null);
  const startedAt = useRef<number>(0);
  const activeMs = useRef(0);
  const liveSince = useRef<number | null>(null);
  const wakeLock = useRef<{ release: () => Promise<void> } | null>(null);
  const listRef = useRef<HTMLDivElement | null>(null);
  const closingRef = useRef(false);

  /* ---------- phụ đề ---------- */
  function appendText(role: "ai" | "learner", text: string) {
    if (!text) return;
    const ls = [...linesRef.current];
    const last = ls[ls.length - 1];
    if (last && last.role === role && !last.done) {
      ls[ls.length - 1] = { ...last, text: last.text + text };
    } else {
      // dòng của người kia coi như đã xong
      if (last && !last.done) ls[ls.length - 1] = { ...last, done: true };
      ls.push({ id: uid(), role, text: text.trimStart(), done: false, at: Date.now() });
    }
    setLines(ls.slice(-60));
  }
  function finishLine(role?: "ai" | "learner") {
    const ls = [...linesRef.current];
    const last = ls[ls.length - 1];
    if (last && !last.done && (!role || last.role === role)) {
      ls[ls.length - 1] = { ...last, done: true };
      setLines(ls);
    }
  }

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [lines]);

  // đồng hồ + hiệu ứng nhân vật
  useEffect(() => {
    if (phase !== "live") return;
    let raf = 0;
    const tick = () => {
      const a = audioRef.current;
      if (a) {
        setAiTalking(a.speaking);
        setAiLevel(a.level());
      }
      setElapsed(activeMs.current + (liveSince.current ? Date.now() - liveSince.current : 0));
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [phase]);

  // rời trang thì ngắt cuộc gọi
  useEffect(
    () => () => {
      closingRef.current = true;
      sessionRef.current?.close();
      void audioRef.current?.close();
      void wakeLock.current?.release().catch(() => {});
    },
    [],
  );

  /* ---------- bắt đầu cuộc gọi ---------- */
  async function startCall(isRedial = false) {
    setError(null);
    setPhase("connecting");
    closingRef.current = false;
    const state = getState();
    const ctx: TutorContext = {
      mode: scenario ? "scenario" : "free",
      scenarioId: scenario?.id ?? null,
      level: computeLevel(state),
      addressVi: state.settings.addressVi || "bạn",
      learnerName: state.settings.learnerName || undefined,
      reviewWords: getWeakWords(state, 6).map((w) => ({ zh: w.zh, vi: w.vi })),
      recentMistakes: getRecentMistakes(state, 4),
      lessonFocus: hskLesson
        ? {
            title: `HSK ${hskLevel} lesson ${hskLesson.n} “${hskLesson.titleZh}” (${hskLesson.titleVi})`,
            words: lessonWords(hskLesson)
              .slice(0, 25)
              .map((w) => `${w.zh} – ${w.vi}`),
            grammar: hskLesson.grammar.map((g) => g.titleVi),
          }
        : undefined,
    };
    ctxRef.current = ctx;
    let memoryVi = buildMemory(state.sessions);
    if (isRedial) {
      const recent = linesRef.current
        .slice(-8)
        .map((l) => `${l.role === "ai" ? "Cô" : "Học viên"}: ${l.text}`)
        .join(" / ");
      memoryVi = `Cuộc gọi vừa bị ngắt giữa chừng, hãy nói tiếp tự nhiên (không chào lại dài dòng). Đoạn cuối: ${recent}`.slice(0, 600);
    }

    try {
      // 1) mở micro + âm thanh ngay trong lần chạm (yêu cầu của iPhone)
      if (!audioRef.current) {
        const audio = new LiveAudio();
        audioRef.current = audio;
        await audio.start();
      }
      const audio = audioRef.current;
      try {
        wakeLock.current = (await (navigator as unknown as { wakeLock?: { request: (t: string) => Promise<{ release: () => Promise<void> }> } }).wakeLock?.request("screen")) ?? null;
      } catch {
        /* không bắt buộc */
      }

      // 2) xin vé dùng một lần từ máy chủ
      const { token, model } = await getLiveToken({ ...ctx, liveLevel: level, voice, memoryVi: memoryVi || undefined });

      // 3) kết nối thẳng tới Gemini Live
      const { GoogleGenAI, Modality } = await import("@google/genai");
      const ai = new GoogleGenAI({ apiKey: token, httpOptions: { apiVersion: "v1alpha" } });
      const session = await ai.live.connect({
        model,
        config: { responseModalities: [Modality.AUDIO] },
        callbacks: {
          onmessage: (msg) => {
            const sc = msg.serverContent;
            if (sc?.interrupted) {
              audio.interrupt();
              finishLine("ai");
            }
            if (sc?.inputTranscription?.text) appendText("learner", sc.inputTranscription.text);
            if (sc?.outputTranscription?.text) appendText("ai", sc.outputTranscription.text);
            for (const part of sc?.modelTurn?.parts ?? []) {
              const d = part.inlineData;
              if (d?.data && d.mimeType?.startsWith("audio/")) {
                const rate = Number(d.mimeType.match(/rate=(\d+)/)?.[1] ?? 24000);
                audio.play(d.data, rate);
              }
            }
            if (sc?.turnComplete) finishLine("ai");
          },
          onerror: (e) => {
            console.error("[live] lỗi", e);
          },
          onclose: (e) => {
            if (closingRef.current) return;
            console.warn("[live] đóng", e?.code, e?.reason);
            pauseClock();
            if (phaseRef.current === "live" || phaseRef.current === "connecting") {
              setPhase("dropped");
              setError(
                e?.code === 1008 || /quota|exhaust/i.test(e?.reason ?? "")
                  ? "Cuộc gọi bị ngắt: AI miễn phí đã hết lượt tạm thời. Nghỉ một lát rồi gọi lại nhé."
                  : "Cuộc gọi đã bị ngắt (có thể do mạng hoặc đã gọi lâu). Bạn có thể gọi lại để nói tiếp.",
              );
            }
          },
        },
      });
      sessionRef.current = session as unknown as { sendRealtimeInput: (p: Record<string, unknown>) => void; close: () => void };

      // 4) gửi tiếng micro liên tục
      audio.onChunk = (b64, peak) => {
        setMicPeak(peak);
        if (mutedRef.current || phaseRef.current !== "live") return;
        if (!bargeIn && audio.speaking) return; // chống vọng tiếng: không gửi khi cô giáo đang nói
        try {
          session.sendRealtimeInput({ audio: { data: b64, mimeType: "audio/pcm;rate=16000" } });
        } catch {
          /* phiên đã đóng */
        }
      };

      if (!startedAt.current) startedAt.current = Date.now();
      liveSince.current = Date.now();
      setPhase("live");
      // để cô giáo chào trước
      session.sendRealtimeInput({
        text: isRedial ? "（电话刚才断了，请接着刚才的话题继续聊。）" : "（电话接通了。请先打招呼，然后问第一个问题。）",
      });
    } catch (e) {
      pauseClock();
      sessionRef.current?.close();
      sessionRef.current = null;
      const name = (e as Error)?.name;
      let msg = e instanceof ApiClientError ? e.messageVi : "Không gọi được cho cô giáo. Hãy kiểm tra mạng rồi thử lại.";
      if (name === "NotAllowedError")
        msg = "Chưa có quyền dùng micro. Trên iPhone: Cài đặt → Safari → Micro → “Cho phép”, rồi tải lại trang.";
      else if (name === "NotFoundError") msg = "Không tìm thấy micro trên máy.";
      setError(msg);
      setPhase(isRedial ? "dropped" : "setup");
      if (!isRedial) {
        await audioRef.current?.close();
        audioRef.current = null;
      }
    }
  }

  function pauseClock() {
    if (liveSince.current) activeMs.current += Date.now() - liveSince.current;
    liveSince.current = null;
  }

  function ask(text: string) {
    try {
      audioRef.current?.interrupt();
      sessionRef.current?.sendRealtimeInput({ text });
    } catch {
      /* bỏ qua */
    }
  }

  /* ---------- kết thúc ---------- */
  async function endCall() {
    closingRef.current = true;
    pauseClock();
    sessionRef.current?.close();
    sessionRef.current = null;
    await audioRef.current?.close();
    audioRef.current = null;
    void wakeLock.current?.release().catch(() => {});
    const turns: SessionTurn[] = linesRef.current
      .filter((l) => l.text.trim())
      .map((l) => ({ id: l.id, role: l.role, zh: l.text.trim(), at: l.at }));
    if (!turns.length) {
      setPhase("setup");
      return;
    }
    setPhase("ending");
    const finished: SpeakingSession = {
      id: uid(),
      mode: scenario ? "scenario" : "free",
      topicId: scenario?.id ?? (hskLesson ? `hsk-${hskLevel}-${hskLesson.n}` : null),
      startedAt: startedAt.current || Date.now(),
      endedAt: Date.now(),
      activeMs: activeMs.current,
      turns,
      hintsUsed: 0,
      wordsUsed: [...new Set(turns.filter((t) => t.role === "learner").flatMap((t) => findVocabInText(t.zh)))],
      newWords: [],
      live: true,
    };
    recordWordsUsed(finished.wordsUsed);
    if (turns.filter((t) => t.role === "learner").length >= 2 && ctxRef.current) {
      try {
        const report = await tutorReport({
          ...ctxRef.current,
          action: "report",
          durationMin: Math.max(1, Math.round(finished.activeMs / 60000)),
          hintsUsed: 0,
          turns: turns.slice(-60).map((t) => ({ role: t.role, zh: t.zh.slice(0, 280) })),
        });
        finished.report = report;
        const weak = new Set<string>();
        for (const w of report.weakWords) findVocabInText(w.zh).forEach((id) => weak.add(id));
        recordWeakWords([...weak]);
      } catch (e) {
        finished.reportError = e instanceof ApiClientError ? e.messageVi : "Chưa tạo được báo cáo.";
      }
    }
    saveSession(finished);
    router.push(`/luyen-noi/bao-cao?id=${finished.id}`);
  }

  const mmss = `${Math.floor(elapsed / 60000)}:${String(Math.floor((elapsed / 1000) % 60)).padStart(2, "0")}`;
  const address = settings.addressVi || "bạn";
  const topicLabel = hskLesson
    ? `HSK ${hskLevel} – Bài ${hskLesson.n}: ${hskLesson.titleZh} (${hskLesson.titleVi})`
    : scenario
      ? `${scenario.icon} ${scenario.titleVi}`
      : "💬 Trò chuyện tự do";

  /* ---------- giao diện ---------- */
  if (phase === "setup") {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <button type="button" onClick={() => router.push("/luyen-noi")} className="min-h-[44px] text-base font-medium text-brand-700">
            ← Quay lại
          </button>
          <h1 className="text-2xl font-bold text-brand-700">📞 Gọi điện với cô giáo</h1>
          <p className="mt-1 text-base text-muted">
            Nói chuyện liên tục như gọi điện thật: {address} cứ nói, cô giáo nghe, trả lời và sửa lỗi ngay. Không cần bấm nút từng câu.
          </p>
        </div>
        {error && <Notice tone="error">{error}</Notice>}

        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="mb-2 text-base font-semibold">Chủ đề</p>
          {hskLesson ? (
            <p className="text-lg">{topicLabel}</p>
          ) : (
            <select
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="min-h-[52px] w-full rounded-2xl border border-cream-dark bg-cream px-3 text-lg"
            >
              <option value="free">💬 Trò chuyện tự do</option>
              {SCENARIOS.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.icon} {s.titleVi}
                </option>
              ))}
            </select>
          )}
          <p className="mb-2 mt-4 text-base font-semibold">Cấp độ</p>
          <Segmented value={level} options={LEVEL_OPTIONS} onChange={setLevel} />
          <p className="mb-2 mt-4 text-base font-semibold">Giọng cô giáo</p>
          <Segmented
            value={voice}
            options={[
              { value: "female", label: "👩 Giọng nữ" },
              { value: "male", label: "👨 Giọng nam" },
            ]}
            onChange={setVoice}
          />
          <div className="mt-4">
            <Toggle
              checked={bargeIn}
              onChange={setBargeIn}
              label="Cho phép nói chen khi cô đang nói"
              description="Nên tắt nếu dùng loa ngoài (tránh cô giáo tự nghe lại tiếng của mình). Bật khi đeo tai nghe."
            />
          </div>
        </div>

        <Notice>
          🎧 Nên đeo tai nghe và ngồi chỗ yên tĩnh. Lần đầu, iPhone sẽ hỏi quyền dùng micro: chọn <b>Cho phép</b>.
        </Notice>
        <Button className="min-h-[64px] text-xl" onClick={() => void startCall()}>
          📞 Bắt đầu gọi
        </Button>
      </div>
    );
  }

  if (phase === "ending") {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-4 text-center">
        <Spinner />
        <p className="text-lg">Cô giáo đang viết nhận xét cho cuộc gọi…</p>
      </div>
    );
  }

  const ring = Math.round(8 + aiLevel * 40);
  return (
    <div className="-mx-4 -mb-32 -mt-3 flex min-h-[100dvh] flex-col gap-3 bg-navy px-4 pb-8 pt-[max(16px,env(safe-area-inset-top))] text-white">
      <div className="flex items-center justify-between">
        <span className="text-sm font-semibold text-white/80">✨ {topicLabel}</span>
        <span className="rounded-full bg-yellow px-3 py-1 font-mono text-base font-bold text-navy">{mmss}</span>
      </div>

      {/* nhân vật cô giáo */}
      <div className="flex flex-col items-center py-2">
        <div
          className="flex h-40 w-40 items-center justify-center overflow-hidden rounded-full bg-navy-700 transition-shadow duration-100"
          style={{ boxShadow: aiTalking ? `0 0 0 ${ring}px rgba(249,165,26,0.22)` : "0 0 0 6px rgba(255,255,255,0.06)" }}
          aria-hidden
        >
          <Mascot mood={aiTalking ? "happy" : phase === "dropped" ? "surprise" : "confident"} size={140} className="mt-6" />
        </div>
        <p className="mt-1 text-xs text-white/60">{voice === "female" ? "Cô giáo" : "Thầy giáo"} Gấu Trúc</p>
        <p className="mt-2 text-lg font-semibold text-white" aria-live="polite">
          {phase === "connecting"
            ? "Đang gọi cho cô giáo…"
            : phase === "dropped"
              ? "Cuộc gọi đã ngắt"
              : aiTalking
                ? "Cô giáo đang nói…"
                : muted
                  ? "Micro đang tắt"
                  : `Mời ${address} nói`}
        </p>
        {phase === "live" && !aiTalking && !muted && (
          <div className="mt-2 flex h-6 items-end gap-1" aria-hidden>
            {[0.6, 1, 0.8, 1, 0.6].map((k, i) => (
              <span
                key={i}
                className="w-2 rounded-full bg-yellow transition-all duration-100"
                style={{ height: `${Math.max(4, Math.min(24, micPeak * 80 * k))}px` }}
              />
            ))}
          </div>
        )}
      </div>

      {error && <Notice tone={phase === "dropped" ? "warn" : "error"}>{error}</Notice>}

      {/* phụ đề */}
      <div ref={listRef} className="flex max-h-[38vh] min-h-[120px] flex-col gap-2 overflow-y-auto rounded-3xl bg-white/[0.07] p-3">
        {!lines.length && <p className="text-center text-base text-white/60">Lời nói sẽ hiện ở đây…</p>}
        {lines.map((l) => {
          const zh = convertScript(l.text, settings.script);
          return (
            <div key={l.id} className={`max-w-[90%] rounded-2xl px-3 py-2 ${l.role === "ai" ? "self-start bg-white text-navy" : "self-end bg-yellow text-navy"}`}>
              <p className="text-xs text-muted">{l.role === "ai" ? "Cô giáo" : "Bạn"}</p>
              <p className="han text-xl leading-snug">{zh}</p>
              {showPinyin && hasChinese(l.text) && <p className="pinyin text-sm text-muted">{toPinyin(l.text)}</p>}
            </div>
          );
        })}
      </div>
      <label className="flex items-center gap-2 text-sm text-white/75">
        <input type="checkbox" checked={showPinyin} onChange={(e) => setShowPinyin(e.target.checked)} className="h-5 w-5" />
        Hiện pinyin
      </label>

      {phase === "live" && (
        <div className="grid grid-cols-3 gap-2">
          <Button variant="secondary" className="min-h-[56px] border-white/15 !bg-white/10 text-base !text-white" onClick={() => ask(ASK.slow)}>
            🐢 Nói chậm
          </Button>
          <Button variant="secondary" className="min-h-[56px] border-white/15 !bg-white/10 text-base !text-white" onClick={() => ask(ASK.explain)}>
            🇻🇳 Giải thích
          </Button>
          <Button variant="secondary" className="min-h-[56px] border-white/15 !bg-white/10 text-base !text-white" onClick={() => ask(ASK.repeat)}>
            🔁 Nói lại
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-2">
        {phase === "dropped" ? (
          <Button className="min-h-[60px] text-lg" onClick={() => void startCall(true)}>
            📞 Gọi lại
          </Button>
        ) : (
          <Button
            variant="secondary"
            className="min-h-[60px] border-white/15 !bg-white/10 text-lg !text-white"
            disabled={phase !== "live"}
            onClick={() => setMuted(!muted)}
          >
            {muted ? "🎙️ Bật micro" : "🔇 Tắt micro"}
          </Button>
        )}
        <Button className="min-h-[60px] text-lg" onClick={() => void endCall()}>
          ☎️ Kết thúc
        </Button>
      </div>
    </div>
  );
}
