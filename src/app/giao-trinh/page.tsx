"use client";
import Link from "next/link";
import { HSK_LEVEL_INFO } from "@/data/hsk-types";
import { getLevel, lessonKey } from "@/lib/hsk";
import { PageTitle } from "@/components/ui";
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
        const body = (
          <>
            <div className="flex items-center justify-between">
              <span className="text-2xl font-bold text-brand-700">HSK {info.level}</span>
              {ready ? (
                <span className="rounded-full bg-brand-100 px-3 py-1 text-sm font-medium text-brand-700">
                  {done}/{data.lessons.length} bài
                </span>
              ) : (
                <span className="rounded-full bg-cream-dark px-3 py-1 text-sm text-muted">Đang soạn</span>
              )}
            </div>
            <p className="mt-1 text-base">{info.noteVi}</p>
            <p className="mt-1 text-sm text-muted">
              {info.lessons} bài · khoảng {info.words} từ (tính cả các cấp trước)
            </p>
            {ready && data.lessons.length < info.lessons && (
              <p className="mt-1 text-sm font-medium text-gold-700">
                Đã có {data.lessons.length}/{info.lessons} bài — các bài sau đang được soạn tiếp
              </p>
            )}
            {ready && (
              <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-cream-dark">
                <span className="block h-full bg-gold-300" style={{ width: `${(done / data.lessons.length) * 100}%` }} />
              </span>
            )}
          </>
        );
        return ready ? (
          <Link key={info.level} href={`/giao-trinh/cap?l=${info.level}`} className="block rounded-3xl bg-white p-5 shadow-sm active:bg-brand-50">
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
        <span className="font-semibold text-brand-700">→</span>
      </Link>
    </div>
  );
}
