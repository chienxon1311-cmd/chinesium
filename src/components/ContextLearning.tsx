"use client";
// "Học qua câu": học từ mới trong ngữ cảnh mẫu câu, xen kẽ điểm ngữ pháp của bài và câu hỏi kiểm tra ngay.
// Nhịp học: 4 từ (mỗi từ: nghĩa + câu mẫu + ngữ pháp liên quan) → kiểm tra điền từ → 1 điểm ngữ pháp → sắp xếp câu.
import { useMemo, useState } from "react";
import type { HskGrammar, HskLesson } from "@/data/hsk-types";
import type { VocabWord } from "@/data/vocab-types";
import { convertScript, toPinyin } from "@/lib/chinese";
import { lessonWords } from "@/lib/hsk";
import { clozeFor, grammarForWord, orderFor, shuffle, type Question } from "@/lib/quiz";
import { addSentenceResult, rateWord, seeWord, useAppState } from "@/lib/store";
import { QuizQuestion } from "./QuizQuestion";
import { Button } from "./ui";
import { SpeakerButton, ZhBlock } from "./Zh";

type Step =
  | { kind: "word"; w: VocabWord; g?: HskGrammar }
  | { kind: "grammar"; g: HskGrammar; idx: number }
  | { kind: "check"; q: Question };

const GROUP = 4;

function buildSteps(lesson: HskLesson): Step[] {
  const words = lessonWords(lesson);
  const rnd = Math.random;
  const steps: Step[] = [];
  const groups: VocabWord[][] = [];
  for (let i = 0; i < words.length; i += GROUP) groups.push(words.slice(i, i + GROUP));
  groups.forEach((grp, gi) => {
    for (const w of grp) steps.push({ kind: "word", w, g: grammarForWord(lesson, w) });
    for (const w of shuffle(grp, rnd)) {
      const q = clozeFor(w, words, rnd);
      if (q) steps.push({ kind: "check", q });
    }
    // sau mỗi nhóm từ: một điểm ngữ pháp (lần lượt) + sắp xếp câu theo mẫu đó
    const g = lesson.grammar[gi % Math.max(1, lesson.grammar.length)];
    if (g && gi < lesson.grammar.length) {
      steps.push({ kind: "grammar", g, idx: gi });
      const ex = g.examples[Math.floor(rnd() * g.examples.length)];
      const oq = ex && orderFor({ zh: ex.zh, vi: ex.vi, note: `Ngữ pháp: ${g.titleVi}` }, `ctx-order:${lesson.n}:${gi}`, rnd);
      if (oq) steps.push({ kind: "check", q: oq });
    }
  });
  // điểm ngữ pháp còn lại (bài ít từ nhưng nhiều ngữ pháp)
  for (let gi = groups.length; gi < lesson.grammar.length; gi++) {
    const g = lesson.grammar[gi];
    steps.push({ kind: "grammar", g, idx: gi });
    const ex = g.examples[0];
    const oq = ex && orderFor({ zh: ex.zh, vi: ex.vi, note: `Ngữ pháp: ${g.titleVi}` }, `ctx-order:${lesson.n}:${gi}`, rnd);
    if (oq) steps.push({ kind: "check", q: oq });
  }
  return steps;
}

function Highlight({ text, word }: { text: string; word: string }) {
  const { settings } = useAppState();
  const conv = (t: string) => convertScript(t, settings.script);
  const i = text.indexOf(word);
  if (i < 0) return <span>{conv(text)}</span>;
  return (
    <span>
      {conv(text.slice(0, i))}
      <mark className="rounded-md bg-gold-100 px-1 text-brand-800">{conv(word)}</mark>
      {conv(text.slice(i + word.length))}
    </span>
  );
}

export function ContextLearning({ level, lesson, onDone }: { level: number; lesson: HskLesson; onDone: () => void }) {
  const { settings } = useAppState();
  const [seed, setSeed] = useState(0);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const steps = useMemo(() => buildSteps(lesson), [lesson, seed]);
  const [i, setI] = useState(-1);
  const [score, setScore] = useState({ ok: 0, all: 0 });

  if (i === -1) {
    const nWords = lessonWords(lesson).length;
    return (
      <div className="flex flex-col gap-3">
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <p className="text-lg font-semibold text-brand-800">📚 Học từ mới qua mẫu câu</p>
          <p className="mt-2 text-base">
            Mỗi từ được học <b>trong câu mẫu</b>, kèm <b>điểm ngữ pháp</b> liên quan của bài. Cứ {GROUP} từ sẽ có câu hỏi điền từ để nhớ ngay, sau đó học một mẫu ngữ pháp và tự sắp xếp câu.
          </p>
          <p className="mt-2 text-sm text-muted">
            Bài này: {nWords} từ · {lesson.grammar.length} điểm ngữ pháp · khoảng {Math.ceil(steps.length * 0.4)} phút
          </p>
        </div>
        <Button className="min-h-[60px] text-lg" onClick={() => setI(0)}>
          ▶ Bắt đầu học
        </Button>
      </div>
    );
  }

  const step = steps[i];
  const next = () => setI((x) => x + 1);
  const progress = (
    <div className="h-2 overflow-hidden rounded-full bg-cream-dark">
      <div className="h-full bg-brand-500" style={{ width: `${(i / steps.length) * 100}%` }} />
    </div>
  );

  if (!step) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-sm">
        <p className="text-5xl">🌟</p>
        <p className="text-xl font-semibold text-brand-800">Học xong bài {lesson.n}!</p>
        <p className="text-base text-muted">
          Trả lời đúng {score.ok}/{score.all} câu kiểm tra.
        </p>
        <Button className="w-full" onClick={onDone}>
          🎯 Sang phần Luyện tập
        </Button>
        <Button
          variant="ghost"
          className="w-full"
          onClick={() => {
            setSeed((s) => s + 1);
            setI(0);
            setScore({ ok: 0, all: 0 });
          }}
        >
          Học lại từ đầu
        </Button>
      </div>
    );
  }

  if (step.kind === "word") {
    const w = step.w;
    return (
      <div className="flex flex-col gap-3">
        {progress}
        <div className="rounded-3xl bg-white p-5 shadow-sm">
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="han text-4xl font-semibold text-brand-800">{settings.script === "traditional" ? w.zhTrad : w.zh}</p>
              <p className="pinyin text-lg text-muted">{w.py}</p>
            </div>
            <SpeakerButton text={w.zh} big />
          </div>
          <p className="mt-2 text-xl">
            <span className="mr-2 rounded-lg bg-cream px-2 py-0.5 text-sm text-muted">{w.pos}</span>
            {w.vi}
          </p>
        </div>

        {w.ex.zh && (
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="mb-1 text-sm font-semibold text-muted">TRONG CÂU MẪU</p>
            <div className="flex items-start justify-between gap-2">
              <p className="han text-2xl leading-snug">
                <Highlight text={w.ex.zh} word={w.zh} />
              </p>
              <SpeakerButton text={w.ex.zh} />
            </div>
            {settings.showPinyin && <p className="pinyin mt-1 text-base text-muted">{toPinyin(w.ex.zh)}</p>}
            <p className="mt-1 text-base">{w.ex.vi}</p>
          </div>
        )}

        {step.g && (
          <div className="rounded-3xl border-2 border-gold-300 bg-gold-100/50 p-5">
            <p className="mb-1 text-sm font-semibold text-gold-600">NGỮ PHÁP LIÊN QUAN</p>
            <p className="text-lg font-semibold text-brand-800">{step.g.titleVi}</p>
            <p className="mt-1 text-base">{step.g.explainVi}</p>
            {step.g.examples[0] && <ZhBlock zh={step.g.examples[0].zh} vi={step.g.examples[0].vi} size="sm" showPinyin showVi className="mt-2" />}
          </div>
        )}

        <Button
          className="min-h-[60px] text-lg"
          onClick={() => {
            seeWord(w.id);
            next();
          }}
        >
          Đã hiểu →
        </Button>
      </div>
    );
  }

  if (step.kind === "grammar") {
    const g = step.g;
    return (
      <div className="flex flex-col gap-3">
        {progress}
        <div className="rounded-3xl border-2 border-gold-300 bg-white p-5 shadow-sm">
          <p className="mb-1 text-sm font-semibold text-gold-600">MẪU NGỮ PHÁP {step.idx + 1}</p>
          <p className="text-xl font-semibold text-brand-800">{g.titleVi}</p>
          <p className="mt-2 text-base">{g.explainVi}</p>
          <div className="mt-3 flex flex-col gap-3">
            {g.examples.map((e, k) => (
              <ZhBlock key={k} zh={e.zh} vi={e.vi} size="sm" showPinyin showVi />
            ))}
          </div>
        </div>
        <Button className="min-h-[60px] text-lg" onClick={next}>
          Thử đặt câu theo mẫu →
        </Button>
      </div>
    );
  }

  const q = step.q;
  return (
    <div className="flex flex-col gap-3">
      {progress}
      <p className="text-sm font-semibold text-muted">KIỂM TRA NHANH</p>
      <QuizQuestion
        key={`${q.id}-${i}`}
        q={q}
        onAnswered={(ok) => {
          setScore((s) => ({ ok: s.ok + (ok ? 1 : 0), all: s.all + 1 }));
          addSentenceResult({ exerciseId: `ctx:${level}-${lesson.n}:${q.id}`, correct: ok });
          if (q.kind === "choice" && q.wordId) rateWord(q.wordId, ok ? "remembered" : "forgot");
        }}
        onNext={next}
        nextLabel="Tiếp tục →"
      />
    </div>
  );
}
