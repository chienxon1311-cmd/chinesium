"use client";
import Link from "next/link";
import { LearningPath } from "@/components/LearningPath";
import { MascotSays } from "@/components/Mascot";
import { HSK_LEVELS } from "@/data/hsk";
import { lessonKey } from "@/lib/hsk";
import { countDue } from "@/lib/learner";
import { defaultLevel } from "@/lib/path";
import { dayKey } from "@/lib/srs";
import { setPathLevel, useAppState, useHydrated } from "@/lib/store";

export default function Home() {
  const state = useAppState();
  const hydrated = useHydrated();
  const name = state.settings.learnerName;
  const dueCount = hydrated ? countDue(state) : 0;
  const level = defaultLevel(state);
  const xpToday = state.xpDays[dayKey()] ?? 0;
  const goal = state.settings.dailyGoal;
  const reached = xpToday >= goal;

  return (
    <div className="flex flex-col gap-4">
      {/* mục tiêu hôm nay + Bé Trúc */}
      <div className="mt-1 rounded-3xl border-2 border-cream-dark bg-white p-4">
        <MascotSays mood={reached ? "cheer" : "wave"} size={78}>
          {!hydrated ? (
            "Xin chào!"
          ) : reached ? (
            <>Hôm nay {name ? name + " " : ""}đã đạt mục tiêu rồi! Học thêm để nhớ lâu hơn nhé 🎉</>
          ) : xpToday > 0 ? (
            <>Cố lên{name ? `, ${name}` : ""}! Còn {goal - xpToday} XP nữa là đạt mục tiêu hôm nay.</>
          ) : (
            <>
              {greeting()}
              {name ? `, ${name}` : ""}! Mình học một phần nhỏ nhé, chỉ khoảng 5 phút thôi.
            </>
          )}
        </MascotSays>
        <div className="mt-1 flex items-center gap-3">
          <span className="text-xl">⚡</span>
          <div className="h-4 flex-1 overflow-hidden rounded-full bg-cream-dark">
            <div
              className="h-full rounded-full bg-[#f5c33b] transition-all"
              style={{ width: `${Math.min(100, (xpToday / goal) * 100)}%` }}
            />
          </div>
          <span className="text-sm font-bold text-gold-600">
            {hydrated ? xpToday : 0}/{goal} XP
          </span>
        </div>
      </div>

      {/* lối tắt */}
      <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1">
        <Shortcut href="/luyen-noi" icon="🎙️" label="Nói với AI" />
        <Shortcut href="/luyen-noi/goi-dien" icon="📞" label="Gọi điện" />
        <Shortcut href="/on-tap" icon="🔁" label="Ôn tập" badge={dueCount} />
        <Shortcut href="/tu-vung" icon="📖" label="Từ vựng" />
        <Shortcut href="/lo-trinh" icon="🔤" label="Pinyin" />
      </div>

      {/* chọn cấp */}
      <LevelPicker level={level} />

      {hydrated && <LearningPath level={level} />}
    </div>
  );
}

function Shortcut({ href, icon, label, badge = 0 }: { href: string; icon: string; label: string; badge?: number }) {
  return (
    <Link
      href={href}
      className="btn3d relative flex min-w-[78px] shrink-0 flex-col items-center gap-1 rounded-2xl border-2 border-cream-dark bg-white px-2 py-2.5"
    >
      <span className="text-2xl">{icon}</span>
      <span className="whitespace-nowrap text-xs font-bold text-brand-800">{label}</span>
      {badge > 0 && (
        <span className="absolute -right-1 -top-1 min-w-[22px] rounded-full bg-danger-600 px-1.5 text-center text-xs font-bold leading-[22px] text-white">
          {badge > 99 ? "99+" : badge}
        </span>
      )}
    </Link>
  );
}

function LevelPicker({ level }: { level: number }) {
  const state = useAppState();
  return (
    <div className="grid grid-cols-6 gap-1.5">
      {HSK_LEVELS.map((lv) => {
        const done = lv.lessons.filter((l) => state.lessonsDone.includes(lessonKey(lv.level, l.n))).length;
        const on = lv.level === level;
        return (
          <button
            key={lv.level}
            type="button"
            onClick={() => setPathLevel(lv.level)}
            aria-pressed={on}
            className={`btn3d flex min-w-0 flex-col items-center rounded-2xl border-2 py-1.5 ${
              on ? "border-brand-600 bg-brand-600 text-white" : "border-cream-dark bg-white text-brand-800"
            }`}
          >
            <span className="text-[0.65rem] font-bold leading-none opacity-80">HSK</span>
            <span className="text-xl font-extrabold leading-tight">{lv.level}</span>
            <span className={`text-[0.6rem] leading-none ${on ? "text-white/80" : "text-muted"}`}>
              {done}/{lv.lessons.length}
            </span>
          </button>
        );
      })}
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

