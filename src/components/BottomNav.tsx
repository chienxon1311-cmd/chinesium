"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { BrandIcon, type BrandIconName } from "./Brand";

const ITEMS: { href: string; label: string; icon: BrandIconName; match?: string[] }[] = [
  { href: "/", label: "Trang chủ", icon: "home" },
  { href: "/giao-trinh", label: "Khóa học", icon: "course", match: ["/giao-trinh"] },
  { href: "/luyen-noi", label: "Luyện nói", icon: "speak", match: ["/luyen-noi"] },
  { href: "/tu-vung", label: "Từ vựng", icon: "vocab", match: ["/tu-vung", "/dat-cau"] },
  { href: "/on-tap", label: "Ôn tập", icon: "review", match: ["/on-tap"] },
];

export function BottomNav() {
  const path = usePathname();
  // Ẩn thanh điều hướng khi đang học / đang nói để màn hình gọn, tránh bấm nhầm
  if (path.startsWith("/luyen-noi/buoi-hoc") || path.startsWith("/luyen-noi/goi-dien") || path.startsWith("/hoc")) return null;
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 px-3 pb-2">
      <ul className="glass-strong mx-auto grid max-w-xl grid-cols-5 rounded-[26px] px-1 py-1">
        {ITEMS.map((it) => {
          const active = it.href === "/" ? path === "/" : (it.match ?? [it.href]).some((m) => path.startsWith(m));
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                className={`flex min-h-[62px] flex-col items-center justify-center gap-0.5 whitespace-nowrap rounded-[20px] px-0.5 text-[0.66rem] font-bold transition ${
                  active ? "bg-white/90 text-navy shadow-[0_6px_16px_rgba(36,54,107,0.14)]" : "text-muted"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <BrandIcon name={it.icon} size={active ? 32 : 28} className={active ? "" : "opacity-60 grayscale-[0.6]"} />
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/** Icon micro dạng nét (dùng trong nút ghi âm) */
export function MicIcon({ size = 25 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" aria-hidden>
      <rect x="8.6" y="2.8" width="6.8" height="11.6" rx="3.4" />
      <path d="M5.2 11.2a6.8 6.8 0 0 0 13.6 0M12 18v3.2M8.6 21.2h6.8" />
    </svg>
  );
}
