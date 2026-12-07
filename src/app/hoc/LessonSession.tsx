"use client";
// Màn học một nút trên bản đồ — kiểu Duolingo:
// thanh tiến độ trên cùng, nút KIỂM TRA ở đáy chuyển xanh/đỏ, câu sai được hỏi lại cuối lượt, màn ăn mừng + XP + chuỗi ngày.
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { DuoQuestion } from "@/components/DuoQuestion";
import { Mascot, MascotSays } from "@/components/Mascot";
import { SpeakerButton, SpeakerIcon } from "@/components/Zh";
import { convertScript, toPinyin } from "@/lib/chinese";
import { getLesson } from "@/lib/hsk";
import { findNode, isNodeDone, nodeXp } from "@/lib/path";
import { streakDays } from "@/lib/learner";
import { COMFORT, PRAISE, buildSession, type SessionStep } from "@/lib/session";
import { playSfx, unlockSfx } from "@/lib/sfx";
import { RATE_VALUE, sayZh } from "@/lib/speech";
import { dayKey } from "@/lib/srs";
import { addSentenceResult, completePathNode, getState, rateWord, seeWord, useAppState, useHydrated } from "@/lib/store";

type Phase = "play" | "done" | "streak" | "goal";

export function LessonSession() {
  const sp = useSearchParams();
  const level = Number(sp.get("l") ?? 1);
  const n = Number(sp.get("b") ?? 1);
  const part = Number(sp.get("p") ?? 0);
  const hydrated = useHydrated();
  const node = useMemo(() => findNode(level, n, part), [level, n, part]);
  const lesson = getLesson(level, n);
  if (!node || !lesson) {
    return (
      <div className="p-6 text-center">
        <p className="text-lg">Không tìm thấy phần học này.</p>
        <Link href="/" className="mt-4 inline-block font-semibold text-brand-700">
          ← Về trang chủ
        </Link>
      </div>
    );
  }
  if (!hydrated) return null;
  return <Session key={node.key} nodeKey={node.key} level={level} n={n} part={part} />;
}

function Session({ nodeKey, level, n, part }: { nodeKey: string; level: number; n: number; part: number }) {
  const router = useRouter();
  const { settings } = useAppState();
  const node = useMemo(() => findNode(level, n, part)!, [level, n, part]);
  const lesson = getLesson(level, n)!;
  // ghi lại trạng thái lúc bắt đầu (để biết là học lại, và có phải lần học đầu tiên trong ngày)
  const [start] = useState(() => {
    const s = getState();
    const today = dayKey();
    return {
      at: Date.now(),
      redo: isNodeDone(s, node),
      firstToday: !s.activeDays.includes(today),
      xpToday: s.xpDays[today] ?? 0,
    };
  });
  const [queue, setQueue] = useState<SessionStep[]>(() => buildSession(node, start.redo));
  const [secs, setSecs] = useState(0);
  const [pos, setPos] = useState(0);
  const [sel, setSel] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);
  const [stats, setStats] = useState({ ok: 0, wrong: 0, combo: 0, best: 0 });
  const [phase, setPhase] = useState<Phase>("play");
  const [quit, setQuit] = useState(false);
  const [msg, setMsg] = useState("");
  const [gained, setGained] = useState(0);
  const firstTry = useRef(new Set<string>());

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
    const first = !firstTry.current.has(step.id);
    firstTry.current.add(step.id);
    if (first) {
      if (q.kind === "choice" && q.wordId) rateWord(q.wordId, ok ? "remembered" : "forgot");
      else addSentenceResult({ exerciseId: `path:${q.id}`, correct: ok });
    }
    setStats((s) => {
      const combo = ok ? s.combo + 1 : 0;
      return { ok: s.ok + (ok ? 1 : 0), wrong: s.wrong + (ok ? 0 : 1), combo, best: Math.max(s.best, combo) };
    });
    const combo = ok ? stats.combo + 1 : 0;
    setMsg(
      ok
        ? combo >= 3 && combo % 2 === 1
          ? `🔥 ${combo} câu đúng liền!`
          : PRAISE[Math.floor(Math.random() * PRAISE.length)]
        : COMFORT[Math.floor(Math.random() * COMFORT.length)],
    );
    // câu sai: hỏi lại một lần ở cuối lượt (giống Duolingo, nhưng không lặp mãi)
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
    const perfect = stats.wrong === 0;
    const xp = nodeXp(node, start.redo, perfect);
    setGained(xp);
    setSecs(Math.round((Date.now() - start.at) / 1000));
    completePathNode(nodeKey, xp, node.isLast ? node.lessonKey : undefined);
    playSfx("complete");
    setPhase("done");
  }

  function afterDone() {
    const goal = settings.dailyGoal;
    if (start.firstToday) setPhase("streak");
    else if (start.xpToday < goal && start.xpToday + gained >= goal) setPhase("goal");
    else router.push("/");
  }

  function afterStreak() {
    const goal = settings.dailyGoal;
    if (start.xpToday < goal && start.xpToday + gained >= goal) setPhase("goal");
    else router.push("/");
  }

  /* ---------- màn kết thúc ---------- */
  if (phase === "done") {
    const answered = stats.ok + stats.wrong;
    const acc = answered ? Math.round((stats.ok / answered) * 100) : 100;
    return (
      <Screen
        button="TIẾP TỤC"
        onButton={afterDone}
      >
        <Mascot mood="cheer" size={150} className="mx-auto" />
        <h1 className="animate-pop-in mt-4 text-center text-3xl font-extrabold text-gold-600">
          {node.isLast ? "Hoàn thành cả bài!" : "Hoàn thành phần học!"}
        </h1>
        <p className="mt-1 text-center text-lg text-muted">
          {stats.wrong === 0 ? "Không sai câu nào — quá giỏi!" : "Mỗi ngày một chút là sẽ giỏi thôi!"}
        </p>
        <div className="mt-6 grid grid-cols-3 gap-3">
          <Stat color="#f9a51a" label="Tổng XP" value={`+${gained}`} icon="⚡" />
          <Stat color="#2e9e6a" label="Chính xác" value={`${acc}%`} icon="🎯" />
          <Stat color="#d8383b" label="Thời gian" value={`${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, "0")}`} icon="⏱" />
        </div>
      </Screen>
    );
  }
  if (phase === "streak") {
    const s = streakDays(getState().activeDays);
    return (
      <Screen button="TIẾP TỤC" onButton={afterStreak}>
        <div className="animate-pop-in text-center">
          <div className="text-[110px] leading-none">🔥</div>
          <p className="mt-2 text-7xl font-extrabold text-yellow-dark">{s}</p>
          <p className="text-2xl font-bold text-yellow-dark">ngày liên tục!</p>
        </div>
        <WeekRow />
        <p className="mt-5 text-center text-lg text-muted">Ngày mai học tiếp để giữ chuỗi nhé!</p>
      </Screen>
    );
  }
  if (phase === "goal") {
    return (
      <Screen button="TIẾP TỤC" onButton={() => router.push("/")}>
        <div className="animate-pop-in text-center">
          <div className="text-[100px] leading-none">🎁</div>
          <h1 className="mt-3 text-3xl font-extrabold text-brand-700">Đạt mục tiêu hôm nay!</h1>
          <p className="mt-2 text-lg text-muted">Đã đủ {settings.dailyGoal} XP. Giỏi lắm!</p>
        </div>
        <Mascot mood="cheer" size={110} className="mx-auto mt-6" />
      </Screen>
    );
  }

  /* ---------- màn làm bài ---------- */
  const isQ = step?.kind === "q";
  const canCheck =
    isQ && (step.q.kind === "choice" ? sel !== null : built.length === step.q.pieces.length);
  // tiến độ: số bước đã qua / tổng số bước (câu sai được thêm vào cuối nên tổng có thể tăng)
  const pct = Math.round(((pos + (result !== null ? 1 : 0)) / Math.max(1, queue.length)) * 100);

  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white" onPointerDown={unlockSfx}>
      {/* thanh trên */}
      <div className="mx-auto flex w-full max-w-xl items-center gap-3 px-4 pb-2 pt-[max(12px,env(safe-area-inset-top))]">
        <button type="button" aria-label="Thoát" onClick={() => setQuit(true)} className="flex h-11 w-11 items-center justify-center text-3xl text-muted">
          ×
        </button>
        <div className="h-4 flex-1 overflow-hidden rounded-full bg-cream-dark">
          <div className="h-full rounded-full bg-red transition-all duration-500" style={{ width: `${Math.max(4, pct)}%` }}>
            <div className="mx-2 mt-1 h-1 rounded-full bg-white/40" />
          </div>
        </div>
        {stats.combo >= 3 && <span className="text-sm font-bold text-yellow-dark">🔥{stats.combo}</span>}
      </div>

      {/* nội dung */}
      <div className="mx-auto w-full max-w-xl flex-1 overflow-y-auto px-4 pb-48 pt-3">
        {step?.kind === "teach" && <TeachCard step={step} script={settings.script} />}
        {step?.kind === "grammar" && <GrammarCard step={step} script={settings.script} />}
        {step?.kind === "q" && (
          <DuoQuestion key={`${step.id}-${pos}`} q={step.q} sel={sel} onSelect={setSel} built={built} onBuilt={setBuilt} result={result} />
        )}
        <p className="mt-6 text-center text-xs text-muted">
          HSK {level} · Bài {n}: {lesson.titleVi}
        </p>
      </div>

      {/* thanh dưới */}
      <div
        className={`safe-bottom fixed inset-x-0 bottom-0 border-t-2 ${
          result === null ? "border-cream-dark bg-white" : result ? "animate-sheet-up border-transparent bg-mint" : "animate-sheet-up border-transparent bg-danger-50"
        }`}
      >
        <div className="mx-auto max-w-xl px-4 pb-4 pt-4">
          {result !== null && step?.kind === "q" && (
            <div className="mb-3">
              <p className={`flex items-center gap-2 text-2xl font-extrabold ${result ? "text-green-dark" : "text-danger-600"}`}>
                <span className={`flex h-9 w-9 items-center justify-center rounded-full bg-white text-xl`}>{result ? "✓" : "✗"}</span>
                {msg}
              </p>
              {!result && (
                <div className="mt-2 text-danger-600">
                  <p className="text-sm font-bold">Đáp án đúng:</p>
                  {step.q.kind === "choice" ? (
                    <p className={step.q.options[step.q.answer].isZh ? "han text-2xl" : "text-xl font-semibold"}>
                      {step.q.options[step.q.answer].isZh
                        ? convertScript(step.q.options[step.q.answer].text, settings.script)
                        : step.q.options[step.q.answer].text}
                    </p>
                  ) : (
                    <p className="han text-2xl">{convertScript(step.q.explain.zh, settings.script)}</p>
                  )}
                  {step.q.explain.zh && (step.q.kind === "order" || step.q.options[step.q.answer].text !== step.q.explain.zh) && (
                    <div className="mt-1 rounded-xl bg-white/60 px-3 py-2">
                      {step.q.kind === "choice" && <p className="text-xs font-bold opacity-70">CÂU MẪU</p>}
                      {step.q.kind === "choice" && <p className="han text-lg">{convertScript(step.q.explain.zh, settings.script)}</p>}
                      {settings.showPinyin && <p className="pinyin text-sm opacity-80">{toPinyin(step.q.explain.zh)}</p>}
                      {step.q.explain.vi && <p className="text-base">{step.q.explain.vi}</p>}
                    </div>
                  )}
                </div>
              )}
              {step.q.explain.noteVi && (
                <p className={`mt-1 text-sm ${result ? "text-green-dark" : "text-danger-600"}`}>💡 {step.q.explain.noteVi}</p>
              )}
            </div>
          )}
          {isQ && result === null ? (
            <div className="flex gap-3">
              {step.q.kind === "order" && built.length > 0 && (
                <button type="button" onClick={() => setBuilt([])} className="btn3d min-h-[56px] rounded-2xl border-2 border-cream-dark bg-white px-4 font-bold text-navy">
                  XẾP LẠI
                </button>
              )}
              <BigButton disabled={!canCheck} onClick={check}>
                KIỂM TRA
              </BigButton>
            </div>
          ) : (
            <BigButton tone={result === false ? "red" : result ? "green" : "primary"} onClick={next}>
              {result === false ? "ĐÃ HIỂU" : "TIẾP TỤC"}
            </BigButton>
          )}
        </div>
      </div>

      {quit && (
        <div className="fixed inset-0 z-50 flex items-end bg-black/40" onClick={() => setQuit(false)}>
          <div className="animate-sheet-up safe-bottom w-full rounded-t-3xl bg-white p-5" onClick={(e) => e.stopPropagation()}>
            <div className="mx-auto max-w-xl">
              <MascotSays mood="sad">Khoan đã! Nếu thoát bây giờ, tiến độ của phần này sẽ không được lưu.</MascotSays>
              <BigButton className="mt-4" onClick={() => setQuit(false)}>
                HỌC TIẾP
              </BigButton>
              <button type="button" onClick={() => router.push("/")} className="mt-3 min-h-[52px] w-full font-bold text-danger-600">
                THOÁT
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------- thẻ học ---------- */

function Highlight({ text, word, script }: { text: string; word: string; script: "simplified" | "traditional" }) {
  const conv = (t: string) => convertScript(t, script);
  const i = text.indexOf(word);
  if (i < 0) return <>{conv(text)}</>;
  return (
    <>
      {conv(text.slice(0, i))}
      <mark className="rounded-md bg-brand-50 px-0.5 text-red underline decoration-brand-200 decoration-4 underline-offset-4">{conv(word)}</mark>
      {conv(text.slice(i + word.length))}
    </>
  );
}

function TeachCard({ step, script }: { step: Extract<SessionStep, { kind: "teach" }>; script: "simplified" | "traditional" }) {
  const { w, g } = step;
  return (
    <div className="flex flex-col gap-4">
      <span className="w-fit rounded-lg bg-brand-50 px-2.5 py-1 text-sm font-extrabold tracking-wide text-red">✨ TỪ MỚI</span>
      <div className="relative">
        <button
          type="button"
          onClick={() => sayZh(w.zh, 0.8)}
          className="flex w-[68%] flex-col items-center rounded-3xl border-2 border-cream-dark bg-white px-3 py-6 shadow-[0_4px_0_var(--color-cream-dark)]"
        >
          <span className="han text-6xl font-bold text-navy">{script === "traditional" ? w.zhTrad : w.zh}</span>
          <span className="pinyin mt-2 flex items-center gap-2 text-2xl">
            {w.py}
            <span className="text-red">
              <SpeakerIcon size={22} />
            </span>
          </span>
          <span className="mt-1 text-center text-lg font-semibold text-ink">{w.vi}</span>
        </button>
        <Mascot mood="happy" size={118} className="absolute -right-1 top-6" />
      </div>
      {w.ex.zh && (
        <div className="rounded-2xl border-2 border-cream-dark bg-white p-4">
          <p className="mb-1 text-xs font-extrabold tracking-wide text-muted">TRONG CÂU MẪU</p>
          <div className="flex items-start gap-3">
            <div className="flex-1">
              <p className="han text-2xl leading-relaxed text-navy">
                <Highlight text={w.ex.zh} word={w.zh} script={script} />
              </p>
              <p className="pinyin text-base">{w.ex.py || toPinyin(w.ex.zh)}</p>
              <p className="mt-1 text-lg">{w.ex.vi}</p>
            </div>
            <SpeakerButton text={w.ex.zh} />
          </div>
        </div>
      )}
      {g && (
        <div className="rounded-2xl border border-gold-300 bg-gold-100 p-4">
          <p className="text-sm font-extrabold text-gold-600">📐 NGỮ PHÁP: {g.titleVi}</p>
          <p className="mt-1 text-base">{g.explainVi}</p>
        </div>
      )}
    </div>
  );
}

function GrammarCard({ step, script }: { step: Extract<SessionStep, { kind: "grammar" }>; script: "simplified" | "traditional" }) {
  const { g } = step;
  return (
    <div className="flex flex-col gap-4">
      <span className="w-fit rounded-lg bg-gold-100 px-2.5 py-1 text-sm font-extrabold tracking-wide text-gold-600">📐 MẪU NGỮ PHÁP</span>
      <MascotSays mood="think">
        <span className="text-xl font-bold">{g.titleVi}</span>
      </MascotSays>
      <p className="text-lg">{g.explainVi}</p>
      {g.examples.map((e) => (
        <div key={e.zh} className="flex items-start gap-3 rounded-2xl border-2 border-cream-dark p-4">
          <div className="flex-1">
            <p className="han text-2xl">{convertScript(e.zh, script)}</p>
            <p className="pinyin text-base text-muted">{toPinyin(e.zh)}</p>
            <p className="mt-1 text-lg">{e.vi}</p>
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
  tone?: "green" | "red" | "primary";
  className?: string;
}) {
  const c = disabled
    ? "border-[#d3d7df] bg-gray text-muted"
    : tone === "red"
      ? "border-[#8a1b12] bg-danger-600 text-white"
      : tone === "green"
        ? "border-green-dark bg-green text-white"
        : "border-red-dark bg-red text-white";
  return (
    <button type="button" disabled={disabled} onClick={onClick} className={`btn3d min-h-[56px] w-full flex-1 rounded-2xl text-lg font-extrabold tracking-wide ${c} ${className}`}>
      {children}
    </button>
  );
}

function Screen({ children, button, onButton }: { children: React.ReactNode; button: string; onButton: () => void }) {
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-white">
      <div className="mx-auto flex w-full max-w-xl flex-1 flex-col justify-center overflow-y-auto px-5 py-8">{children}</div>
      <div className="safe-bottom mx-auto w-full max-w-xl px-4 pb-5">
        <BigButton onClick={onButton}>{button}</BigButton>
      </div>
    </div>
  );
}

function Stat({ color, label, value, icon }: { color: string; label: string; value: string; icon: string }) {
  return (
    <div className="animate-pop-in overflow-hidden rounded-2xl border-2" style={{ borderColor: color, background: color }}>
      <p className="py-1 text-center text-xs font-extrabold uppercase text-white">{label}</p>
      <p className="rounded-xl bg-white py-3 text-center text-xl font-extrabold" style={{ color }}>
        {icon} {value}
      </p>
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
    <div className="mx-auto mt-6 flex w-full max-w-sm justify-between rounded-2xl border-2 border-cream-dark p-3">
      {out.map((x, i) => (
        <div key={i} className="flex flex-col items-center gap-1">
          <span className={`text-sm font-bold ${x.today ? "text-yellow-dark" : "text-muted"}`}>{x.name}</span>
          <span
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-bold ${
              x.on ? "bg-yellow text-white" : "bg-cream-dark text-transparent"
            }`}
          >
            ✓
          </span>
        </div>
      ))}
    </div>
  );
}
