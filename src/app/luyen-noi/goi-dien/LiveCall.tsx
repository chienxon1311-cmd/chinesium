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
import { BrandIcon, type BrandIconName } from "@/components/Brand";
import { Mascot } from "@/components/Mascot";
import { topicIcon } from "@/lib/icon-map";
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
      ? scenario.titleVi
      : "Trò chuyện tự do";
  const teacher = voice === "female" ? "Cô giáo" : "Thầy giáo";

  /* ---------- giao diện ---------- */
  if (phase === "setup") {
    return (
      <div className="flex flex-col gap-4">
        <div>
          <button type="button" onClick={() => router.push("/luyen-noi")} className="flex min-h-[44px] items-center gap-1 text-base font-semibold text-brand-600">
            <ChevronLeft /> Quay lại
          </button>
          <div className="mt-1 flex items-center gap-3">
            <Mascot mood="speak" size={74} />
            <div>
              <h1 className="text-2xl font-extrabold text-navy">Luyện giao tiếp</h1>
              <p className="han-hand text-lg text-brand-600">我们来聊天吧！</p>
            </div>
          </div>
          <p className="mt-2 text-base text-muted">
            Nói chuyện liên tục như gọi điện thật với cô giáo Trúc Trúc: {address} cứ nói, cô nghe, trả lời và sửa lỗi ngay. Không cần bấm nút từng câu.
          </p>
        </div>
        {error && <Notice tone="error">{error}</Notice>}

        <div className="glass rounded-3xl p-5">
          <p className="mb-2 text-base font-semibold text-navy">Chủ đề</p>
          {hskLesson ? (
            <div className="flex items-center gap-2">
              <BrandIcon name={`hsk${hskLevel}` as BrandIconName} size={36} />
              <p className="text-lg">{topicLabel}</p>
            </div>
          ) : (
            <div className="glass-strong flex items-center gap-2 rounded-2xl pl-2">
              <BrandIcon name={topicIcon(topic)} size={34} />
              <select
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                className="min-h-[52px] w-full appearance-none bg-transparent pr-8 text-lg outline-none"
              >
                <option value="free">Trò chuyện tự do</option>
                {SCENARIOS.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.titleVi}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none -ml-8 pr-3 text-muted">▾</span>
            </div>
          )}
          <p className="mb-2 mt-4 text-base font-semibold text-navy">Cấp độ</p>
          <Segmented value={level} options={LEVEL_OPTIONS} onChange={setLevel} />
          <p className="mb-2 mt-4 text-base font-semibold text-navy">Giọng cô giáo</p>
          <Segmented
            value={voice}
            options={[
              { value: "female", label: "Giọng nữ" },
              { value: "male", label: "Giọng nam" },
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

        <div className="glass flex items-center gap-3 rounded-2xl px-4 py-3 text-base">
          <BrandIcon name="listen" size={36} />
          <p>
            Nên đeo tai nghe và ngồi chỗ yên tĩnh. Lần đầu, iPhone sẽ hỏi quyền dùng micro: chọn <b>Cho phép</b>.
          </p>
        </div>
        <Button className="min-h-[64px] rounded-full text-xl" onClick={() => void startCall()}>
          <PhoneIcon /> Bắt đầu gọi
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

  const talking = phase === "live" && aiTalking;
  const listening = phase === "live" && !aiTalking && !muted;
  // độ to dùng cho vòng tròn + sóng âm: tiếng cô giáo khi cô nói, tiếng micro khi mình nói
  const amp = talking ? Math.min(1, aiLevel * 2.2) : listening ? Math.min(1, micPeak * 3) : 0;
  const R = 104;
  const C = 2 * Math.PI * R;
  const status =
    phase === "connecting"
      ? `Đang gọi cho ${teacher.toLowerCase()}…`
      : phase === "dropped"
        ? "Cuộc gọi đã ngắt"
        : talking
          ? `${teacher} đang nói…`
          : muted
            ? "Micro đang tắt"
            : `Mời ${address} nói…`;
  const shown = lines.slice(-3);

  return (
    <div className="call-bg fixed inset-0 z-40 flex flex-col overflow-hidden">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col px-4 pb-[max(14px,env(safe-area-inset-bottom))] pt-[max(12px,env(safe-area-inset-top))]">
        {/* thanh trên */}
        <div className="flex items-center gap-3">
          <button type="button" aria-label="Kết thúc và quay lại" onClick={() => void endCall()} className="glass-strong flex h-11 w-11 items-center justify-center rounded-full text-navy">
            <ChevronLeft />
          </button>
          <div className="min-w-0 flex-1">
            <p className="flex items-center gap-1.5 text-lg font-extrabold text-navy">
              <Sparkle /> Luyện giao tiếp
            </p>
            <p className="truncate text-xs text-muted">{topicLabel}</p>
          </div>
          <span className="rounded-full bg-mint-soft px-3 py-1 font-mono text-base font-bold text-green-dark">{mmss}</span>
        </div>

        {/* cô giáo Trúc Trúc */}
        <div className="flex flex-col items-center pt-3">
          <div className="relative flex items-center justify-center">
            <Waves amp={amp} side="left" />
            <div className="relative h-[232px] w-[232px]">
              <svg viewBox="0 0 232 232" className="absolute inset-0 -rotate-90" aria-hidden>
                <circle cx="116" cy="116" r={R} fill="none" stroke="rgba(85,200,162,0.18)" strokeWidth="10" />
                <circle
                  cx="116"
                  cy="116"
                  r={R}
                  fill="none"
                  stroke="#55c8a2"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={C}
                  strokeDashoffset={C * (1 - (phase === "live" ? 0.55 + amp * 0.45 : 0.25))}
                  style={{ transition: "stroke-dashoffset 120ms linear" }}
                />
              </svg>
              <div className="absolute inset-[18px] flex items-end justify-center overflow-hidden rounded-full bg-gradient-to-b from-white to-[#eaf4ff] shadow-[inset_0_2px_10px_rgba(79,127,214,0.15)]">
                <Mascot mood={talking ? "happy" : phase === "dropped" ? "surprise" : listening ? "listen" : "confident"} size={178} className="-mb-1" />
              </div>
            </div>
            <Waves amp={amp} side="right" />
          </div>
          <p className="mt-2 text-sm font-medium text-muted">{teacher} Trúc Trúc</p>
          <p className="text-xl font-extrabold text-navy" aria-live="polite">
            {status}
          </p>
        </div>

        {error && (
          <Notice tone={phase === "dropped" ? "warn" : "error"} className="mt-3">
            {error}
          </Notice>
        )}

        {/* phụ đề */}
        <div ref={listRef} className="glass-strong mt-3 flex max-h-[30vh] min-h-[110px] flex-col gap-2.5 overflow-y-auto rounded-3xl p-4">
          {!shown.length && <p className="my-auto text-center text-base text-muted">Lời nói sẽ hiện ở đây…</p>}
          {shown.map((l) => (
            <div key={l.id} className={l.role === "ai" ? "" : "self-end text-right"}>
              <p className="text-xs font-semibold text-muted">{l.role === "ai" ? teacher : "Bạn"}</p>
              <p className={`han text-xl leading-snug ${l.role === "ai" ? "text-navy" : "text-brand-600"}`}>{convertScript(l.text, settings.script)}</p>
              {showPinyin && hasChinese(l.text) && <p className="pinyin text-sm">{toPinyin(l.text)}</p>}
            </div>
          ))}
        </div>
        <label className="mt-2 flex items-center gap-2 text-sm font-medium text-navy">
          <input type="checkbox" checked={showPinyin} onChange={(e) => setShowPinyin(e.target.checked)} className="h-5 w-5 accent-[#55c8a2]" />
          Hiện pinyin
        </label>

        <div className="flex-1" />

        {phase === "dropped" && (
          <Button className="mb-3 min-h-[56px] rounded-full text-lg" onClick={() => void startCall(true)}>
            <PhoneIcon /> Gọi lại
          </Button>
        )}

        {/* hàng nút tròn */}
        <div className="grid grid-cols-5 items-end gap-1">
          <RoundBtn label="Nói chậm" disabled={phase !== "live"} onClick={() => ask(ASK.slow)}>
            <TurtleIcon />
          </RoundBtn>
          <RoundBtn label="Giải thích" disabled={phase !== "live"} onClick={() => ask(ASK.explain)}>
            <BrandIcon name="u-help" size={30} />
          </RoundBtn>
          <RoundBtn label="Nói lại" disabled={phase !== "live"} onClick={() => ask(ASK.repeat)}>
            <RepeatIcon />
          </RoundBtn>
          <RoundBtn label={muted ? "Bật micro" : "Tắt micro"} disabled={phase !== "live"} onClick={() => setMuted(!muted)} active={muted}>
            <MicGlyph off={muted} />
          </RoundBtn>
          <button type="button" onClick={() => void endCall()} className="flex flex-col items-center gap-1">
            <span className="flex h-[66px] w-[66px] items-center justify-center rounded-full bg-gradient-to-b from-[#7fdcbc] to-[#3fb58d] text-white shadow-[0_10px_22px_rgba(85,200,162,0.45)] active:scale-95">
              <PhoneIcon down />
            </span>
            <span className="text-xs font-semibold text-navy">Kết thúc</span>
          </button>
        </div>
      </div>
    </div>
  );
}

/* ---------- các phần nhỏ của màn gọi ---------- */

function RoundBtn({
  label,
  children,
  onClick,
  disabled,
  active,
}: {
  label: string;
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
}) {
  return (
    <button type="button" onClick={onClick} disabled={disabled} className="flex flex-col items-center gap-1 disabled:opacity-50">
      <span className={`glass-strong flex h-14 w-14 items-center justify-center rounded-full active:scale-95 ${active ? "!bg-[#feecee]" : ""}`}>{children}</span>
      <span className="whitespace-nowrap text-xs font-semibold text-navy">{label}</span>
    </button>
  );
}

function Waves({ amp, side }: { amp: number; side: "left" | "right" }) {
  const base = side === "left" ? [0.35, 0.55, 0.8, 1, 0.7] : [0.7, 1, 0.8, 0.55, 0.35];
  return (
    <div className={`flex h-16 items-center gap-[5px] ${side === "left" ? "-mr-1" : "-ml-1"}`} aria-hidden>
      {base.map((k, i) => (
        <span
          key={i}
          className="w-[5px] rounded-full bg-gradient-to-b from-[#8ec8ff] to-[#4f7fd6] transition-all duration-100"
          style={{ height: `${10 + Math.round(amp * 50 * k)}px`, opacity: 0.45 + amp * 0.55 }}
        />
      ))}
    </div>
  );
}

function ChevronLeft() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="m15 5-7 7 7 7" />
    </svg>
  );
}
function Sparkle() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden>
      <path d="M12 2l2.2 6.3L20.5 10l-6.3 2.2L12 18.5l-2.2-6.3L3.5 10l6.3-1.7z" fill="#f7b844" />
      <path d="M19 15l.9 2.1L22 18l-2.1.9L19 21l-.9-2.1L16 18l2.1-.9z" fill="#ff9bb3" />
    </svg>
  );
}
function PhoneIcon({ down = false }: { down?: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="currentColor" aria-hidden style={down ? { transform: "rotate(135deg)" } : undefined}>
      <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1c0 1.25.2 2.45.57 3.57a1 1 0 0 1-.25 1z" />
    </svg>
  );
}
function TurtleIcon() {
  return (
    <svg width="32" height="32" viewBox="0 0 32 32" aria-hidden>
      <ellipse cx="15" cy="17" rx="9" ry="7" fill="#55c8a2" />
      <path d="M10 15.5h10M12 12.5l1.5 3-1.5 3.5M18 12.5l-1.5 3 1.5 3.5" stroke="#2fa07c" strokeWidth="1.4" fill="none" strokeLinecap="round" />
      <circle cx="26" cy="15" r="3.4" fill="#7fdcbc" />
      <circle cx="27" cy="14.3" r=".8" fill="#0b1529" />
      <rect x="8" y="22" width="3.4" height="4" rx="1.6" fill="#7fdcbc" />
      <rect x="18" y="22" width="3.4" height="4" rx="1.6" fill="#7fdcbc" />
    </svg>
  );
}
function RepeatIcon() {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="#1d2b4a" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <path d="M4 9h12l-3-3M20 15H8l3 3" />
    </svg>
  );
}
function MicGlyph({ off }: { off: boolean }) {
  return (
    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke={off ? "#e03445" : "#1d2b4a"} strokeWidth="2" strokeLinecap="round" aria-hidden>
      <rect x="8.6" y="2.8" width="6.8" height="11.6" rx="3.4" />
      <path d="M5.2 11.2a6.8 6.8 0 0 0 13.6 0M12 18v3.2" />
      {off && <path d="M4 4l16 16" />}
    </svg>
  );
}
