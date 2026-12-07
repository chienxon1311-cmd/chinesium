"use client";
// Tab "Luyện tập" của bài HSK: chọn dạng bài, làm 10 câu, xem kết quả, làm lại câu sai.
import { useState } from "react";
import type { HskLesson } from "@/data/hsk-types";
import { buildQuiz, QUIZ_TYPES, type Question, type QuizType } from "@/lib/quiz";
import { addSentenceResult, rateWord } from "@/lib/store";
import { QuizQuestion } from "./QuizQuestion";
import { Button } from "./ui";

const DEFAULT: QuizType[] = ["cloze", "order", "grammar", "translate", "qa"];

export function QuizPractice({ level, lesson }: { level: number; lesson: HskLesson }) {
  const [types, setTypes] = useState<QuizType[]>(DEFAULT);
  const [items, setItems] = useState<Question[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [wrong, setWrong] = useState<Question[]>([]);
  const [score, setScore] = useState(0);

  function start(list?: Question[]) {
    const qs = list ?? buildQuiz(level, lesson, types, 10, Math.random);
    setItems(qs);
    setIdx(0);
    setScore(0);
    setWrong([]);
  }

  if (!items) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-base text-muted">Chọn dạng bài muốn luyện (mỗi lượt 10 câu, trộn đều các dạng):</p>
        {QUIZ_TYPES.map((t) => {
          const on = types.includes(t.type);
          return (
            <button
              key={t.type}
              type="button"
              aria-pressed={on}
              onClick={() => setTypes(on ? types.filter((x) => x !== t.type) : [...types, t.type])}
              className={`flex min-h-[64px] items-center gap-3 rounded-2xl border p-3 text-left ${
                on ? "border-brand-500 bg-brand-50" : "border-cream-dark bg-white"
              }`}
            >
              <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-md border-2 ${on ? "border-brand-600 bg-brand-600 text-white" : "border-brand-200"}`}>
                {on ? "✓" : ""}
              </span>
              <span className="text-2xl" aria-hidden>
                {t.icon}
              </span>
              <span>
                <span className="block font-semibold">{t.titleVi}</span>
                <span className="block text-sm text-muted">{t.descVi}</span>
              </span>
            </button>
          );
        })}
        <Button className="mt-2 min-h-[60px] text-lg" disabled={!types.length} onClick={() => start()}>
          🎯 Bắt đầu luyện tập
        </Button>
      </div>
    );
  }

  const q = items[idx];
  if (!q) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-sm">
        <p className="text-5xl">{score >= items.length * 0.8 ? "🎉" : "💪"}</p>
        <p className="text-xl font-semibold text-brand-800">
          Đúng {score}/{items.length} câu
        </p>
        <p className="text-base text-muted">
          {score >= items.length * 0.8 ? "Rất giỏi! Bài này bạn nắm khá chắc rồi." : "Làm lại vài lượt, các câu sai sẽ nhớ lâu hơn."}
        </p>
        {wrong.length > 0 && (
          <Button className="w-full" onClick={() => start(wrong)}>
            🔁 Làm lại {wrong.length} câu sai
          </Button>
        )}
        <Button className="w-full" variant={wrong.length ? "secondary" : "primary"} onClick={() => start()}>
          Lượt mới
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => setItems(null)}>
          Chọn dạng bài khác
        </Button>
      </div>
    );
  }

  const info = QUIZ_TYPES.find((t) => t.type === q.type)!;
  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          {info.icon} {info.titleVi}
        </span>
        <span>
          Câu {idx + 1}/{items.length}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-cream-dark">
        <div className="h-full bg-brand-500" style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>
      <QuizQuestion
        key={`${q.id}-${idx}`}
        q={q}
        onAnswered={(ok) => {
          if (ok) setScore((s) => s + 1);
          else setWrong((w) => [...w, q]);
          addSentenceResult({ exerciseId: `quiz:${level}-${lesson.n}:${q.id}`, correct: ok });
          if (q.kind === "choice" && q.wordId) rateWord(q.wordId, ok ? "remembered" : "forgot");
        }}
        onNext={() => setIdx((i) => i + 1)}
        nextLabel={idx + 1 < items.length ? "Câu tiếp theo →" : "Xem kết quả"}
      />
    </div>
  );
}
