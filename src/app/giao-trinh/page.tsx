"use client";
import Link from "next/link";
import { HSK_LEVEL_INFO } from "@/data/hsk-types";
import { getLevel, lessonKey } from "@/lib/hsk";
import { PageTitle } from "@/components/ui";
import { BrandIcon, type BrandIconName } from "@/components/Brand";
import { levelStarted } from "@/lib/path";
import { levelTheme } from "@/lib/level-theme";
import { useAppState, useHydrated } from "@/lib/store";

export default function CurriculumHome() {
  const state = useAppState();
  const hydrated = useHydrated();
  return (
    <div className="flex flex-col gap-3">
      <PageTitle title="Giáo trình HSK" subtitle="Học theo đúng thứ tự bài của Giáo trình chuẩn HSK: từ vựng, ngữ pháp, luyện nghe, luyện nói." />
      {HSK_LEVEL_INFO.map((info) => {
        const data = getLevel(info.level);
        const done = hydrated && data ? data.lessons.filter((l) => state.lessonsDone.includes(lessonKey(info.level, l.n))).length : 0;
        const ready = info.status === "ready" && data;
        const t = levelTheme(info.level);
        const pct = ready ? Math.round((done / data.lessons.length) * 100) : 0;
        const body = (
          <div className="flex items-center gap-4">
            <BrandIcon
              name={`hsk${info.level}` as BrandIconName}
              size={58}
              className={hydrated && levelStarted(state, info.level) ? "" : "opacity-55 grayscale"}
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xl font-extrabold text-navy">HSK {info.level}</span>
                {!ready && <span className="rounded-full bg-gray px-3 py-1 text-sm text-muted">Đang soạn</span>}
              </div>
              <p className="text-sm leading-snug text-muted">{info.noteVi}</p>
              {ready && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-[#e3e6ee]">
                    <span className="block h-full rounded-full" style={{ width: `${pct}%`, background: t.main }} />
                  </span>
                  <span className="text-xs font-bold" style={{ color: t.dark }}>
                    {done}/{data.lessons.length} bài
                  </span>
                </div>
              )}
              {ready && data.lessons.length < info.lessons && (
                <p className="mt-1 text-sm font-medium text-gold-600">
                  Đã có {data.lessons.length}/{info.lessons} bài — các bài sau đang được soạn tiếp
                </p>
              )}
            </div>
            <span className="text-2xl text-muted" aria-hidden>
              ›
            </span>
          </div>
        );
        return ready ? (
          <Link key={info.level} href={`/giao-trinh/cap?l=${info.level}`} className="glass block rounded-3xl p-4 active:scale-[0.99]">
            {body}
          </Link>
        ) : (
          <div key={info.level} className="glass rounded-3xl /60 p-5 opacity-80 ">
            {body}
          </div>
        );
      })}
      <Link href="/giao-trinh/file-nghe" className="glass mt-2 flex min-h-[64px] items-center gap-3 rounded-2xl px-4 py-3">
        <BrandIcon name="listen" size={40} />
        <span className="flex-1 text-base">
          <b>File nghe của sách</b>
          <br />
          <span className="text-sm text-muted">Thêm MP3 giáo trình vào điện thoại để nghe trong từng bài</span>
        </span>
        <span className="font-semibold text-brand-600">→</span>
      </Link>
    </div>
  );
}
