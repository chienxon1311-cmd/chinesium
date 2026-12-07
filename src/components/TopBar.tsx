"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoMark } from "./Brand";
import { streakDays } from "@/lib/learner";
import { dayKey } from "@/lib/srs";
import { useAppState, useHydrated } from "@/lib/store";

export function TopBar() {
  const path = usePathname();
  const state = useAppState();
  const hydrated = useHydrated();
  const streak = hydrated ? streakDays(state.activeDays) : 0;
  const today = hydrated ? (state.xpDays[dayKey()] ?? 0) : 0;
  const studiedToday = hydrated && state.activeDays.includes(dayKey());
  if (path.startsWith("/luyen-noi/buoi-hoc") || path.startsWith("/luyen-noi/goi-dien") || path.startsWith("/hoc")) return null;
  return (
    <header className="sticky top-0 z-20 border-b border-cream-dark bg-white/90 backdrop-blur">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-2">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark size={34} />
          <span className="han whitespace-nowrap text-lg font-bold text-navy">中文小课堂</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/tien-do"
            aria-label={`Chuỗi ${streak} ngày, hôm nay ${today} XP. Xem tiến độ`}
            className={`flex items-center gap-1.5 whitespace-nowrap rounded-full px-1 py-2 text-sm font-extrabold ${path === "/tien-do" ? "bg-brand-100" : ""}`}
          >
            <span className={`whitespace-nowrap rounded-full px-2 py-1 ${studiedToday ? "bg-gold-100 text-yellow-dark" : "bg-gray text-muted grayscale"}`}>🔥 {streak}</span>
            <span className="whitespace-nowrap rounded-full bg-brand-50 px-2 py-1 text-red">⚡ {today}</span>
          </Link>
          <Link
            href="/cai-dat"
            aria-label="Cài đặt"
            className={`flex h-11 w-11 items-center justify-center rounded-full ${path === "/cai-dat" ? "bg-brand-50" : ""} text-navy`}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
              <circle cx="12" cy="12" r="3" />
              <path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" />
            </svg>
          </Link>
        </div>
      </div>
    </header>
  );
}
