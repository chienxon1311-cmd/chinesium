"use client";
// Màn học kiểu Duolingo (gọn trong một màn hình, hạn chế cuộn):
// thanh tiến độ trên cùng, nút KIỂM TRA ở đáy; đúng → xanh lá, sai → đỏ; câu sai được hỏi lại một lần cuối lượt.
// /hoc?l=1&b=3&p=0          → một nút trên bản đồ
// /hoc?l=1&b=3&mode=quiz&t=cloze,order → luyện tập tự chọn dạng bài (không ghi vào bản đồ)
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { BrandIcon } from "@/components/Brand";
import { DuoQuestion } from "@/components/DuoQuestion";
import { Mascot, MascotSays } from "@/components/Mascot";
import { SpeakerButton } from "@/components/Zh";
import { convertScript, toPinyin } from "@/lib/chinese";
import { getLesson } from "@/lib/hsk";
import { streakDays } from "@/lib/learner";
import { findNode, isNodeDone, type PathNode } from "@/lib/path";
import { QUIZ_TYPES, type QuizType } from "@/lib/quiz";
import { COMFORT, PRAISE, buildPracticeSession, buildSession, type SessionStep } from "@/lib/session";
import { playSfx, unlockSfx } from "@/lib/sfx";
import { RATE_VALUE, sayZh } from "@/lib/speech";
import { dayKey } from "@/lib/srs";
import { HAND } from "@/lib/hand-phrases";
import { addSentenceResult, completePathNode, getState, rateWord, seeWord, useAppState, useHydrated } from "@/lib/store";

type Phase = "play" | "done" | "streak" | "goal";

export function LessonSession() {
  const sp = useSearchParams();
  const level = Number(sp.get("l") ?? 1);
  const n = Number(sp.get("b") ?? 1);
  const part = Number(sp.get("p") ?? 0);
  const quiz = sp.get("mode") === "quiz";
  const round = sp.get("r") ?? "0";
  const types = (sp.get("t") ?? "cloze,order,grammar,translate,qa")
    .split(",")
    .filter((t): t is QuizType => QUIZ_TYPES.some((x) => x.type === t));
  const hydrated = useHydrated();
  const node = useMemo(() => (quiz ? undefined : findNode(level, n, part)), [quiz, level, n, part]);
  const lesson = getLesson(level, n);
  if ((!quiz && !node) || !lesson) {
    return (
      <div className="p-6 text-center">
        <p className="text-lg">Không tìm thấy phần học này.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand-600">
          ← Về trang chủ
        </Link>
      </div>
    );
  }
  if (!hydrated) return null;
  const key = quiz ? `quiz-${level}-${n}-${types.join(",")}-${round}` : node!.key;
  return <Session key={key} level={level} n={n} node={node} types={types} round={Number(round)} />;
}

function Session({ level, n, node, types, round }: { level: number; n: number; node?: PathNode; types: QuizType[]; round: number }) {
  const router = useRouter();
  const { settings } = useAppState();
  const backHref = node ? "/" : `/giao-trinh/bai?l=${level}&b=${n}&tab=quiz`;
  const [start] = useState(() => {
    const s = getState();
    const today = dayKey();
    return {
      at: Date.now(),
      redo: node ? isNodeDone(s, node) : true,
      firstToday: !s.activeDays.includes(today),
      doneToday: s.doneDays?.[today] ?? 0,
    };
  });
  const [queue, setQueue] = useState<SessionStep[]>(() => (node ? buildSession(node, start.redo) : buildPracticeSession(level, n, types)));
  const [pos, setPos] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [stats, setStats] = useState({ ok: 0, wrong: 0, combo: 0 });
  const [phase, setPhase] = useState<Phase>("play");
  const [quit, setQuit] = useState(false);
  const [msg, setMsg] = useState("");
  const [secs, setSecs] = useState(0);
  const [firstTry] = useState(() => new Set<string>());

  const step = queue[pos];

  // thẻ từ mới: đọc to khi mở
  useEffect(() => {
    if (phase !== "play" || !step) return;
    if (step.kind === "teach") {
      seeWord(step.w.id);
      void sayZh(step.w.zh, RATE_VALUE[settings.rate]);
    }
  }, [step, phase, settings.rate]);

  function check() {
    if (!step || step.kind !== "q" || result !== null) return;
    const q = step.q;
    const ok = q.kind === "choice" ? sel === q.answer : built.map((i) => q.pieces[i]).join("") === q.answer;
    setResult(ok);
    playSfx(ok ? "correct" : "wrong");
    const first = !firstTry.has(step.id);
    firstTry.add(step.id);
    if (first) {
      if (q.kind === "choice" && q.wordId) rateWord(q.wordId, ok ? "remembered" : "forgot");
      else addSentenceResult({ exerciseId: `path:${q.id}`, correct: ok });
    }
    const combo = ok ? stats.combo + 1 : 0;
    setStats((s) => ({ ok: s.ok + (ok ? 1 : 0), wrong: s.wrong + (ok ? 0 : 1), combo }));
    setMsg(
      ok
        ? combo >= 3 && combo % 2 === 1
          ? `${combo} câu đúng liền!`
          : PRAISE[Math.floor(Math.random() * PRAISE.length)]
        : COMFORT[Math.floor(Math.random() * COMFORT.length)],
    );
    // câu sai: hỏi lại một lần ở cuối lượt
    if (!ok && !step.id.includes("#retry")) setQueue((qs) => [...qs, { ...step, id: `${step.id}#retry` }]);
  }

  function next() {
    playSfx("tap");
    setSel(null);
    setBuilt([]);
    setResult(null);
    if (pos + 1 < queue.length) {
      setPos(pos + 1);
      return;
    }
    finish();
  }

  function finish() {
    setSecs(Math.round((Date.now() - start.at) / 1000));
    if (node) completePathNode(node.key, node.isLast ? node.lessonKey : undefined);
    playSfx("complete");
    setPhase("done");
  }

  const goal = settings.dailyGoal;
  const reachedNow = !!node && start.doneToday < goal && start.doneToday + 1 >= goal;

  function afterDone() {
    if (!node) return router.push(backHref);
    if (start.firstToday) setPhase("streak");
    else if (reachedNow) setPhase("goal");
    else router.push("/");
  }

  /* ---------- màn kết thúc ---------- */
  if (phase === "done") {
    const answered = stats.ok + stats.wrong;
    const acc = answered ? Math.round((stats.ok / answered) * 100) : 100;
    return (
      <Screen
        button={node ? "TIẾP TỤC" : "XONG"}
        onButton={afterDone}
        extra={
          !node
            ? { label: "Làm lượt mới", onClick: () => router.replace(`/hoc?l=${level}&b=${n}&mode=quiz&t=${types.join(",")}&r=${round + 1}`) }
            : undefined
        }
      >
        <Mascot mood={acc >= 80 ? "trophy" : "cheer"} size={170} className="mx-auto" />
        <p className="han-hand mt-2 text-center text-3xl text-brand-500">{acc >= 80 ? HAND.great : HAND.keepGoing}</p>
        <h1 className="animate-pop-in mt-1 text-center text-3xl font-extrabold text-navy">
          {!node ? "Xong lượt luyện tập!" : node.isLast ? "Hoàn thành cả bài!" : "Hoàn thành phần học!"}
        </h1>
        <p className="mt-1 text-center text-lg text-muted">{stats.wrong === 0 ? "Không sai câu nào — quá giỏi!" : "Mỗi ngày một chút là sẽ giỏi thôi!"}</p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          <Stat label="Câu đúng" value={`${stats.ok}`} icon="u-correct" color="#22946f" />
          <Stat label="Chính xác" value={`${acc}%`} icon="u-star" color="#4f7fd6" />
          <Stat label="Thời gian" value={`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`} icon="u-repeat" color="#c98a12" />
        </div>
      </Screen>
    );
  }
  if (phase === "streak") {
    const s = streakDays(getState().activeDays);
    return (
      <Screen button="TIẾP TỤC" onButton={() => (reachedNow ? setPhase("goal") : router.push("/"))}>
        <div className="animate-pop-in flex flex-col items-center text-center">
          <BrandIcon name="u-fire" size={120} />
          <p className="mt-2 text-7xl font-extrabold text-yellow-dark">{s}</p>
          <p className="text-2xl font-bold text-yellow-dark">ngày học liên tục!</p>
        </div>
        <WeekRow />
        <p className="han-hand mt-5 text-center text-2xl text-yellow-dark">{HAND.streak}</p>
        <p className="mt-1 text-center text-lg text-muted">Ngày mai học tiếp để giữ chuỗi nhé!</p>
      </Screen>
    );
  }
  if (phase === "goal") {
    return (
      <Screen button="TIẾP TỤC" onButton={() => router.push("/")}>
        <Mascot mood="trophy" size={170} className="animate-pop-in mx-auto" />
        <p className="han-hand mt-2 text-center text-2xl text-green-dark">{HAND.goal}</p>
        <h1 className="mt-1 text-center text-3xl font-extrabold text-navy">Đạt mục tiêu hôm nay!</h1>
        <p className="mt-2 text-center text-lg text-muted">Đã học đủ {goal} phần. Giỏi lắm!</p>
      </Screen>
    );
  }

  /* ---------- màn làm bài ---------- */
  const isQ = step?.kind === "q";
  const canCheck = isQ && (step.q.kind === "choice" ? sel !== null : built.length === step.q.pieces.length);
  const pct = Math.round(((pos + (result !== null ? 1 : 0)) / Math.max(1, queue.length)) * 100);

  return (
    <div className="app-bg fixed inset-0 z-40 flex flex-col" onPointerDown={unlockSfx}>
      {/* thanh trên */}
      <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 pb-1 pt-[max(10px,env(safe-area-inset-top))]">
        <button type="button" aria-label="Thoát" onClick={() => setQuit(true)} className="glass flex h-10 w-10 items-center justify-center rounded-full text-2xl text-muted">
          ×
        </button>
        <div className="glass h-4 flex-1 overflow-hidden rounded-full p-0.5">
          <div className="h-full rounded-full bg-gradient-to-r from-[#8ec8ff] to-[#4f7fd6] transition-all duration-500" style={{ width: `${Math.max(4, pct)}%` }} />
        </div>
        <span className="min-w-[2.5rem] text-right text-sm font-bold text-muted">
          {Math.min(pos + 1, queue.length)}/{queue.length}
        </span>
      </div>

      {/* nội dung */}
      <div className="mx-auto w-full max-w-xl flex-1 overflow-y-auto px-4 pb-36 pt-2">
        {step?.kind === "teach" && <TeachCard key={step.id} step={step} script={settings.script} />}
        {step?.kind === "grammar" && <GrammarCard step={step} script={settings.script} />}
        {step?.kind === "q" && <DuoQuestion key={`${step.id}-${pos}`} q={step.q} sel={sel} onSelect={setSel} built={built} onBuilt={setBuilt} result={result} />}
      </div>

      {/* thanh dưới */}
      <div
        className={`safe-bottom fixed inset-x-0 bottom-0 ${
          result === null
            ? "glass-strong"
            : result
              ? "animate-sheet-up border-t-2 border-green/40 bg-[#ddf6ec]/95 backdrop-blur"
              : "animate-sheet-up border-t-2 border-danger-600/30 bg-[#feecee]/95 backdrop-blur"
        }`}
      >
        <div className="mx-auto max-w-xl px-4 pb-3 pt-3">
          {result !== null && step?.kind === "q" && <Feedback ok={result} msg={msg} step={step} script={settings.script} showPinyin={settings.showPinyin} />}
          {isQ && result === null ? (
            <div className="flex gap-3">
              {step.q.kind === "order" && built.length > 0 && (
                <button type="button" onClick={() => setBuilt([])} className="btn3d glass-strong min-h-[54px] rounded-2xl !border-b-[#d6dbe8] px-4 font-bold text-navy">
                  Xếp lại
                </button>
              )}
              <BigButton disabled={!canCheck} onClick={check}>
                KIỂM TRA
              </BigButton>
            </div>
          ) : (
            <BigButton tone={result === false ? "danger" : result ? "success" : "primary"} onClick={next}>
              {result === false ? "ĐÃ HIỂU" : "TIẾP TỤC"}
            </BigButton>
          )}
        </div>
      </div>

      {quit && (
        <div className="fixed inset-0 z-50 flex items-end bg-navy/30 backdrop-blur-sm" onClick={() => setQuit(false)}>
          <div className="glass-strong animate-sheet-up safe-bottom w-full rounded-t-3xl p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto max-w-xl">
              <MascotSays mood="surprise">Khoan đã! Nếu thoát bây giờ, kết quả lượt này sẽ không được lưu.</MascotSays>
              <BigButton className="mt-4" onClick={() => setQuit(false)}>
                HỌC TIẾP
              </BigButton>
              <button type="button" onClick={() => router.push(backHref)} className="mt-2 min-h-[50px] w-full font-bold text-muted">
                Thoát
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- phản hồi đúng / sai (không dùng icon, chỉ dùng màu) ---------- */

function Feedback({
  ok,
  msg,
  step,
  script,
  showPinyin,
}: {
  ok: boolean;
  msg: string;
  step: Extract<SessionStep, { kind: "q" }>;
  script: "simplified" | "traditional";
  showPinyin: boolean;
}) {
  const q = step.q;
  const conv = (t: string) => convertScript(t, script);
  const right = q.kind === "choice" ? q.options[q.answer] : null;
  const ex = q.explain.zh;
  const showExample = !!ex && (q.kind === "order" || right?.text !== ex);
  return (
    <div className={`mb-2.5 ${ok ? "text-green-dark" : "text-danger-600"}`}>
      <p className="text-xl font-extrabold">{msg}</p>
      {!ok && (
        <p className="mt-0.5 text-base">
          <span className="font-bold">Đáp án đúng: </span>
          {q.kind === "order" ? (
            <span className="han text-xl">{conv(q.explain.zh)}</span>
          ) : right?.isZh ? (
            <span className="han text-xl">{conv(right.text)}</span>
          ) : (
            <span className="font-semibold">{right?.text}</span>
          )}
        </p>
      )}
      {showExample && ex && q.kind === "choice" && (
        <div className="mt-1 max-h-[22vh] overflow-y-auto rounded-xl bg-white/70 px-3 py-1.5 text-ink">
          <p className="han whitespace-pre-line text-lg leading-snug">{conv(ex)}</p>
          {showPinyin && <p className="pinyin text-sm">{toPinyin(ex.replace(/[AB]：/g, ""))}</p>}
          {q.explain.vi && <p className="text-sm text-muted">{q.explain.vi}</p>}
        </div>
      )}
      {q.kind === "order" && q.explain.vi && <p className="text-sm text-ink/80">{q.explain.vi}</p>}
      {q.explain.noteVi && (
        <p className="mt-1 flex items-start gap-1.5 text-sm opacity-90">
          <BrandIcon name="u-info" size={18} className="mt-0.5 shrink-0" /> {q.explain.noteVi}
        </p>
      )}
    </div>
  );
}

/* ---------- thẻ học (gọn, không phải cuộn) ---------- */

function Highlight({ text, word, script }: { text: string; word: string; script: "simplified" | "traditional" }) {
  const conv = (t: string) => convertScript(t, script);
  const i = text.indexOf(word);
  if (i < 0) return <>{conv(text)}</>;
  return (
    <>
      {conv(text.slice(0, i))}
      <mark className="rounded-md bg-[#fff3dc] px-0.5 text-brand-700 underline decoration-yellow decoration-[3px] underline-offset-4">{conv(word)}</mark>
      {conv(text.slice(i + word.length))}
    </>
  );
}

function TeachCard({ step, script }: { step: Extract<SessionStep, { kind: "teach" }>; script: "simplified" | "traditional" }) {
  const { w, g } = step;
  const [showG, setShowG] = useState(false);
  return (
    <div className="flex flex-col gap-3">
      <span className="flex w-fit items-center gap-1 rounded-full bg-lavender-soft px-3 py-1 text-sm font-extrabold tracking-wide text-[#6b55c8]">
        <BrandIcon name="u-star" size={18} /> TỪ MỚI
      </span>
      <div className="relative">
        <button type="button" onClick={() => sayZh(w.zh, 0.8)} className="glass-strong flex w-[66%] flex-col items-center rounded-3xl px-3 py-5">
          <span className="han text-6xl font-bold text-navy">{script === "traditional" ? w.zhTrad : w.zh}</span>
          <span className="pinyin mt-1 flex items-center gap-1.5 text-2xl">
            {w.py}
            <BrandIcon name="u-volume" size={22} />
          </span>
          <span className="mt-0.5 text-center text-lg font-semibold leading-snug text-ink">{w.vi}</span>
        </button>
        <Mascot mood="happy" size={124} className="absolute -right-1 top-3" />
      </div>
      {w.ex.zh && (
        <div className="glass flex items-start gap-3 rounded-2xl p-3.5">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-extrabold tracking-wide text-muted">TRONG CÂU MẪU</p>
            <p className="han text-2xl leading-snug text-navy">
              <Highlight text={w.ex.zh} word={w.zh} script={script} />
            </p>
            <p className="pinyin text-base">{w.ex.py || toPinyin(w.ex.zh)}</p>
            <p className="text-base">{w.ex.vi}</p>
          </div>
          <SpeakerButton text={w.ex.zh} />
        </div>
      )}
      {g && (
        <button type="button" onClick={() => setShowG(!showG)} className="glass rounded-2xl px-3.5 py-2.5 text-left">
          <span className="flex items-center gap-2 text-sm font-extrabold text-gold-600">
            <BrandIcon name="grammar" size={22} /> Ngữ pháp: {g.titleVi}
            <span className="ml-auto text-muted">{showG ? "▴" : "▾"}</span>
          </span>
          {showG && <span className="mt-1 block text-base text-ink">{g.explainVi}</span>}
        </button>
      )}
    </div>
  );
}

function GrammarCard({ step, script }: { step: Extract<SessionStep, { kind: "grammar" }>; script: "simplified" | "traditional" }) {
  const { g } = step;
  return (
    <div className="flex flex-col gap-3">
      <span className="flex w-fit items-center gap-1.5 rounded-full bg-[#fff3dc] px-3 py-1 text-sm font-extrabold tracking-wide text-gold-600">
        <BrandIcon name="grammar" size={20} /> MẪU NGỮ PHÁP
      </span>
      <MascotSays mood="think" size={76}>
        <span className="text-xl font-bold">{g.titleVi}</span>
      </MascotSays>
      <p className="text-base leading-snug">{g.explainVi}</p>
      {g.examples.slice(0, 3).map((e) => (
        <div key={e.zh} className="glass flex items-center gap-3 rounded-2xl px-3.5 py-2.5">
          <div className="min-w-0 flex-1">
            <p className="han text-xl leading-snug">{convertScript(e.zh, script)}</p>
            <p className="pinyin text-sm">{toPinyin(e.zh)}</p>
            <p className="text-sm text-muted">{e.vi}</p>
          </div>
          <SpeakerButton text={e.zh} />
        </div>
      ))}
    </div>
  );
}

/* ---------- linh tinh ---------- */

function BigButton({
  children,
  onClick,
  disabled,
  tone = "primary",
  className = "",
}: {
  children: React.ReactNode;
  onClick: () => void;
  disabled?: boolean;
  tone?: "primary" | "success" | "danger";
  className?: string;
}) {
  const c = tone === "success" ? "btn-success" : tone === "danger" ? "btn-danger" : "btn-primary";
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`btn3d ${c} min-h-[54px] w-full flex-1 rounded-2xl text-lg font-extrabold tracking-wide ${className}`}>
      {children}
    </button>
  );
}

function Screen({
  children,
  button,
  onButton,
  extra,
}: {
  children: React.ReactNode;
  button: string;
  onButton: () => void;
  extra?: { label: string; onClick: () => void };
}) {
  return (
    <div className="app-bg fixed inset-0 z-40 flex flex-col">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center overflow-y-auto px-5 py-8">{children}</div>
      <div className="safe-bottom mx-auto w-full max-w-xl px-4 pb-5">
        <BigButton onClick={onButton}>{button}</BigButton>
        {extra && (
          <button type="button" onClick={extra.onClick} className="mt-2 min-h-[48px] w-full font-bold text-brand-600">
            {extra.label}
          </button>
        )}
      </div>
    </div>
  );
}

function Stat({ label, value, icon, color }: { label: string; value: string; icon: "u-correct" | "u-star" | "u-repeat"; color: string }) {
  return (
    <div className="glass-strong animate-pop-in flex flex-col items-center rounded-2xl px-2 py-3">
      <BrandIcon name={icon} size={34} />
      <p className="mt-1 text-xl font-extrabold" style={{ color }}>
        {value}
      </p>
      <p className="text-xs font-semibold text-muted">{label}</p>
    </div>
  );
}

function WeekRow() {
  const days = new Set(getState().activeDays);
  const names = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
  const out = [];
  const d = new Date();
  d.setDate(d.getDate() - 6);
  for (let i = 0; i < 7; i++) {
    const k = dayKey(d.getTime());
    out.push({ name: names[d.getDay()], on: days.has(k), today: i === 6 });
    d.setDate(d.getDate() + 1);
  }
  return (
    <div className="glass-strong mx-auto mt-6 flex w-full max-w-sm justify-between rounded-2xl p-3">
      {out.map((x, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <span className={`text-sm font-bold ${x.today ? "text-yellow-dark" : "text-muted"}`}>{x.name}</span>
          <span className={`h-8 w-8 rounded-full ${x.on ? "bg-gradient-to-b from-[#ffd27a] to-[#f7b844]" : "bg-[#e7e9ee]"}`} />
        </div>
      ))}
    </div>
  );
}
