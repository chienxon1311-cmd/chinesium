"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { getLevel, lessonKey } from "@/lib/hsk";
import { LinkButton } from "@/components/ui";
import { useAppState, useHydrated } from "@/lib/store";
import { BrandIcon, type BrandIconName } from "@/components/Brand";
import { levelTheme } from "@/lib/level-theme";
import { lessonNodes, isNodeDone } from "@/lib/path";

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
      <Link href="/giao-trinh" className="mb-1 inline-block min-h-[44px] py-2 font-medium text-brand-600">
        ← Giáo trình HSK
      </Link>
      <div className="mb-3 flex items-center gap-3">
        <BrandIcon name={`hsk${level}` as BrandIconName} size={56} />
        <h1 className="text-2xl font-extrabold text-navy">Giáo trình HSK {level}</h1>
      </div>
      <ol className="flex flex-col gap-2">
        {data.lessons.map((l) => {
          const done = hydrated && state.lessonsDone.includes(lessonKey(level, l.n));
          const nodes = lessonNodes(level, l);
          const started = hydrated && (done || nodes.some((nd) => isNodeDone(state, nd)));
          const t = levelTheme(level);
          return (
            <li key={l.n}>
              <Link
                href={`/giao-trinh/bai?l=${level}&b=${l.n}`}
                className="glass flex min-h-[72px] items-center gap-3 rounded-2xl p-3.5 active:scale-[0.99]"
              >
                <span
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl font-extrabold text-white"
                  style={{ background: started ? `linear-gradient(160deg, ${t.main}, ${t.dark})` : "linear-gradient(160deg,#c9ced8,#aab1bf)" }}
                >
                  {l.n}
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
