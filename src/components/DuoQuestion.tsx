"use client";
// Thân câu hỏi kiểu Duolingo (chọn đáp án hoặc ghép câu). Nút Kiểm tra / Tiếp tục nằm ở thanh dưới của LessonSession.
import { useEffect } from "react";
import { convertScript, toPinyin } from "@/lib/chinese";
import type { Question } from "@/lib/quiz";
import { RATE_VALUE, sayZh } from "@/lib/speech";
import { useAppState } from "@/lib/store";
import { MascotSays } from "./Mascot";
import { SpeakerIcon } from "./Zh";

const TITLE: Record<string, string> = {
  listen: "Nghe và chọn từ đúng",
  zh2vi: "Chọn nghĩa đúng",
  vi2zh: "Chọn chữ Hán đúng",
  pinyin: "Chọn cách đọc đúng",
  cloze: "Điền vào chỗ trống",
  order: "Sắp xếp thành câu",
  grammar: "Chọn câu đúng ngữ pháp",
  translate: "Dịch câu này",
  qa: "Chọn câu trả lời phù hợp",
};

export function DuoQuestion({
  q,
  sel,
  onSelect,
  built,
  onBuilt,
  result,
}: {
  q: Question;
  sel: number | null;
  onSelect: (i: number) => void;
  built: number[];
  onBuilt: (b: number[]) => void;
  result: boolean | null;
}) {
  const { settings } = useAppState();
  const zh = (t: string) => convertScript(t, settings.script);
  const locked = result !== null;
  const audioText = q.kind === "choice" && q.stem?.audio ? q.stem.text : null;

  // câu nghe: tự đọc khi mở câu hỏi
  useEffect(() => {
    if (audioText) void sayZh(audioText, RATE_VALUE[settings.rate]);
  }, [audioText, settings.rate]);

  const short = q.kind === "choice" && q.options.every((o) => [...o.text].length <= 6);

  return (
    <div className="flex flex-col gap-5">
      <h2 className="text-2xl font-bold text-ink">{TITLE[q.type] ?? q.promptVi}</h2>

      {q.kind === "choice" && q.stem && (
        <MascotSays mood={result === false ? "sad" : result ? "cheer" : "happy"} size={76}>
          {q.stem.audio ? (
            <div className="flex items-center gap-3">
              <button
                type="button"
                aria-label="Nghe lại"
                onClick={() => sayZh(q.stem!.text, RATE_VALUE[settings.rate])}
                className="btn3d flex h-16 w-16 items-center justify-center rounded-2xl border-[#2b6cb0] bg-[#4c8fd6] text-white"
              >
                <SpeakerIcon size={34} />
              </button>
              <button
                type="button"
                aria-label="Nghe chậm"
                onClick={() => sayZh(q.stem!.text, 0.55)}
                className="btn3d flex h-12 w-12 items-center justify-center rounded-xl border-[#2b6cb0] bg-[#4c8fd6] text-2xl"
              >
                🐢
              </button>
            </div>
          ) : q.stem.isZh ? (
            <button type="button" className="text-left" onClick={() => !q.stem!.text.includes("＿") && sayZh(q.stem!.text, RATE_VALUE[settings.rate])}>
              <span className={`han block leading-snug ${[...q.stem.text].length <= 4 ? "text-4xl" : "text-2xl"}`}>
                {zh(q.stem.text)}
              </span>
              {settings.showPinyin && q.type !== "pinyin" && !q.stem.text.includes("＿") && (
                <span className="pinyin mt-1 block text-base text-muted">{toPinyin(q.stem.text)}</span>
              )}
            </button>
          ) : (
            <span className="text-xl">{q.stem.text}</span>
          )}
          {q.stem.hint && !q.stem.audio && <span className="mt-1 block text-base text-muted">{q.stem.hint}</span>}
        </MascotSays>
      )}

      {q.kind === "choice" && (
        <div className={short ? "grid grid-cols-2 gap-3" : "flex flex-col gap-3"}>
          {q.options.map((o, i) => {
            const isSel = sel === i;
            const show = locked && (i === q.answer || isSel);
            const tone = !locked
              ? isSel
                ? "border-[#84b8e8] bg-[#e7f2fc] text-[#1c5a96]"
                : "border-cream-dark bg-white"
              : show && i === q.answer
                ? "border-brand-500 bg-brand-50 text-brand-700"
                : show
                  ? "animate-shake border-danger-600 bg-danger-50 text-danger-600"
                  : "border-cream-dark bg-white opacity-50";
            return (
              <button
                key={i}
                type="button"
                disabled={locked}
                onClick={() => {
                  onSelect(i);
                  if (o.isZh && q.type !== "listen") void sayZh(o.text, RATE_VALUE[settings.rate]);
                }}
                className={`btn3d min-h-[64px] rounded-2xl border-2 px-4 py-2 ${short ? "text-center" : "text-left"} ${tone}`}
              >
                <span className={o.isZh ? "han text-2xl" : "text-lg font-medium"}>{o.isZh ? zh(o.text) : o.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {q.kind === "order" && (
        <>
          <MascotSays size={76} mood={result === false ? "sad" : result ? "cheer" : "think"}>
            <span className="text-xl">{q.hintVi}</span>
          </MascotSays>
          <div
            className={`flex min-h-[124px] flex-wrap content-start items-start gap-2 border-y-2 py-3 ${
              result === null ? "border-cream-dark" : result ? "border-brand-500" : "border-danger-600"
            }`}
            style={{ backgroundImage: "linear-gradient(transparent 58px, var(--color-cream-dark) 58px, var(--color-cream-dark) 60px, transparent 60px)", backgroundSize: "100% 62px" }}
          >
            {built.map((i, k) => (
              <button
                key={`${i}-${k}`}
                type="button"
                disabled={locked}
                onClick={() => onBuilt(built.filter((_, j) => j !== k))}
                className="btn3d han min-h-[52px] rounded-xl border-2 border-cream-dark bg-white px-3 text-2xl"
              >
                {zh(q.pieces[i])}
              </button>
            ))}
            {locked && <span className="han self-center text-2xl">{q.ending}</span>}
          </div>
          <div className="flex flex-wrap justify-center gap-2" data-pool="">
            {q.pieces.map((p, i) =>
              built.includes(i) ? (
                <span key={i} className="han min-h-[52px] rounded-xl bg-cream-dark px-3 text-2xl text-transparent">
                  {p}
                </span>
              ) : (
                <button
                  key={i}
                  type="button"
                  disabled={locked}
                  onClick={() => {
                    onBuilt([...built, i]);
                    void sayZh(p, RATE_VALUE[settings.rate]);
                  }}
                  className="btn3d han min-h-[52px] rounded-xl border-2 border-cream-dark bg-white px-3 text-2xl"
                >
                  {zh(p)}
                </button>
              ),
            )}
          </div>
        </>
      )}
    </div>
  );
}
