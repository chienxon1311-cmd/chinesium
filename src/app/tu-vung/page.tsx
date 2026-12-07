"use client";
import { BrandIcon } from "@/components/Brand";
import { topicIcon } from "@/lib/icon-map";
import Link from "next/link";
import { useMemo, useState } from "react";
import { VOCAB } from "@/data/vocab";
import { HSK_WORDS } from "@/data/hsk";
import { VOCAB_TOPICS } from "@/data/vocab-types";
import { PageTitle } from "@/components/ui";
import { WordRow } from "@/components/WordRow";
import { useAppState, useHydrated } from "@/lib/store";

function strip(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/đ/g, "d").toLowerCase().replace(/\s+/g, "");
}

export default function VocabHome() {
  const state = useAppState();
  const hydrated = useHydrated();
  const [q, setQ] = useState("");

  const results = useMemo(() => {
    const k = strip(q);
    if (!k) return [];
    const seen = new Set<string>();
    return [...VOCAB, ...HSK_WORDS].filter(
      (w) => w.zh.includes(q.trim()) || w.zhTrad.includes(q.trim()) || strip(w.py).includes(k) || strip(w.vi).includes(k),
    )
      .filter((w) => (seen.has(w.zh) ? false : (seen.add(w.zh), true)))
      .slice(0, 40);
  }, [q]);

  return (
    <div>
      <PageTitle title="Học từ vựng" subtitle={`${VOCAB.length} từ thông dụng, chia theo 13 chủ đề đời sống.`} />
      <label className="mb-4 block">
        <span className="sr-only">Tìm từ</span>
        <input
          type="search"
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="🔍 Tìm từ: chữ Hán, pinyin hoặc tiếng Việt"
          className="min-h-[56px] w-full rounded-2xl border border-brand-200 bg-white px-4 text-lg outline-none focus:border-brand-500"
        />
      </label>

      {!q.trim() && (
        <Link href="/giao-trinh" className="mb-4 flex min-h-[56px] items-center justify-between rounded-2xl border border-gold-300 bg-gold-100 px-4 py-3">
          <span className="text-base font-semibold text-brand-800">📚 Từ vựng theo giáo trình HSK</span>
          <span className="text-brand-700">→</span>
        </Link>
      )}
      {q.trim() ? (
        <div className="glass rounded-2xl ">
          {results.length ? (
            <ul className="divide-y divide-cream-dark">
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
        <ul className="grid grid-cols-2 gap-3">
          {VOCAB_TOPICS.map((t) => {
            const words = VOCAB.filter((w) => w.topic === t.id);
            const known = hydrated ? words.filter((w) => state.words[w.id]?.status === "known").length : 0;
            const seen = hydrated ? words.filter((w) => state.words[w.id]).length : 0;
            return (
              <li key={t.id}>
                <Link
                  href={`/tu-vung/chu-de?id=${t.id}`}
                  className="glass flex min-h-[128px] flex-col justify-between rounded-3xl p-4 active:scale-[0.99]"
                >
                  <BrandIcon name={topicIcon(t.id)} size={44} />
                  <span>
                    <span className="block text-base font-semibold leading-tight text-brand-800">{t.titleVi}</span>
                    <span className="mt-1 block text-sm text-muted">
                      {seen}/{words.length} đã học{known ? ` · ${known} đã nhớ` : ""}
                    </span>
                    <span className="mt-1 block h-1.5 overflow-hidden rounded-full bg-cream-dark">
                      <span className="block h-full bg-gold-300" style={{ width: `${(seen / words.length) * 100}%` }} />
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
