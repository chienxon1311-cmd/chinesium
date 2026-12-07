"use client";
// Buổi luyện nói 1:1 với AI: AI nói → người học nói → AI nghe, sửa lỗi, hỏi tiếp…
import { BrandIcon } from "@/components/Brand";
import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import { getScenario } from "@/data/scenarios";
import { ApiClientError, tutorHint, tutorReport, tutorTurn } from "@/lib/api-client";
import { convertScript, hasChinese, toPinyin } from "@/lib/chinese";
import { computeLevel, findVocabInText, getRecentMistakes, getWeakWords } from "@/lib/learner";
import { MODES } from "@/lib/modes";
import { getLesson, lessonWords } from "@/lib/hsk";
import { getRecognizer, getSynthesizer, RATE_VALUE } from "@/lib/speech";
import type { SttErrorCode } from "@/lib/speech/types";
import {
  addMistake,
  getState,
  recordWeakWords,
  recordWordsUsed,
  saveSession,
  uid,
  updateSettings,
  useAppState,
} from "@/lib/store";
import type { HistoryItem, TutorContext } from "@/lib/tutor-contract";
import type { HintKeyword, SessionTurn, SpeakingMode, SpeakingSession as Session } from "@/lib/types";
import { VOCAB } from "@/data/vocab";
import { MicIcon } from "@/components/BottomNav";
import { SpeakerButton, ZhBlock } from "@/components/Zh";
import { Button, Notice, Spinner } from "@/components/ui";
import { useSystemState } from "@/components/SystemCheck";

type Phase =
  | "intro"
  | "thinking" // AI đang xử lý
  | "speaking" // AI đang nói
  | "ready" // chờ người học chạm micro
  | "listening" // đang nghe người học
  | "confirm" // hỏi lại khi nhận diện không chắc chắn
  | "paused"
  | "ending";

const MODE_IDS: SpeakingMode[] = ["free", "scenario", "guided", "reflex"];
const LOW_CONFIDENCE = 0.45;

const CATEGORY_LABEL: Record<string, { text: string; cls: string }> = {
  A: { text: "Rất tốt! Câu đúng và tự nhiên", cls: "bg-brand-50 text-brand-700" },
  B: { text: "Đúng rồi, có cách nói tự nhiên hơn", cls: "bg-gold-100 text-gold-600" },
  C: { text: "Dùng từ chưa đúng", cls: "bg-danger-50 text-danger-600" },
  D: { text: "Cần sửa ngữ pháp", cls: "bg-danger-50 text-danger-600" },
  E: { text: "AI chưa nghe rõ", cls: "bg-cream-dark text-muted" },
};

const STT_MESSAGES: Record<SttErrorCode, string> = {
  "not-supported": "Trình duyệt này chưa nghe được giọng nói. Bạn hãy gõ chữ để trả lời.",
  "not-allowed":
    "Chưa có quyền dùng micro. Trên iPhone: vào Cài đặt → Safari → Micro → chọn “Cho phép”; và bật Cài đặt → Cài đặt chung → Bàn phím → “Bật Đọc chính tả”. Sau đó tải lại trang.",
  "no-speech": "Chưa nghe thấy tiếng. Chạm vào micro và nói to, rõ hơn một chút nhé.",
  network: "Mất mạng nên chưa nhận được giọng nói. Hãy kiểm tra Wi-Fi/4G rồi thử lại.",
  "audio-capture": "Không tìm thấy micro trên máy. Bạn có thể gõ chữ để trả lời.",
  aborted: "",
  unknown: "Có lỗi khi nghe giọng nói. Hãy chạm micro để thử lại.",
};

export function SpeakingSession() {
  const params = useSearchParams();
  const router = useRouter();
  const app = useAppState();
  const settings = app.settings;
  const sys = useSystemState();

  const mode: SpeakingMode = MODE_IDS.includes(params.get("mode") as SpeakingMode)
    ? (params.get("mode") as SpeakingMode)
    : "free";
  const topicId = params.get("topic");
  const hskParam = params.get("hsk")?.match(/^(\d)-(\d{1,2})$/);
  const hskLesson = hskParam ? getLesson(Number(hskParam[1]), Number(hskParam[2])) : undefined;
  const hskLevel = hskParam ? Number(hskParam[1]) : 0;
  const scenario = getScenario(topicId);
  const modeInfo = MODES.find((m) => m.id === mode)!;

  const [phase, _setPhase] = useState<Phase>("intro");
  const phaseRef = useRef<Phase>("intro");
  const setPhase = (p: Phase) => {
    phaseRef.current = p;
    _setPhase(p);
  };
  const [turns, setTurns] = useState<SessionTurn[]>([]);
  const turnsRef = useRef<SessionTurn[]>([]);
  const [partial, setPartial] = useState("");
  const [pendingAsr, setPendingAsr] = useState<{ text: string; confidence?: number } | null>(null);
  const [error, setError] = useState<{ msg: string; retry?: () => void } | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [typing, _setTyping] = useState(false);
  const typingRef = useRef(false);
  const setTyping = (v: boolean) => {
    typingRef.current = v;
    _setTyping(v);
  };
  const [typed, setTyped] = useState("");
  const [hintBox, setHintBox] = useState<{
    hints: HintKeyword[];
    pattern: { zh: string; vi: string } | null;
    tipVi: string;
    loading?: boolean;
  } | null>(null);
  const [showPinyin, setShowPinyin] = useState(settings.showPinyin);
  const [showVi, setShowVi] = useState(settings.showVietnamese);

  const session = useRef<Session | null>(null);
  const ctxRef = useRef<TutorContext | null>(null);
  const autoBlocked = useRef(false);
  const hintRound = useRef(0);
  const usedHintForAnswer = useRef(false);
  const resumedAt = useRef<number | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const micOk = sys.mic !== false;

  const recognizer = getRecognizer();
  const synth = getSynthesizer();

  /* ---------- tiện ích ---------- */

  const commitTurns = useCallback((next: SessionTurn[]) => {
    turnsRef.current = next;
    setTurns(next);
    if (session.current) {
      session.current = { ...session.current, turns: next };
      saveSession(withTime(session.current));
    }
  }, []);

  function withTime(s: Session): Session {
    if (resumedAt.current != null) {
      const now = Date.now();
      s = { ...s, activeMs: s.activeMs + (now - resumedAt.current) };
      resumedAt.current = now;
    }
    session.current = s;
    return s;
  }

  function history(): HistoryItem[] {
    return turnsRef.current.map((t) => ({ role: t.role, zh: t.zh }));
  }

  const lastAi = [...turns].reverse().find((t) => t.role === "ai");

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [turns.length, hintBox, phase]);

  // Dừng micro/giọng đọc khi rời trang hoặc chuyển ứng dụng
  useEffect(() => {
    const onHide = () => {
      if (document.visibilityState === "hidden") pauseSession();
    };
    document.addEventListener("visibilitychange", onHide);
    return () => {
      document.removeEventListener("visibilitychange", onHide);
      recognizer.abort();
      synth.cancel();
      if (session.current && !session.current.endedAt) {
        withTime(session.current);
        saveSession(session.current);
        resumedAt.current = null;
        if (phaseRef.current !== "intro" && phaseRef.current !== "ending") phaseRef.current = "paused";
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* ---------- AI nói ---------- */

  async function speakAi(text: string, rate?: number) {
    recognizer.abort();
    if (sys.voice === false || !synth.isSupported()) {
      afterSpeak();
      return;
    }
    setPhase("speaking");
    try {
      await synth.speak(text, { rate: rate ?? RATE_VALUE[getState().settings.rate], lang: "zh-CN" });
    } catch {
      /* bị ngắt hoặc lỗi giọng đọc: vẫn tiếp tục */
    }
    if (phaseRef.current === "speaking") afterSpeak();
  }

  function afterSpeak() {
    if (phaseRef.current === "paused" || phaseRef.current === "ending") return;
    setPhase("ready");
    if (getState().settings.autoListen && micOk && !autoBlocked.current && !typingRef.current) {
      // nghỉ một nhịp ngắn để loa tắt hẳn trước khi bật micro
      setTimeout(() => {
        if (phaseRef.current === "ready") startListening(false);
      }, 350);
    }
  }

  /* ---------- Người học nói ---------- */

  function startListening(fromTap: boolean) {
    if (!micOk) {
      setTyping(true);
      return;
    }
    synth.cancel();
    setError(null);
    setInfo(null);
    setPartial("");
    setPhase("listening");
    recognizer.start("zh-CN", {
      onPartial: (t) => setPartial(t),
      onResult: (r) => {
        setPartial("");
        if (phaseRef.current !== "listening") return;
        if (typeof r.confidence === "number" && r.confidence > 0 && r.confidence < LOW_CONFIDENCE) {
          setPendingAsr(r);
          setPhase("confirm");
          return;
        }
        void sendLearner(r.text, { confidence: r.confidence });
      },
      onError: (code) => {
        setPartial("");
        if (phaseRef.current !== "listening") return;
        setPhase("ready");
        if (code === "not-allowed" && !fromTap) {
          // iPhone có thể chặn tự bật micro → chuyển sang chế độ chạm micro
          autoBlocked.current = true;
          setInfo("Chạm vào nút micro để trả lời.");
          return;
        }
        if (code === "not-supported" || code === "audio-capture") setTyping(true);
        if (code === "no-speech") setInfo(STT_MESSAGES[code]);
        else if (STT_MESSAGES[code]) setError({ msg: STT_MESSAGES[code] });
      },
    });
  }

  function stopListeningAndSend() {
    recognizer.stop(); // kết quả sẽ đến qua onResult
  }

  async function sendLearner(text: string, opts: { confidence?: number; typed?: boolean } = {}) {
    const clean = text.trim();
    if (!clean || !ctxRef.current) return;
    setPendingAsr(null);
    setHintBox(null);
    setError(null);
    setInfo(null);
    const learnerTurn: SessionTurn = {
      id: uid(),
      role: "learner",
      zh: clean,
      at: Date.now(),
      confidence: opts.confidence,
      typed: opts.typed,
    };
    const prevHistory = history();
    commitTurns([...turnsRef.current, learnerTurn]);
    await requestReply(learnerTurn, prevHistory, opts);
  }

  async function requestReply(
    learnerTurn: SessionTurn,
    prevHistory: HistoryItem[],
    opts: { confidence?: number; typed?: boolean },
  ) {
    setPhase("thinking");
    const usedHint = usedHintForAnswer.current;
    try {
      const res = await tutorTurn({
        ...ctxRef.current!,
        action: "reply",
        history: prevHistory,
        learnerText: learnerTurn.zh,
        confidence: opts.confidence,
        typed: opts.typed,
        usedHint,
      });
      if (phaseRef.current === "ending") return;
      usedHintForAnswer.current = false;
      hintRound.current = 0;
      const updatedLearner: SessionTurn = {
        ...learnerTurn,
        category: res.category ?? undefined,
        correction: res.correction ? { original: learnerTurn.zh, ...res.correction } : null,
        confirmGuessZh: res.needsConfirmation ? res.confirmGuessZh : null,
      };
      const aiTurn: SessionTurn = {
        id: uid(),
        role: "ai",
        zh: res.replyZh,
        vi: res.replyVi,
        at: Date.now(),
        feedbackVi: res.feedbackVi,
        hints: res.hints,
        pattern: res.pattern,
      };
      const next = turnsRef.current.map((t) => (t.id === learnerTurn.id ? updatedLearner : t));
      commitTurns([...next, aiTurn]);
      // lưu lỗi để ôn tập
      if (res.correction && res.category && ["B", "C", "D"].includes(res.category)) {
        addMistake({
          source: "speaking",
          category: res.category,
          original: learnerTurn.zh,
          correctedZh: res.correction.correctedZh,
          explanationVi: res.correction.explanationVi,
          topicId: topicId ?? undefined,
        });
      }
      if (session.current) {
        const used = new Set(session.current.wordsUsed);
        if (res.category !== "E") findVocabInText(learnerTurn.zh).forEach((id) => used.add(id));
        const newWords = [...session.current.newWords];
        for (const w of res.newWords) if (!newWords.some((x) => x.zh === w.zh)) newWords.push(w);
        session.current = { ...session.current, wordsUsed: [...used], newWords: newWords.slice(-30) };
        saveSession(withTime(session.current));
      }
      await speakAi(res.replyZh);
    } catch (e) {
      setPhase("ready");
      const msg = e instanceof ApiClientError ? e.messageVi : "Có lỗi xảy ra. Vui lòng thử lại.";
      setError({ msg, retry: () => void requestReply(learnerTurn, prevHistory, opts) });
    }
  }

  /* ---------- Bắt đầu / tạm dừng / kết thúc ---------- */

  async function begin() {
    synth.unlock(); // iPhone: mở khoá âm thanh trong lúc chạm
    const state = getState();
    const ctx: TutorContext = {
      mode,
      scenarioId: scenario?.id ?? null,
      level: computeLevel(state),
      addressVi: state.settings.addressVi || "bạn",
      learnerName: state.settings.learnerName || undefined,
      reviewWords: getWeakWords(state, 6).map((w) => ({ zh: w.zh, vi: w.vi })),
      recentMistakes: getRecentMistakes(state, 4),
      lessonFocus: hskLesson
        ? {
            title: `HSK ${hskLevel} lesson ${hskLesson.n} “${hskLesson.titleZh}” (${hskLesson.titleVi})`,
            words: lessonWords(hskLesson).map((w) => `${w.zh} – ${w.vi}`),
            grammar: hskLesson.grammar.map((g) => g.titleVi),
          }
        : undefined,
    };
    ctxRef.current = ctx;
    if (!session.current) {
      session.current = {
        id: uid(),
        mode,
        topicId: scenario?.id ?? (hskLesson ? `hsk-${hskLevel}-${hskLesson.n}` : null),
        startedAt: Date.now(),
        activeMs: 0,
        turns: [],
        hintsUsed: 0,
        wordsUsed: [],
        newWords: [],
      };
    }
    resumedAt.current = Date.now();
    await requestStart();
  }

  async function requestStart() {
    setError(null);
    setPhase("thinking");
    try {
      const res = await tutorTurn({ ...ctxRef.current!, action: "start", history: [] });
      const aiTurn: SessionTurn = {
        id: uid(),
        role: "ai",
        zh: res.replyZh,
        vi: res.replyVi,
        at: Date.now(),
        feedbackVi: res.feedbackVi,
        hints: res.hints,
        pattern: res.pattern,
      };
      commitTurns([aiTurn]);
      await speakAi(res.replyZh);
    } catch (e) {
      setPhase("intro");
      const msg = e instanceof ApiClientError ? e.messageVi : "Có lỗi xảy ra. Vui lòng thử lại.";
      setError({ msg, retry: () => void requestStart() });
    }
  }

  function pauseSession() {
    const p = phaseRef.current;
    if (p === "intro" || p === "ending" || p === "paused") return;
    recognizer.abort();
    synth.cancel();
    if (session.current) saveSession(withTime(session.current));
    resumedAt.current = null;
    setPartial("");
    setPhase("paused");
  }

  function resumeSession() {
    resumedAt.current = Date.now();
    setPhase("ready");
    setInfo("Tiếp tục nhé! Chạm “Nghe lại” để nghe câu hỏi, hoặc chạm micro để trả lời.");
  }

  async function endSession() {
    recognizer.abort();
    synth.cancel();
    const s = session.current;
    if (!s || !turnsRef.current.length) {
      router.push("/luyen-noi");
      return;
    }
    setPhase("ending");
    const finished: Session = { ...withTime(s), endedAt: Date.now(), turns: turnsRef.current };
    resumedAt.current = null;
    // ghi nhận từ vựng đã dùng và từ còn yếu
    recordWordsUsed(finished.wordsUsed);
    const learnerTurns = finished.turns.filter((t) => t.role === "learner");
    const weak = new Set<string>();
    for (const t of learnerTurns) {
      if (t.correction && (t.category === "C" || t.category === "D")) {
        const said = new Set(findVocabInText(t.zh));
        findVocabInText(t.correction.correctedZh).forEach((id) => !said.has(id) && weak.add(id));
      }
    }
    if (learnerTurns.length >= 2 && ctxRef.current) {
      try {
        const report = await tutorReport({
          ...ctxRef.current,
          action: "report",
          durationMin: Math.max(1, Math.round(finished.activeMs / 60000)),
          hintsUsed: finished.hintsUsed,
          turns: finished.turns.map((t) => ({
            role: t.role,
            zh: t.zh,
            category: t.category ?? null,
            correctedZh: t.correction?.correctedZh,
            typed: t.typed,
          })),
        });
        finished.report = report;
        for (const w of report.weakWords) {
          const v = VOCAB.find((x) => x.zh === w.zh);
          if (v) weak.add(v.id);
        }
      } catch (e) {
        finished.reportError = e instanceof ApiClientError ? e.messageVi : "Chưa tạo được báo cáo.";
      }
    }
    recordWeakWords([...weak]);
    saveSession(finished);
    session.current = finished;
    router.push(`/luyen-noi/bao-cao?id=${finished.id}`);
  }

  /* ---------- Hỗ trợ: nghe lại, nói chậm, gợi ý ---------- */

  function replay(slow: boolean) {
    if (!lastAi) return;
    if (phaseRef.current === "listening") recognizer.abort();
    void speakAi(lastAi.zh, slow ? 0.5 : undefined);
  }

  async function askHint() {
    if (!ctxRef.current || !lastAi) return;
    if (phaseRef.current === "listening") recognizer.abort();
    synth.cancel();
    setPhase("ready");
    hintRound.current += 1;
    usedHintForAnswer.current = true;
    if (session.current) session.current = { ...session.current, hintsUsed: session.current.hintsUsed + 1 };
    setHintBox({ hints: [], pattern: null, tipVi: "", loading: true });
    try {
      const res = await tutorHint({ ...ctxRef.current, action: "hint", history: history(), hintRound: hintRound.current });
      setHintBox({ hints: res.hints, pattern: res.pattern, tipVi: res.tipVi });
    } catch (e) {
      setHintBox(null);
      setError({ msg: e instanceof ApiClientError ? e.messageVi : "Chưa lấy được gợi ý." });
    }
  }

  function changeRate() {
    const order = ["slow", "normal", "natural"] as const;
    const next = order[(order.indexOf(settings.rate) + 1) % order.length];
    updateSettings({ rate: next });
  }

  /* ---------- Giao diện ---------- */

  const statusText: Record<Phase, string> = {
    intro: "",
    thinking: "Cô giáo đang suy nghĩ…",
    speaking: "Cô giáo đang nói…",
    ready: micOk && !typing ? "Chạm vào micro để trả lời" : "Gõ câu trả lời của bạn",
    listening: "Đang nghe… hãy nói bằng tiếng Trung",
    confirm: "Bạn kiểm tra lại câu vừa nói nhé",
    paused: "Đã tạm dừng",
    ending: "Đang tạo báo cáo buổi học…",
  };

  if (phase === "intro") {
    return (
      <div className="mx-auto flex min-h-[80vh] max-w-xl flex-col justify-center px-1 py-6">
        <div className="mb-6 flex flex-col items-center text-center">
          <TeacherAvatar phase="ready" big />
          <h1 className="mt-4 text-2xl font-bold text-brand-800">{hskLesson ? `HSK ${hskLevel} – Bài ${hskLesson.n}` : scenario ? scenario.titleVi : modeInfo.title}</h1>
          <p className="mt-1 text-base text-muted">
            {hskLesson ? `${hskLesson.titleZh} · ${hskLesson.titleVi} — ${modeInfo.title}` : scenario ? scenario.descVi : modeInfo.desc}
          </p>
        </div>
        <div className="glass mb-4 rounded-2xl p-4 text-base ">
          <p className="mb-2 font-semibold text-brand-800">Cách học:</p>
          <ol className="list-decimal space-y-1 pl-5 text-ink">
            <li>Cô giáo AI nói trước bằng tiếng Trung.</li>
            <li>Khi thấy chữ “Đang nghe…”, bạn trả lời bằng tiếng Trung.</li>
            <li>Không biết nói gì? Chạm “Gợi ý”.</li>
          </ol>
          <p className="mt-3 text-sm text-muted">
            Nên đeo tai nghe hoặc để điện thoại gần miệng. Lần đầu, iPhone sẽ hỏi quyền dùng micro — chọn “Cho phép”.
          </p>
        </div>
        {sys.ai !== "loading" && sys.ai && !sys.ai.aiReady && (
          <Notice tone="error" className="mb-3">
            AI chưa được kết nối nên chưa thể bắt đầu. Người cài đặt web cần thêm khoá API (GEMINI_API_KEY).
          </Notice>
        )}
        {sys.mic === false && (
          <Notice tone="warn" className="mb-3">
            Trình duyệt này chưa nghe được giọng nói, bạn sẽ gõ chữ để trả lời. Trên iPhone hãy mở bằng Safari.
          </Notice>
        )}
        {error && (
          <Notice tone="error" className="mb-3">
            {error.msg}
          </Notice>
        )}
        <Button
          className="min-h-[64px] w-full text-lg"
          disabled={sys.ai === "loading" || (sys.ai !== null && !sys.ai.aiReady)}
          onClick={() => {
            if (!micOk) setTyping(true);
            void begin();
          }}
        >
          {sys.ai === "loading" ? <Spinner /> : "Bắt đầu nói chuyện"}
        </Button>
        <Button variant="ghost" className="mt-2 w-full" onClick={() => router.push("/luyen-noi")}>
          Quay lại
        </Button>
      </div>
    );
  }

  const busy = phase === "thinking" || phase === "ending";

  return (
    <div className="fixed inset-0 flex flex-col bg-cream">
      {/* Thanh trên */}
      <header className="border-b border-cream-dark bg-white/95" style={{ paddingTop: "env(safe-area-inset-top)" }}>
        <div className="mx-auto flex max-w-xl items-center gap-2 px-3 py-2">
          {phase === "paused" ? (
            <button
              type="button"
              onClick={resumeSession}
              className="min-h-[44px] rounded-xl bg-brand-600 px-3 font-semibold text-white"
            >
              ▶ Tiếp tục
            </button>
          ) : (
            <button
              type="button"
              onClick={pauseSession}
              disabled={busy}
              className="min-h-[44px] rounded-xl border border-brand-200 px-3 font-semibold text-brand-700 disabled:opacity-40"
            >
              ⏸ Tạm dừng
            </button>
          )}
          <div className="min-w-0 flex-1 text-center">
            <p className="truncate text-sm font-semibold text-brand-800">
              {hskLesson ? `HSK ${hskLevel} – Bài ${hskLesson.n}` : scenario ? scenario.titleVi : modeInfo.title}
            </p>
          </div>
          <button
            type="button"
            onClick={() => void endSession()}
            disabled={phase === "ending"}
            className="min-h-[44px] rounded-xl border border-danger-600/30 px-3 font-semibold text-danger-600 disabled:opacity-40"
          >
            Kết thúc
          </button>
        </div>
        <div className="mx-auto flex max-w-xl items-center gap-3 px-3 pb-2">
          <TeacherAvatar phase={phase} />
          <p className="flex-1 text-base font-medium text-brand-700" aria-live="polite">
            {statusText[phase]}
          </p>
          <div className="flex gap-1">
            <ChipToggle on={showPinyin} onClick={() => setShowPinyin(!showPinyin)} label="Pinyin" />
            <ChipToggle on={showVi} onClick={() => setShowVi(!showVi)} label="Nghĩa" />
          </div>
        </div>
      </header>

      {/* Hội thoại */}
      <div ref={scrollRef} className="flex-1 overflow-y-auto">
        <div className="mx-auto flex max-w-xl flex-col gap-3 px-3 py-4">
          {turns.map((t, i) =>
            t.role === "ai" ? (
              <AiBubble key={t.id} turn={t} latest={i === turns.length - 1} showPinyin={showPinyin} showVi={showVi} />
            ) : (
              <LearnerBubble
                key={t.id}
                turn={t}
                showPinyin={showPinyin}
                script={settings.script}
                onConfirm={(guess) => void sendLearner(guess, { typed: true })}
              />
            ),
          )}
          {phase === "thinking" && (
            <div className="glass flex items-center gap-2 self-start rounded-2xl px-4 py-3 text-muted ">
              <Spinner className="text-brand-500" /> Đang suy nghĩ…
            </div>
          )}
          {hintBox && <HintCard box={hintBox} />}
          {phase === "ending" && (
            <div className="glass flex items-center gap-2 self-center rounded-2xl px-4 py-3 text-muted ">
              <Spinner className="text-brand-500" /> Đang tạo báo cáo buổi học…
            </div>
          )}
        </div>
      </div>

      {/* Bảng điều khiển */}
      <footer className="safe-bottom border-t border-cream-dark bg-white">
        <div className="mx-auto max-w-xl px-3 pt-3 pb-3">
          {error && (
            <Notice tone="error" className="mb-2 text-sm">
              {error.msg}
              {error.retry && (
                <button type="button" className="ml-2 font-semibold underline" onClick={() => error.retry?.()}>
                  Thử lại
                </button>
              )}
            </Notice>
          )}
          {info && !error && !typing && <p className="mb-2 text-center text-sm text-muted">{info}</p>}

          {phase === "listening" && (
            <div className="mb-2 min-h-[2.5rem] rounded-xl bg-brand-50 px-3 py-2 text-center">
              <span className="han text-xl">{partial ? convertScript(partial, settings.script) : "…"}</span>
            </div>
          )}

          {phase === "confirm" && pendingAsr && (
            <div className="mb-2 rounded-2xl border border-gold-300 bg-gold-100 p-3">
              <p className="text-sm text-muted">Mình nghe được (chưa chắc chắn):</p>
              <p className="han text-2xl">{convertScript(pendingAsr.text, settings.script)}</p>
              <p className="pinyin text-base">{toPinyin(pendingAsr.text)}</p>
              <div className="mt-2 flex gap-2">
                <Button
                  className="flex-1"
                  onClick={() => void sendLearner(pendingAsr.text, { confidence: pendingAsr.confidence })}
                >
                  Đúng, gửi đi
                </Button>
                <Button variant="secondary" className="flex-1" onClick={() => startListening(true)}>
                  Nói lại
                </Button>
              </div>
            </div>
          )}

          {typing ? (
            <form
              className="flex flex-col gap-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!typed.trim() || busy) return;
                void sendLearner(typed, { typed: true });
                setTyped("");
              }}
            >
              <textarea
                value={typed}
                onChange={(e) => setTyped(e.target.value)}
                rows={2}
                lang="zh"
                placeholder="Gõ câu trả lời…"
                className="han w-full rounded-2xl border border-brand-200 bg-cream px-4 py-3 text-xl outline-none focus:border-brand-500"
              />
              <div className="flex gap-2">
                <Button type="submit" className="flex-1" disabled={!typed.trim() || busy || phase === "paused"}>
                  Gửi
                </Button>
                {micOk && (
                  <Button variant="secondary" onClick={() => setTyping(false)}>
                    <MicIcon /> Dùng micro
                  </Button>
                )}
              </div>
              <div className="flex justify-center gap-2">
                <SmallAction label="Nghe lại" onClick={() => replay(false)} disabled={!lastAi || busy} />
                <SmallAction label="Gợi ý" onClick={() => void askHint()} disabled={!lastAi || busy || phase === "paused"} />
              </div>
            </form>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div className="flex flex-col gap-2">
                <SmallAction label="Nghe lại" icon={<BrandIcon name="u-repeat" size={26} />} onClick={() => replay(false)} disabled={!lastAi || busy} />
                <SmallAction label="Nói chậm" icon={<BrandIcon name="u-volume" size={26} />} onClick={() => replay(true)} disabled={!lastAi || busy} />
              </div>
              <MicButton
                phase={phase}
                disabled={busy || phase === "paused" || phase === "confirm" || !lastAi}
                onTap={() => {
                  if (phaseRef.current === "listening") stopListeningAndSend();
                  else startListening(true);
                }}
              />
              <div className="flex flex-col gap-2">
                <SmallAction
                  label="Gợi ý"
                  icon={<BrandIcon name="u-help" size={26} />}
                  onClick={() => void askHint()}
                  disabled={!lastAi || busy || phase === "paused"}
                />
                <SmallAction
                  label="Gõ chữ"
                  icon="⌨️"
                  onClick={() => {
                    recognizer.abort();
                    if (phaseRef.current === "listening") setPhase("ready");
                    setTyping(true);
                  }}
                />
              </div>
            </div>
          )}
          <p className="mt-2 text-center text-xs text-muted">
            Tốc độ AI nói:{" "}
            <button type="button" onClick={changeRate} className="font-semibold text-brand-700 underline">
              {settings.rate === "slow" ? "Chậm" : settings.rate === "normal" ? "Vừa phải" : "Tự nhiên"}
            </button>
          </p>
        </div>
      </footer>
    </div>
  );
}

/* ================= Thành phần con ================= */

function TeacherAvatar({ phase, big = false }: { phase: Phase; big?: boolean }) {
  const speaking = phase === "speaking";
  return (
    <div
      className={`relative flex shrink-0 items-center justify-center rounded-full bg-brand-600 text-white ${big ? "h-24 w-24" : "h-11 w-11"}`}
    >
      <span className={`han font-bold ${big ? "text-4xl" : "text-lg"}`}>林</span>
      {speaking && (
        <span className="absolute -right-1 -bottom-1 flex h-5 items-end gap-[2px] rounded-full bg-white px-1 py-0.5">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="speaking-bar w-[3px] rounded bg-brand-600"
              style={{ height: 10, animationDelay: `${i * 0.15}s` }}
            />
          ))}
        </span>
      )}
    </div>
  );
}

function ChipToggle({ on, onClick, label }: { on: boolean; onClick: () => void; label: string }) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={on}
      className={`min-h-[36px] rounded-full px-3 text-sm font-medium ${on ? "bg-brand-100 text-brand-700" : "bg-cream-dark text-muted line-through"}`}
    >
      {label}
    </button>
  );
}

function MicButton({ phase, disabled, onTap }: { phase: Phase; disabled: boolean; onTap: () => void }) {
  const listening = phase === "listening";
  return (
    <div className="flex flex-col items-center">
      <button
        type="button"
        onClick={onTap}
        disabled={disabled}
        aria-label={listening ? "Nói xong, gửi đi" : "Bắt đầu nói"}
        className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg transition active:scale-95 disabled:!bg-none disabled:bg-brand-200 disabled:shadow-none ${
          listening ? "listening-ring bg-danger-600" : "btn-primary"
        }`}
      >
        {listening ? <span className="h-7 w-7 rounded-md bg-white" aria-hidden /> : <MicIcon size={44} />}
      </button>
      <span className="mt-1 text-sm font-medium text-brand-700">{listening ? "Nói xong" : "Chạm để nói"}</span>
    </div>
  );
}

function SmallAction({
  label,
  icon,
  onClick,
  disabled,
}: {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className="glass-strong flex min-h-[48px] min-w-[92px] items-center justify-center gap-1 rounded-2xl px-3 text-sm font-semibold text-navy active:scale-95 disabled:opacity-40"
    >
      {icon && <span aria-hidden>{icon}</span>}
      {label}
    </button>
  );
}

function AiBubble({
  turn,
  latest,
  showPinyin,
  showVi,
}: {
  turn: SessionTurn;
  latest: boolean;
  showPinyin: boolean;
  showVi: boolean;
}) {
  return (
    <div className="w-full self-start">
      {turn.feedbackVi && <p className="mb-1 px-1 text-base italic text-brand-600">{turn.feedbackVi}</p>}
      <div className={`glass rounded-3xl rounded-tl-md p-4 ${latest ? "ring-2 ring-brand-200" : ""}`}>
        <ZhBlock zh={turn.zh} vi={turn.vi} size={latest ? "lg" : "md"} showPinyin={showPinyin} showVi={showVi} />
      </div>
      {latest && (turn.hints?.length || turn.pattern) ? (
        <div className="mt-2">
          <HintCard box={{ hints: turn.hints ?? [], pattern: turn.pattern ?? null, tipVi: "" }} />
        </div>
      ) : null}
    </div>
  );
}

function LearnerBubble({
  turn,
  showPinyin,
  script,
  onConfirm,
}: {
  turn: SessionTurn;
  showPinyin: boolean;
  script: "simplified" | "traditional";
  onConfirm: (guess: string) => void;
}) {
  const cat = turn.category ? CATEGORY_LABEL[turn.category] : null;
  const isZh = hasChinese(turn.zh);
  return (
    <div className="flex max-w-[92%] flex-col items-end self-end">
      <div className="rounded-3xl rounded-tr-md bg-brand-600 px-4 py-3 text-white">
        <p className={`${isZh ? "han text-xl" : "text-base"}`}>{isZh ? convertScript(turn.zh, script) : turn.zh}</p>
        {showPinyin && isZh && <p className="mt-0.5 text-sm italic text-brand-100">{toPinyin(turn.zh)}</p>}
        {turn.typed && <p className="mt-1 text-xs text-brand-100">(gõ chữ)</p>}
      </div>
      {cat && <span className={`mt-1 rounded-full px-3 py-1 text-sm font-medium ${cat.cls}`}>{cat.text}</span>}
      {turn.confirmGuessZh && (
        <div className="mt-2 w-full rounded-2xl border border-gold-300 bg-gold-100 p-3 text-left">
          <p className="text-sm text-muted">Có phải bạn muốn nói:</p>
          <ZhBlock zh={turn.confirmGuessZh} size="md" showVi={false} />
          <Button className="mt-2 w-full" onClick={() => onConfirm(turn.confirmGuessZh!)}>
            Đúng rồi
          </Button>
          <p className="mt-1 text-center text-xs text-muted">Nếu không đúng, chạm micro và nói lại.</p>
        </div>
      )}
      {turn.correction && <CorrectionCard turn={turn} />}
    </div>
  );
}

function CorrectionCard({ turn }: { turn: SessionTurn }) {
  const c = turn.correction!;
  return (
    <div className="glass mt-2 w-full rounded-2xl border border-cream-dark p-4 text-left ">
      <p className="text-sm text-muted">Bạn đã nói:</p>
      <p className="han mb-2 text-lg text-muted line-through decoration-danger-600/50">{c.original}</p>
      <p className="text-sm font-semibold text-brand-700">Nên nói:</p>
      <ZhBlock zh={c.correctedZh} vi={c.correctedVi} size="md" showPinyin showVi />
      {c.explanationVi && <p className="mt-2 rounded-xl bg-cream px-3 py-2 text-base">{c.explanationVi}</p>}
      {c.practiceZh && (
        <div className="mt-3 border-t border-cream-dark pt-3">
          <p className="text-sm font-semibold text-brand-700">Luyện thêm câu tương tự:</p>
          <ZhBlock zh={c.practiceZh} vi={c.practiceVi} size="sm" showPinyin showVi />
        </div>
      )}
    </div>
  );
}

function HintCard({
  box,
}: {
  box: { hints: HintKeyword[]; pattern: { zh: string; vi: string } | null; tipVi: string; loading?: boolean };
}) {
  if (box.loading)
    return (
      <div className="flex items-center gap-2 rounded-2xl border border-gold-300 bg-gold-100 px-4 py-3 text-base">
        <Spinner /> Đang lấy gợi ý…
      </div>
    );
  return (
    <div className="rounded-2xl border border-gold-300 bg-gold-100 p-3">
      <p className="mb-2 text-sm font-semibold text-gold-600">Gợi ý từ</p>
      {box.tipVi && <p className="mb-2 text-base">{box.tipVi}</p>}
      <div className="flex flex-wrap gap-2">
        {box.hints.map((h, i) => (
          <HintChip key={i} h={h} />
        ))}
      </div>
      {box.pattern && (
        <div className="mt-3 rounded-xl bg-white p-3">
          <p className="text-sm text-muted">Mẫu câu:</p>
          <ZhBlock zh={box.pattern.zh} vi={box.pattern.vi} size="md" showPinyin showVi />
        </div>
      )}
    </div>
  );
}

function HintChip({ h }: { h: HintKeyword }) {
  const { settings } = useAppState();
  return (
    <div className="glass flex items-center gap-2 rounded-xl py-1 pr-1 pl-3 ">
      <div>
        <p className="han text-lg leading-tight">{convertScript(h.zh, settings.script)}</p>
        <p className="pinyin text-sm leading-tight">{toPinyin(h.zh)}</p>
        <p className="text-sm text-muted">{h.vi}</p>
      </div>
      <SpeakerButton text={h.zh} />
    </div>
  );
}
