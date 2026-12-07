"use client";
// Tab "Luyện tập" của bài HSK: chọn dạng bài (gọn trong một màn hình), bấm Bắt đầu → mở màn làm bài toàn màn hình.
import Link from "next/link";
import { useState } from "react";
import { QUIZ_TYPES, type QuizType } from "@/lib/quiz";
import { BrandIcon, type BrandIconName } from "./Brand";

const DEFAULT: QuizType[] = ["cloze", "order", "grammar", "translate", "qa"];
export const QUIZ_ICON: Record<QuizType, BrandIconName> = {
  listen: "listen",
  zh2vi: "vocab",
  vi2zh: "write",
  pinyin: "read",
  cloze: "lesson",
  order: "test",
  grammar: "grammar",
  translate: "i-idea",
  qa: "speak",
};

export function QuizPractice({ level, n }: { level: number; n: number }) {
  const [types, setTypes] = useState<QuizType[]>(DEFAULT);
  return (
    <div className="flex flex-col gap-3">
      <Link
        href={types.length ? `/hoc?l=${level}&b=${n}&mode=quiz&t=${types.join(",")}` : "#"}
        aria-disabled={!types.length}
        className={`btn3d btn-primary flex min-h-[58px] items-center justify-center gap-2 rounded-2xl text-lg font-extrabold ${types.length ? "" : "pointer-events-none opacity-50"}`}
      >
        <BrandIcon name="i-target" size={30} /> Bắt đầu luyện tập · 10 câu
      </Link>
      <p className="text-sm text-muted">Chạm để chọn / bỏ dạng bài (đang chọn {types.length}):</p>
      <div className="grid grid-cols-3 gap-2">
        {QUIZ_TYPES.map((t) => {
          const on = types.includes(t.type);
          return (
            <button
              key={t.type}
              type="button"
              aria-pressed={on}
              onClick={() => setTypes(on ? types.filter((x) => x !== t.type) : [...types, t.type])}
              className={`flex min-h-[96px] flex-col items-center justify-center gap-1 rounded-2xl border-2 px-1.5 py-2 text-center transition ${
                on ? "glass-strong !border-brand-500 ring-2 ring-brand-200" : "glass !border-white/70 opacity-70"
              }`}
            >
              <BrandIcon name={QUIZ_ICON[t.type]} size={36} className={on ? "" : "grayscale"} />
              <span className="text-xs font-bold leading-tight text-navy">{t.titleVi}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
