"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { getLevel, lessonKey } from "@/lib/hsk";
import { LinkButton } from "@/components/ui";
import { useAppState, useHydrated } from "@/lib/store";

function LevelView() {
  const level = Number(useSearchParams().get("l"));
  const data = getLevel(level);
  const state = useAppState();
  const hydrated = useHydrated();
  if (!data)
    return (
      <div className="py-10 text-center">
        <p className="mb-4">Cấp này đang được soạn.</p>
        <LinkButton href="/giao-trinh">Về Giáo trình</LinkButton>
      </div>
    );
  return (
    <div>
      <Link href="/giao-trinh" className="mb-1 inline-block min-h-[44px] py-2 font-medium text-brand-700">
        ← Giáo trình HSK
      </Link>
      <h1 className="mb-3 text-2xl font-bold text-brand-800">HSK {level}</h1>
      <ol className="flex flex-col gap-2">
        {data.lessons.map((l) => {
          const done = hydrated && state.lessonsDone.includes(lessonKey(level, l.n));
          return (
            <li key={l.n}>
              <Link
                href={`/giao-trinh/bai?l=${level}&b=${l.n}`}
                className={`flex min-h-[72px] items-center gap-3 rounded-2xl bg-white p-4 shadow-sm active:bg-brand-50 ${done ? "ring-2 ring-gold-300" : ""}`}
              >
                <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-bold ${done ? "bg-gold-300 text-ink" : "bg-brand-100 text-brand-700"}`}>
                  {done ? "✓" : l.n}
                </span>
                <span className="min-w-0">
                  <span className="han block text-lg font-medium">{state.settings.script === "traditional" ? l.titleTrad : l.titleZh}</span>
                  <span className="block text-sm text-muted">
                    {l.titleVi} · {l.words.length} từ
                  </span>
                </span>
              </Link>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang tải…</p>}>
      <LevelView />
    </Suspense>
  );
}
