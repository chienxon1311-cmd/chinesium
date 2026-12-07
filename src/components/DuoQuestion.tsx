"use client";
// Thân câu hỏi (chọn đáp án / ghép câu / nghe). Nút Kiểm tra / Tiếp tục nằm ở thanh dưới của LessonSession.
// Quy ước màu: đang chọn → viền chàm; sau khi kiểm tra: đáp án đúng → xanh lá, đáp án chọn sai → đỏ. Không dùng icon ✓/✗.
import { useEffect, useState } from "react";
import { convertScript, toPinyin } from "@/lib/chinese";
import type { Question } from "@/lib/quiz";
import { RATE_VALUE, saySeq, sayZh } from "@/lib/speech";
import { useAppState } from "@/lib/store";
import { BrandIcon } from "./Brand";
import { Mascot, MascotSays } from "./Mascot";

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
  const [playing, setPlaying] = useState(false);
  const lines = q.kind === "choice" ? (q.audio ?? (q.stem?.audio ? [{ zh: q.stem.text }] : null)) : null;
  const linesKey = lines?.map((l) => `${l.who ?? ""}:${l.zh}`).join("|") ?? "";

  async function play(slow = false) {
    if (!lines) return;
    setPlaying(true);
    await saySeq(lines, slow ? 0.55 : RATE_VALUE[settings.rate]);
    setPlaying(false);
  }

  // câu nghe: tự đọc khi mở câu hỏi
  useEffect(() => {
    if (!linesKey) return;
    const seq = linesKey.split("|").map((x) => {
      const [who, ...rest] = x.split(":");
      return { zh: rest.join(":"), who: (who || undefined) as "A" | "B" | undefined };
    });
    void saySeq(seq, RATE_VALUE[settings.rate]);
  }, [linesKey, settings.rate]);

  const mood = result === false ? "sad" : result ? "cheer" : q.kind === "order" ? "think" : lines ? "listen" : "happy";
  const short = q.kind === "choice" && q.options.every((o) => [...o.text].length <= 6);
  const title = q.kind === "choice" && q.audio ? q.promptVi : (TITLE[q.type] ?? q.promptVi);

  return (
    <div className="flex flex-col gap-3.5">
      <h2 className="text-xl font-extrabold leading-snug text-navy">{title}</h2>

      {lines ? (
        <div className="flex items-center gap-3">
          <Mascot mood={mood} size={82} className="shrink-0" />
          <div className="glass-strong flex flex-1 items-center gap-3 rounded-2xl p-3">
            <button
              type="button"
              aria-label="Nghe lại"
              onClick={() => play()}
              className={`btn3d btn-primary flex h-14 w-14 items-center justify-center rounded-2xl ${playing ? "opacity-80" : ""}`}
            >
              <BrandIcon name="u-volume" size={30} className="brightness-0 invert" />
            </button>
            <button
              type="button"
              aria-label="Nghe chậm"
              onClick={() => play(true)}
              className="btn3d glass-strong flex h-12 items-center gap-1 rounded-2xl !border-b-[#bfe8d8] px-3 text-sm font-bold text-green-dark"
            >
              <svg width="24" height="24" viewBox="0 0 32 32" aria-hidden>
                <ellipse cx="15" cy="17" rx="9" ry="7" fill="#55c8a2" />
                <circle cx="26" cy="15" r="3.4" fill="#7fdcbc" />
                <rect x="8" y="22" width="3.4" height="4" rx="1.6" fill="#7fdcbc" />
                <rect x="18" y="22" width="3.4" height="4" rx="1.6" fill="#7fdcbc" />
              </svg>
              Chậm
            </button>
            {q.kind === "choice" && q.audio && q.audio.length > 1 && <span className="text-sm text-muted">{q.audio.length} câu</span>}
          </div>
        </div>
      ) : q.kind === "choice" && q.stem ? (
        <MascotSays mood={mood} size={70}>
          {q.stem.isZh ? (
            <button type="button" className="text-left" onClick={() => !q.stem!.text.includes("＿") && sayZh(q.stem!.text, RATE_VALUE[settings.rate])}>
              <span className={`han block leading-snug ${[...q.stem.text].length <= 4 ? "text-4xl" : "text-2xl"}`}>{zh(q.stem.text)}</span>
              {settings.showPinyin && q.type !== "pinyin" && !q.stem.text.includes("＿") && <span className="pinyin block text-base">{toPinyin(q.stem.text)}</span>}
            </button>
          ) : (
            <span className="text-lg leading-snug">{q.stem.text}</span>
          )}
          {q.stem.hint && <span className="mt-0.5 block text-sm text-muted">{q.stem.hint}</span>}
        </MascotSays>
      ) : null}

      {q.kind === "choice" && (
        <div className={short ? "grid grid-cols-2 gap-2.5" : "flex flex-col gap-2.5"}>
          {q.options.map((o, i) => {
            const isSel = sel === i;
            const tone = !locked
              ? isSel
                ? "border-brand-500 bg-brand-50/90 text-navy ring-2 ring-brand-200"
                : "border-[#e1e5ef] bg-white/90 text-ink shadow-[0_4px_14px_rgba(15,23,42,0.07)]"
              : i === q.answer
                ? "border-green bg-[#ddf6ec] text-green-dark ring-2 ring-green/30"
                : isSel
                  ? "animate-shake border-danger-600 bg-[#feecee] text-danger-600 ring-2 ring-danger-600/20"
                  : "border-white/70 bg-white/45 text-ink opacity-55";
            return (
              <button
                key={i}
                type="button"
                disabled={locked}
                onClick={() => {
                  onSelect(i);
                  if (o.isZh && !lines) void sayZh(o.text, RATE_VALUE[settings.rate]);
                }}
                className={`btn3d min-h-[54px] rounded-2xl border-2 px-4 py-1.5 backdrop-blur ${short ? "text-center" : "text-left"} ${tone}`}
              >
                <span className={o.isZh ? "han text-2xl leading-snug" : "text-lg font-medium leading-snug"}>{o.isZh ? zh(o.text) : o.text}</span>
              </button>
            );
          })}
        </div>
      )}

      {q.kind === "order" && (
        <>
          <MascotSays size={70} mood={mood}>
            <span className="text-lg leading-snug">{q.hintVi}</span>
          </MascotSays>
          <div
            className={`glass flex min-h-[112px] flex-wrap content-start items-start gap-2 rounded-2xl border-2 p-2.5 ${
              result === null ? "!border-white/80" : result ? "!border-green bg-[#ddf6ec]/80" : "!border-danger-600 bg-[#feecee]/80"
            }`}
          >
            {!built.length && <span className="p-1.5 text-base text-muted">Chạm các mảnh bên dưới theo thứ tự…</span>}
            {built.map((i, k) => (
              <button
                key={`${i}-${k}`}
                type="button"
                disabled={locked}
                onClick={() => onBuilt(built.filter((_, j) => j !== k))}
                className="btn3d han min-h-[48px] rounded-xl border-2 border-white bg-white px-3 text-2xl !border-b-[#d6dbe8]"
              >
                {zh(q.pieces[i])}
              </button>
            ))}
            {locked && <span className="han self-center text-2xl">{q.ending}</span>}
          </div>
          <div className="flex flex-wrap justify-center gap-2" data-pool="">
            {q.pieces.map((p, i) =>
              built.includes(i) ? (
                <span key={i} className="han min-h-[48px] rounded-xl bg-[#e7e9ee]/70 px-3 text-2xl text-transparent">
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
                  className="btn3d han min-h-[48px] rounded-xl border-2 border-[#e1e5ef] bg-white px-3 text-2xl !border-b-[#cfd5e3] shadow-[0_4px_12px_rgba(15,23,42,0.07)]"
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
