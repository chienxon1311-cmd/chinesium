"use client";
// Học từ vựng: phần chính là từ vựng HSK 1–6 theo từng bài; chủ đề đời sống là phần phụ.
import Link from "next/link";
import { useMemo, useState } from "react";
import { BrandIcon, type BrandIconName } from "@/components/Brand";
import { WordRow } from "@/components/WordRow";
import { HSK_LEVELS, HSK_WORDS } from "@/data/hsk";
import { VOCAB } from "@/data/vocab";
import { VOCAB_TOPICS } from "@/data/vocab-types";
import { topicIcon } from "@/lib/icon-map";
import { levelTheme } from "@/lib/level-theme";
import { defaultLevel, levelStarted } from "@/lib/path";
import { useAppState, useHydrated } from "@/lib/store";

function strip(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase().replace(/\s+/g, "");
}

export default function VocabHome() {
  const state = useAppState();
  const hydrated = useHydrated();
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<number | null>(null);
  const level = picked ?? defaultLevel(state);
  const lv = HSK_LEVELS.find((x) => x.level === level)!;
  const t = levelTheme(level);

  const results = useMemo(() => {
    const k = strip(q);
    if (!k) return [];
    const seen = new Set<string>();
    return [...HSK_WORDS, ...VOCAB]
      .filter((w) => w.zh.includes(q.trim()) || w.zhTrad.includes(q.trim()) || strip(w.py).includes(k) || strip(w.vi).includes(k))
      .filter((w) => (seen.has(w.zh) ? false : (seen.add(w.zh), true)))
      .slice(0, 40);
  }, [q]);

  const levelWords = lv.lessons.flatMap((l) => l.words);
  const levelSeen = hydrated ? levelWords.filter((id) => state.words[id]).length : 0;

  return (
    <div className="flex flex-col gap-4">
      <div className="mt-2">
        <h1 className="text-2xl font-extrabold text-navy">Học từ vựng</h1>
        <p className="mt-0.5 text-base text-muted">Từ vựng giáo trình HSK 1–6 · {HSK_WORDS.length.toLocaleString("vi-VN")} từ, học theo từng bài.</p>
      </div>

      <label className="glass-strong flex min-h-[54px] items-center gap-2 rounded-2xl px-4">
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#5b6478" strokeWidth="2.2" strokeLinecap="round" aria-hidden>
          <circle cx="11" cy="11" r="7" />
          <path d="m20 20-3.5-3.5" />
        </svg>
        <span className="sr-only">Tìm từ</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Tìm từ: chữ Hán, pinyin hoặc tiếng Việt"
          className="min-h-[52px] w-full bg-transparent text-lg outline-none placeholder:text-muted"
        />
      </label>

      {q.trim() ? (
        <div className="glass rounded-2xl">
          {results.length ? (
            <ul className="divide-y divide-white/70">
              {results.map((w) => (
                <li key={w.id}>
                  <WordRow word={w} />
                </li>
              ))}
            </ul>
          ) : (
            <p className="p-5 text-center text-muted">Không tìm thấy từ nào.</p>
          )}
        </div>
      ) : (
        <>
          {/* Phần chính: HSK */}
          <section className="card-gradient rounded-3xl p-4">
            <div className="mb-3 flex items-center justify-between">
              <h2 className="flex items-center gap-2 text-lg font-extrabold text-navy">
                <BrandIcon name="vocab" size={30} /> Từ vựng HSK
              </h2>
              <span className="text-sm font-semibold" style={{ color: t.dark }}>
                {levelSeen}/{levelWords.length} từ đã học
              </span>
            </div>
            <div className="grid grid-cols-6 gap-1.5">
              {HSK_LEVELS.map((x) => {
                const on = x.level === level;
                const started = hydrated && levelStarted(state, x.level);
                return (
                  <button
                    key={x.level}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setPicked(x.level)}
                    className={`flex flex-col items-center rounded-2xl py-1.5 transition ${on ? "bg-white shadow-[0_6px_16px_rgba(15,23,42,0.1)]" : ""}`}
                  >
                    <BrandIcon name={`hsk${x.level}` as BrandIconName} size={on ? 44 : 38} className={started || on ? "" : "opacity-55 grayscale"} />
                  </button>
                );
              })}
            </div>
            <span className="mt-3 block h-2 overflow-hidden rounded-full bg-white/80">
              <span className="block h-full rounded-full" style={{ width: `${(levelSeen / Math.max(1, levelWords.length)) * 100}%`, background: t.main }} />
            </span>
          </section>

          <ol className="flex flex-col gap-2">
            {lv.lessons.map((l) => {
              const seen = hydrated ? l.words.filter((id) => state.words[id]).length : 0;
              const known = hydrated ? l.words.filter((id) => state.words[id]?.status === "known").length : 0;
              return (
                <li key={l.n}>
                  <Link href={`/giao-trinh/bai?l=${level}&b=${l.n}&tab=words`} className="glass flex min-h-[70px] items-center gap-3 rounded-2xl p-3 active:scale-[0.99]">
                    <span
                      className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-base font-extrabold text-white"
                      style={{ background: seen ? t.main : "#c9ced8" }}
                    >
                      {l.n}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="han block truncate text-lg font-medium text-navy">{state.settings.script === "traditional" ? l.titleTrad : l.titleZh}</span>
                      <span className="block truncate text-sm text-muted">{l.titleVi}</span>
                      <span className="mt-1 flex items-center gap-2">
                        <span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#e9edf3]">
                          <span className="block h-full rounded-full" style={{ width: `${(seen / l.words.length) * 100}%`, background: t.main }} />
                        </span>
                        <span className="text-xs font-semibold text-muted">
                          {seen}/{l.words.length}
                          {known ? ` · nhớ ${known}` : ""}
                        </span>
                      </span>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>

          {/* Phần phụ: chủ đề đời sống */}
          <section>
            <h2 className="mb-2 text-base font-bold text-navy">Thêm: từ vựng theo chủ đề đời sống</h2>
            <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {VOCAB_TOPICS.map((tp) => {
                const n = VOCAB.filter((w) => w.topic === tp.id).length;
                return (
                  <Link
                    key={tp.id}
                    href={`/tu-vung/chu-de?id=${tp.id}`}
                    className="glass flex w-[104px] shrink-0 flex-col items-center gap-1 rounded-2xl px-2 py-3 text-center active:scale-[0.98]"
                  >
                    <BrandIcon name={topicIcon(tp.id)} size={38} />
                    <span className="text-xs font-semibold leading-tight text-navy">{tp.titleVi}</span>
                    <span className="text-[0.65rem] text-muted">{n} từ</span>
                  </Link>
                );
              })}
            </div>
          </section>
        </>
      )}
    </div>
  );
}
