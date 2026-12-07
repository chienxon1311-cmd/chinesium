"use client";
// Hiển thị một câu hỏi luyện tập (trắc nghiệm hoặc sắp xếp câu) và phản hồi đúng/sai.
import { useState } from "react";
import { convertScript, toPinyin } from "@/lib/chinese";
import type { Question } from "@/lib/quiz";
import { useAppState } from "@/lib/store";
import { Button } from "./ui";
import { SpeakerButton, ZhBlock } from "./Zh";

export function QuizQuestion({
  q,
  onAnswered,
  onNext,
  nextLabel = "Câu tiếp theo →",
}: {
  q: Question;
  onAnswered: (correct: boolean) => void;
  onNext: () => void;
  nextLabel?: string;
}) {
  const { settings } = useAppState();
  const zh = (t: string) => convertScript(t, settings.script);
  const [picked, setPicked] = useState<number | null>(null);
  const [built, setBuilt] = useState<number[]>([]);
  const [result, setResult] = useState<boolean | null>(null);

  function answerChoice(i: number) {
    if (picked !== null || q.kind !== "choice") return;
    setPicked(i);
    const ok = i === q.answer;
    setResult(ok);
    onAnswered(ok);
  }

  function checkOrder() {
    if (q.kind !== "order" || result !== null) return;
    const ok = built.map((i) => q.pieces[i]).join("") === q.answer;
    setResult(ok);
    onAnswered(ok);
  }

  return (
    <div className="flex flex-col gap-3">
      <p className="text-lg font-semibold text-brand-800">{q.promptVi}</p>

      {q.kind === "choice" && q.stem && (
        <div className="rounded-3xl bg-white p-5 text-center shadow-sm">
          {q.stem.audio ? (
            <div className="flex justify-center gap-3">
              <SpeakerButton text={q.stem.text} big label="Nghe" />
              <SpeakerButton text={q.stem.text} big rate={0.55} label="Nghe chậm" />
            </div>
          ) : q.stem.isZh ? (
            <>
              <p className="han text-3xl leading-snug">{zh(q.stem.text)}</p>
              {settings.showPinyin && q.type !== "pinyin" && !q.stem.text.includes("＿") && (
                <p className="pinyin mt-1 text-base text-muted">{toPinyin(q.stem.text)}</p>
              )}
            </>
          ) : (
            <p className="text-xl font-medium">{q.stem.text}</p>
          )}
          {q.stem.hint && !q.stem.audio && <p className="mt-2 text-base text-muted">({q.stem.hint})</p>}
        </div>
      )}

      {q.kind === "choice" && (
        <div className="flex flex-col gap-2">
          {q.options.map((o, i) => {
            const st = picked === null ? "" : i === q.answer ? "ok" : i === picked ? "bad" : "dim";
            return (
              <button
                key={i}
                type="button"
                onClick={() => answerChoice(i)}
                className={`min-h-[60px] rounded-2xl border-2 px-4 py-2 text-left ${
                  st === "ok"
                    ? "border-brand-500 bg-brand-50"
                    : st === "bad"
                      ? "border-danger-600 bg-danger-50"
                      : st === "dim"
                        ? "border-cream-dark bg-white opacity-60"
                        : "border-cream-dark bg-white active:bg-brand-50"
                }`}
              >
                <span className={o.isZh ? "han text-2xl" : "text-lg"}>{o.isZh ? zh(o.text) : o.text}</span>
                {st === "ok" && <span className="ml-2">✓</span>}
                {st === "bad" && <span className="ml-2">✗</span>}
              </button>
            );
          })}
        </div>
      )}

      {q.kind === "order" && (
        <>
          <p className="text-base text-muted">Nghĩa: {q.hintVi}</p>
          <div
            className={`flex min-h-[72px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed p-3 ${
              result === null ? "border-brand-200 bg-white" : result ? "border-brand-500 bg-brand-50" : "border-danger-600 bg-danger-50"
            }`}
          >
            {!built.length && <span className="text-base text-muted">Chạm các mảnh bên dưới theo thứ tự…</span>}
            {built.map((i, k) => (
              <button
                key={k}
                type="button"
                disabled={result !== null}
                onClick={() => setBuilt(built.filter((_, j) => j !== k))}
                className="han min-h-[48px] rounded-xl bg-brand-600 px-3 text-xl text-white"
              >
                {zh(q.pieces[i])}
              </button>
            ))}
            {built.length === q.pieces.length && <span className="han text-xl">{q.ending}</span>}
          </div>
          <div className="flex flex-wrap gap-2" data-pool="">
            {q.pieces.map((p, i) =>
              built.includes(i) ? null : (
                <button
                  key={i}
                  type="button"
                  disabled={result !== null}
                  onClick={() => setBuilt([...built, i])}
                  className="han min-h-[52px] rounded-xl border-2 border-brand-200 bg-white px-3 text-xl active:bg-brand-50"
                >
                  {zh(p)}
                </button>
              ),
            )}
          </div>
          {result === null && (
            <div className="grid grid-cols-2 gap-2">
              <Button variant="secondary" onClick={() => setBuilt([])} disabled={!built.length}>
                Xếp lại
              </Button>
              <Button onClick={checkOrder} disabled={built.length !== q.pieces.length}>
                Kiểm tra
              </Button>
            </div>
          )}
        </>
      )}

      {result !== null && (
        <div className={`rounded-3xl p-4 ${result ? "bg-brand-50" : "bg-danger-50"}`}>
          <p className={`mb-2 text-lg font-semibold ${result ? "text-brand-700" : "text-danger-600"}`}>
            {result ? "✓ Chính xác!" : "✗ Chưa đúng. Câu đúng là:"}
          </p>
          {q.explain.zh && (
            <ZhBlock zh={q.explain.zh} vi={q.explain.vi} size="sm" showPinyin showVi />
          )}
          {q.explain.noteVi && <p className="mt-2 text-sm text-muted">💡 {q.explain.noteVi}</p>}
          <Button className="mt-3 w-full" onClick={onNext}>
            {nextLabel}
          </Button>
        </div>
      )}
    </div>
  );
}
