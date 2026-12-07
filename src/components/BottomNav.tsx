"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

const ITEMS = [
  { href: "/", label: "Trang chủ", icon: HomeIcon },
  { href: "/luyen-noi", label: "Luyện nói", icon: MicIcon },
  { href: "/tu-vung", label: "Từ vựng", icon: BookIcon },
  { href: "/dat-cau", label: "Đặt câu", icon: PenIcon },
  { href: "/on-tap", label: "Ôn tập", icon: RepeatIcon },
];

export function BottomNav() {
  const path = usePathname();
  // Ẩn thanh điều hướng khi đang trong buổi luyện nói để màn hình gọn, tránh bấm nhầm
  if (path.startsWith("/luyen-noi/buoi-hoc") || path.startsWith("/luyen-noi/goi-dien") || path.startsWith("/hoc")) return null;
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-cream-dark bg-white/95 backdrop-blur">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {ITEMS.map((it) => {
          const active = it.href === "/" ? path === "/" : path.startsWith(it.href);
          const Icon = it.icon;
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                className={`flex min-h-[64px] flex-col items-center justify-center gap-0.5 px-1 text-[0.72rem] font-medium ${
                  active ? "text-brand-600" : "text-muted"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span className={`flex h-8 w-12 items-center justify-center rounded-full ${active ? "bg-brand-100" : ""}`}>
                  <Icon />
                </span>
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

function HomeIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z" strokeLinejoin="round" />
    </svg>
  );
}
export function MicIcon({ size = 24 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <rect x="9" y="3" width="6" height="11" rx="3" />
      <path d="M5 11a7 7 0 0 0 14 0M12 18v3" strokeLinecap="round" />
    </svg>
  );
}
function BookIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z" strokeLinejoin="round" />
      <path d="M4 19V5M9 7h6" strokeLinecap="round" />
    </svg>
  );
}
function PenIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 20h4L19 9l-4-4L4 16z" strokeLinejoin="round" />
      <path d="M13.5 6.5l4 4" />
    </svg>
  );
}
function RepeatIcon() {
  return (
    <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 12a8 8 0 0 1 14-5.3M20 12a8 8 0 0 1-14 5.3" strokeLinecap="round" />
      <path d="M18 3v4h-4M6 21v-4h4" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}
