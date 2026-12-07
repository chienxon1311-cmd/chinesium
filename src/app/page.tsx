"use client";
import Link from "next/link";
import { useMemo } from "react";
import { BrandIcon, CloudPattern, IconTile, type BrandIconName } from "@/components/Brand";
import { LearningPath } from "@/components/LearningPath";
import { Mascot } from "@/components/Mascot";
import { HSK_LEVELS } from "@/data/hsk";
import { lessonKey } from "@/lib/hsk";
import { countDue } from "@/lib/learner";
import { levelTheme } from "@/lib/level-theme";
import { currentIndex, defaultLevel, levelStarted, levelUnits } from "@/lib/path";
import { dayKey } from "@/lib/srs";
import { HAND } from "@/lib/hand-phrases";
import { setPathLevel, useAppState, useHydrated } from "@/lib/store";

export default function Home() {
  const state = useAppState();
  const hydrated = useHydrated();
  const name = state.settings.learnerName;
  const dueCount = hydrated ? countDue(state) : 0;
  const level = defaultLevel(state);
  const doneToday = hydrated ? (state.doneDays?.[dayKey()] ?? 0) : 0;
  const goal = state.settings.dailyGoal;
  const reached = doneToday >= goal;

  const units = useMemo(() => levelUnits(level), [level]);
  const cur = currentIndex(state, units);
  const curNode = units.flatMap((u) => u.nodes).find((nd) => nd.index === cur);
  const curLesson = curNode && units.find((u) => u.lesson.n === curNode.n)?.lesson;
  const started = state.pathDone.length > 0 || state.lessonsDone.some((k) => k.startsWith("hsk"));

  return (
    <div className="flex flex-col gap-5">
      {/* Hero */}
      <section className="card-gradient relative mt-1 overflow-hidden rounded-[28px] px-5 pb-5 pt-5">
        <span className="pointer-events-none absolute -right-10 -top-12 h-48 w-48 rounded-full bg-[#cfe5ff] blur-2xl" />
        <span className="pointer-events-none absolute -bottom-16 -left-10 h-40 w-40 rounded-full bg-[#efe9fd] blur-2xl" />
        <CloudPattern className="absolute right-20 top-2 w-24 opacity-70" color="#ffffff" />
        <div className="relative z-10 pr-[118px]">
          <p className="text-base font-bold text-brand-500">
            {hydrated ? greeting() : "Xin chào"}
            {name ? `, ${name}` : ""}!
          </p>
          <h1 className="mt-1 text-[1.3rem] font-extrabold leading-tight text-navy">Học tiếng Trung từ cơ bản đến nâng cao</h1>
          <p className="mt-1.5 text-sm leading-snug text-muted">Lộ trình HSK 1–6, luyện nghe – nói – đọc – viết cùng Trúc Trúc!</p>
          <p className="han-hand mt-1 whitespace-nowrap text-base text-brand-600">{HAND.hello}</p>
        </div>
        <Mascot mood="main" size={128} className="absolute -right-1 bottom-[68px] z-10" />
        {hydrated && curNode && curLesson ? (
          <Link
            href={`/hoc?l=${curNode.level}&b=${curNode.n}&p=${curNode.part}`}
            className="btn3d btn-primary relative z-10 mt-4 flex min-h-[58px] items-center justify-between gap-2 rounded-[20px] px-5"
          >
            <span className="min-w-0">
              <span className="block text-base font-extrabold">{started ? "Học tiếp" : "Bắt đầu học ngay"}</span>
              <span className="block truncate text-xs text-white/80">
                HSK {curNode.level} · Bài {curNode.n}: {curLesson.titleVi}
              </span>
            </span>
            <span className="text-2xl">→</span>
          </Link>
        ) : (
          <Link href="/giao-trinh" className="btn3d btn-primary relative z-10 mt-4 flex min-h-[56px] items-center justify-center rounded-2xl text-base font-extrabold">
            Bắt đầu học ngay →
          </Link>
        )}
      </section>

      {/* Mục tiêu hôm nay (tính bằng số phần học) */}
      <section className="glass flex items-center gap-3 rounded-3xl p-3.5">
        <Mascot mood={reached ? "trophy" : doneToday > 0 ? "confident" : "study"} size={66} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-bold text-navy">Mục tiêu hôm nay</p>
            <p className="text-sm font-bold text-brand-500">
              {Math.min(doneToday, goal)}/{goal} phần
            </p>
          </div>
          <div className="mt-1.5 h-2.5 overflow-hidden rounded-full bg-[#e9edf3]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#a6efd6] to-[#55c8a2] transition-all"
              style={{ width: `${Math.min(100, (doneToday / goal) * 100)}%` }}
            />
          </div>
          <p className="mt-1 text-sm text-muted">
            {reached ? (
              <>
                Đạt mục tiêu rồi, giỏi quá! <span className="han-hand text-base text-green-dark">{HAND.great}</span>
              </>
            ) : doneToday > 0 ? (
              `Còn ${goal - doneToday} phần nữa thôi, cố lên!`
            ) : (
              "Học một phần nhỏ, chỉ khoảng 5 phút."
            )}
          </p>
        </div>
      </section>

      {/* Lối tắt */}
      <section className="grid grid-cols-4 gap-x-2 gap-y-3">
        <Shortcut href="/luyen-noi" icon="speak" label="Luyện nói AI" />
        <Shortcut href="/luyen-noi/goi-dien" icon="listen" label="Gọi cô giáo" />
        <Shortcut href="/on-tap" icon="review" label="Ôn tập" badge={dueCount} />
        <Shortcut href="/tu-vung" icon="vocab" label="Từ vựng" />
        <Shortcut href="/dat-cau" icon="write" label="Đặt câu" />
        <Shortcut href="/giao-trinh" icon="course" label="Khóa học" />
        <Shortcut href="/lo-trinh" icon="read" label="Pinyin" />
        <Shortcut href="/tien-do" icon="trophy" label="Thành tích" />
      </section>

      {/* Lộ trình HSK */}
      <section>
        <div className="mb-2 flex items-baseline justify-between">
          <h2 className="text-lg font-extrabold text-navy">Lộ trình HSK</h2>
          <Link href="/giao-trinh" className="text-sm font-bold text-brand-600">
            Xem tất cả →
          </Link>
        </div>
        <LevelPicker level={level} />
      </section>

      {hydrated && <LearningPath level={level} />}
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return "Chào buổi sáng";
  if (h < 14) return "Chào buổi trưa";
  if (h < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function Shortcut({ href, icon, label, badge = 0 }: { href: string; icon: BrandIconName; label: string; badge?: number }) {
  return (
    <Link href={href} className="relative flex flex-col items-center gap-1 active:scale-95">
      <IconTile name={icon} size={62} />
      <span className="text-center text-xs font-semibold leading-tight text-navy">{label}</span>
      {badge > 0 && (
        <span className="absolute right-1 -top-1 min-w-[22px] rounded-full bg-brand-500 px-1.5 text-center text-xs font-bold leading-[22px] text-white ring-2 ring-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

/** Huy hiệu HSK 1–6: cấp chưa học → không màu; cấp đang chọn có viền */
function LevelPicker({ level }: { level: number }) {
  const state = useAppState();
  return (
    <div className="grid grid-cols-3 gap-2">
      {HSK_LEVELS.map((lv) => {
        const t = levelTheme(lv.level);
        const done = lv.lessons.filter((l) => state.lessonsDone.includes(lessonKey(lv.level, l.n))).length;
        const started = levelStarted(state, lv.level);
        const on = lv.level === level;
        return (
          <button
            key={lv.level}
            type="button"
            onClick={() => setPathLevel(lv.level)}
            aria-pressed={on}
            className={`glass relative flex min-w-0 flex-col items-center gap-0.5 rounded-2xl px-2 pb-2 pt-2.5 transition ${on ? "ring-2 ring-offset-2 ring-offset-transparent" : ""}`}
            style={on ? ({ ["--tw-ring-color" as string]: started ? t.main : "#9aa1b1" } as React.CSSProperties) : undefined}
          >
            <BrandIcon name={`hsk${lv.level}` as BrandIconName} size={46} className={started ? "" : "opacity-55 grayscale"} />
            <span className="h-1.5 w-full overflow-hidden rounded-full bg-[#e3e6ee]">
              <span className="block h-full rounded-full" style={{ width: `${(done / lv.lessons.length) * 100}%`, background: t.main }} />
            </span>
            <span className="text-[0.7rem] font-medium text-muted">
              {done}/{lv.lessons.length} bài
            </span>
          </button>
        );
      })}
    </div>
  );
}
