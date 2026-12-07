"use client";
import Link from "next/link";
import { HSK_LEVEL_INFO } from "@/data/hsk-types";
import { getLevel, lessonKey } from "@/lib/hsk";
import { PageTitle } from "@/components/ui";
import { BookStack } from "@/components/BookStack";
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
            <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl" style={{ background: t.soft }}>
              <BookStack color={t.main} dark={t.dark} size={44} />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xl font-extrabold text-navy">HSK {info.level}</span>
                {!ready && <span className="rounded-full bg-gray px-3 py-1 text-sm text-muted">Đang soạn</span>}
              </div>
              <p className="text-sm leading-snug text-muted">{info.noteVi}</p>
              {ready && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="h-2 flex-1 overflow-hidden rounded-full bg-gray">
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
          <Link key={info.level} href={`/giao-trinh/cap?l=${info.level}`} className="btn3d block rounded-3xl border-2 border-cream-dark bg-white p-4">
            {body}
          </Link>
        ) : (
          <div key={info.level} className="rounded-3xl bg-white/60 p-5 opacity-80 shadow-sm">
            {body}
          </div>
        );
      })}
      <Link href="/giao-trinh/file-nghe" className="mt-2 flex min-h-[64px] items-center justify-between rounded-2xl border border-gold-300 bg-gold-100 px-5 py-3">
        <span className="text-base">
          <b>🎵 File nghe của sách</b>
          <br />
          <span className="text-sm text-muted">Thêm MP3 giáo trình vào điện thoại để nghe trong từng bài</span>
        </span>
        <span className="font-semibold text-red">→</span>
      </Link>
    </div>
  );
}
