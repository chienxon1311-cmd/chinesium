"use client";
import Link from "next/link";
import { useMemo } from "react";
import { BrandIcon, CloudPattern, WavePattern, type BrandIconName } from "@/components/Brand";
import { BookStack } from "@/components/BookStack";
import { LearningPath } from "@/components/LearningPath";
import { Mascot } from "@/components/Mascot";
import { HSK_LEVELS } from "@/data/hsk";
import { lessonKey } from "@/lib/hsk";
import { countDue } from "@/lib/learner";
import { levelTheme } from "@/lib/level-theme";
import { currentIndex, defaultLevel, levelUnits } from "@/lib/path";
import { dayKey } from "@/lib/srs";
import { setPathLevel, useAppState, useHydrated } from "@/lib/store";

export default function Home() {
  const state = useAppState();
  const hydrated = useHydrated();
  const name = state.settings.learnerName;
  const dueCount = hydrated ? countDue(state) : 0;
  const level = defaultLevel(state);
  const xpToday = hydrated ? (state.xpDays[dayKey()] ?? 0) : 0;
  const goal = state.settings.dailyGoal;
  const reached = xpToday >= goal;

  // phần đang học của cấp đang chọn (cho nút "Học tiếp")
  const units = useMemo(() => levelUnits(level), [level]);
  const cur = currentIndex(state, units);
  const curNode = units.flatMap((u) => u.nodes).find((nd) => nd.index === cur);
  const curLesson = curNode && units.find((u) => u.lesson.n === curNode.n)?.lesson;
  const started = state.pathDone.length > 0 || state.lessonsDone.some((k) => k.startsWith("hsk"));

  return (
    <div className="flex flex-col gap-5">
      {/* Hero */}
      <section className="relative mt-1 overflow-hidden rounded-[28px] border border-cream-dark bg-gradient-to-br from-[#fff3e3] via-[#fff8ee] to-[#fde9e4] px-5 pb-5 pt-5">
        <CloudPattern className="absolute -right-4 top-3 w-32 opacity-60" />
        <WavePattern className="absolute -bottom-1 right-24 w-28 opacity-60" />
        <div className="relative z-10 pr-[112px]">
          <p className="text-sm font-semibold text-red">
            {hydrated ? greeting() : "Xin chào"}
            {name ? `, ${name}` : ""}!
          </p>
          <h1 className="mt-1 text-[1.3rem] font-extrabold leading-tight text-navy">Học tiếng Trung từ cơ bản đến nâng cao</h1>
          <p className="mt-1.5 text-sm leading-snug text-muted">Lộ trình HSK 1–6, luyện nghe – nói – đọc – viết cùng bạn đồng hành dễ thương!</p>
        </div>
        <Mascot mood="main" size={132} className="absolute -right-1 bottom-14 z-10" />
        {hydrated && curNode && curLesson ? (
          <Link
            href={`/hoc?l=${curNode.level}&b=${curNode.n}&p=${curNode.part}`}
            className="btn3d relative z-10 mt-4 flex min-h-[56px] items-center justify-between gap-2 rounded-2xl border-red-dark bg-red px-4 text-white"
          >
            <span className="min-w-0">
              <span className="block text-base font-extrabold">{started ? "Học tiếp" : "Bắt đầu học ngay"}</span>
              <span className="block truncate text-xs text-white/85">
                HSK {curNode.level} · Bài {curNode.n}: {curLesson.titleVi}
              </span>
            </span>
            <span className="text-2xl">→</span>
          </Link>
        ) : (
          <Link
            href="/giao-trinh"
            className="btn3d relative z-10 mt-4 flex min-h-[56px] items-center justify-center rounded-2xl border-red-dark bg-red text-base font-extrabold text-white"
          >
            Bắt đầu học ngay →
          </Link>
        )}
      </section>

      {/* Mục tiêu hôm nay */}
      <section className="flex items-center gap-3 rounded-3xl border border-cream-dark bg-white p-4 shadow-[0_2px_8px_rgba(11,21,41,0.05)]">
        <Mascot mood={reached ? "cheer" : xpToday > 0 ? "confident" : "study"} size={64} className="shrink-0" />
        <div className="min-w-0 flex-1">
          <div className="flex items-baseline justify-between gap-2">
            <p className="font-bold text-navy">Mục tiêu hôm nay</p>
            <p className="text-sm font-bold text-red">
              {xpToday}/{goal} XP
            </p>
          </div>
          <div className="mt-1.5 h-3 overflow-hidden rounded-full bg-gray">
            <div className="h-full rounded-full bg-red transition-all" style={{ width: `${Math.min(100, (xpToday / goal) * 100)}%` }} />
          </div>
          <p className="mt-1 text-sm text-muted">
            {reached ? "Đạt mục tiêu rồi, giỏi quá! 🎉" : xpToday > 0 ? `Còn ${goal - xpToday} XP nữa thôi, cố lên!` : "Học một phần nhỏ, chỉ khoảng 5 phút."}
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
          <Link href="/giao-trinh" className="text-sm font-bold text-red">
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
      <span className="flex h-[62px] w-[62px] items-center justify-center">
        <BrandIcon name={icon} size={62} />
      </span>
      <span className="text-center text-xs font-semibold leading-tight text-navy">{label}</span>
      {badge > 0 && (
        <span className="absolute right-1 top-0 min-w-[22px] rounded-full bg-red px-1.5 text-center text-xs font-bold leading-[22px] text-white ring-2 ring-cream">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

function LevelPicker({ level }: { level: number }) {
  const state = useAppState();
  return (
    <div className="grid grid-cols-3 gap-2">
      {HSK_LEVELS.map((lv) => {
        const t = levelTheme(lv.level);
        const done = lv.lessons.filter((l) => state.lessonsDone.includes(lessonKey(lv.level, l.n))).length;
        const on = lv.level === level;
        return (
          <button
            key={lv.level}
            type="button"
            onClick={() => setPathLevel(lv.level)}
            aria-pressed={on}
            className="btn3d flex min-w-0 flex-col items-center gap-0.5 rounded-2xl border-2 px-2 pb-2 pt-2.5"
            style={{ background: t.soft, borderColor: on ? t.main : "transparent", borderBottomColor: on ? t.dark : `${t.main}33` }}
          >
            <BookStack color={t.main} dark={t.dark} size={34} />
            <span className="text-base font-extrabold text-navy">HSK {lv.level}</span>
            <span className="h-1.5 w-full overflow-hidden rounded-full bg-white/80">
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
