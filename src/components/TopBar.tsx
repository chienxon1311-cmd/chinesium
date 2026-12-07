"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandIcon, LogoMark } from "./Brand";
import { streakDays } from "@/lib/learner";
import { dayKey } from "@/lib/srs";
import { useAppState, useHydrated } from "@/lib/store";

export function TopBar() {
  const path = usePathname();
  const state = useAppState();
  const hydrated = useHydrated();
  const streak = hydrated ? streakDays(state.activeDays) : 0;
  const studiedToday = hydrated && state.activeDays.includes(dayKey());
  if (path.startsWith("/luyen-noi/buoi-hoc") || path.startsWith("/luyen-noi/goi-dien") || path.startsWith("/hoc")) return null;
  return (
    <header className="glass sticky top-0 z-20 !rounded-none !border-x-0 !border-t-0">
      <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-2">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark size={34} />
          <span className="han whitespace-nowrap text-lg font-bold text-navy">中文小课堂</span>
        </Link>
        <div className="flex items-center gap-1">
          <Link
            href="/tien-do"
            aria-label={`Chuỗi ${streak} ngày học liên tục. Xem tiến độ`}
            className={`glass-strong flex items-center gap-1 whitespace-nowrap rounded-full py-1 pl-1.5 pr-3 text-base font-extrabold ${
              studiedToday ? "text-yellow-dark" : "text-muted"
            }`}
          >
            <BrandIcon name="u-fire" size={24} className={studiedToday ? "" : "opacity-50 grayscale"} />
            {streak}
          </Link>
          <Link
            href="/cai-dat"
            aria-label="Cài đặt"
            className={`ml-1 flex h-11 w-11 items-center justify-center rounded-full ${path === "/cai-dat" ? "glass-strong" : ""} text-navy`}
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
