"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

type IconProps = { filled?: boolean; size?: number };

const ITEMS: { href: string; label: string; icon: (p: IconProps) => React.ReactNode; match?: string[] }[] = [
  { href: "/", label: "Trang chủ", icon: HomeIcon },
  { href: "/giao-trinh", label: "Khóa học", icon: LayersIcon, match: ["/giao-trinh"] },
  { href: "/luyen-noi", label: "Luyện nói", icon: (p) => <MicIcon {...p} />, match: ["/luyen-noi"] },
  { href: "/tu-vung", label: "Từ vựng", icon: VocabIcon, match: ["/tu-vung", "/dat-cau"] },
  { href: "/on-tap", label: "Ôn tập", icon: ReviewIcon, match: ["/on-tap"] },
];

export function BottomNav() {
  const path = usePathname();
  // Ẩn thanh điều hướng khi đang học / đang nói để màn hình gọn, tránh bấm nhầm
  if (path.startsWith("/luyen-noi/buoi-hoc") || path.startsWith("/luyen-noi/goi-dien") || path.startsWith("/hoc")) return null;
  return (
    <nav className="safe-bottom fixed inset-x-0 bottom-0 z-30 border-t border-cream-dark bg-white/95 shadow-[0_-4px_16px_rgba(11,21,41,0.05)] backdrop-blur">
      <ul className="mx-auto grid max-w-xl grid-cols-5">
        {ITEMS.map((it) => {
          const active = it.href === "/" ? path === "/" : (it.match ?? [it.href]).some((m) => path.startsWith(m));
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                className={`flex min-h-[66px] flex-col items-center justify-center gap-0.5 px-1 text-[0.72rem] font-semibold ${
                  active ? "text-red" : "text-navy-500"
                }`}
                aria-current={active ? "page" : undefined}
              >
                <span className={`flex h-9 w-12 items-center justify-center rounded-xl transition ${active ? "bg-brand-50" : ""}`}>
                  {it.icon({ filled: active })}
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

const line = { fill: "none", stroke: "currentColor", strokeWidth: 1.9, strokeLinecap: "round", strokeLinejoin: "round" } as const;

function HomeIcon({ filled, size = 25 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      {filled ? (
        <path d="M11.3 2.6a1.1 1.1 0 0 1 1.4 0l8.3 7a1 1 0 0 1 .4.8V20a1.5 1.5 0 0 1-1.5 1.5H15v-6.2a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v6.2H4.6A1.5 1.5 0 0 1 3.1 20v-9.6a1 1 0 0 1 .4-.8z" fill="currentColor" />
      ) : (
        <path d="M3.5 10.5 12 3.3l8.5 7.2V20a1 1 0 0 1-1 1H15v-6h-6v6H4.5a1 1 0 0 1-1-1z" {...line} />
      )}
    </svg>
  );
}
function LayersIcon({ filled, size = 25 }: IconProps) {
  const p = filled ? { fill: "currentColor", stroke: "currentColor", strokeWidth: 1.4, strokeLinejoin: "round" as const } : line;
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <path d="M12 3 2.8 7.8 12 12.6l9.2-4.8z" {...p} />
      <path d="m2.8 12 9.2 4.8 9.2-4.8" {...line} />
      <path d="m2.8 16.2 9.2 4.8 9.2-4.8" {...line} />
    </svg>
  );
}
export function MicIcon({ size = 25, filled }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="8.6" y="2.8" width="6.8" height="11.6" rx="3.4" {...(filled ? { fill: "currentColor" } : line)} />
      <path d="M5.2 11.2a6.8 6.8 0 0 0 13.6 0M12 18v3.2M8.6 21.2h6.8" {...line} />
    </svg>
  );
}
function VocabIcon({ filled, size = 25 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="3.2" y="3.2" width="17.6" height="17.6" rx="4" {...(filled ? { fill: "currentColor" } : line)} />
      <text
        x="12"
        y="16.6"
        textAnchor="middle"
        fontSize="11"
        fontWeight="700"
        fill={filled ? "#fff" : "currentColor"}
        fontFamily="'Noto Sans SC','PingFang SC',sans-serif"
      >
        词
      </text>
    </svg>
  );
}
function ReviewIcon({ filled, size = 25 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <rect x="4.5" y="4" width="15" height="17.5" rx="2.5" {...(filled ? { fill: "currentColor" } : line)} />
      <rect x="8.5" y="2.5" width="7" height="3.6" rx="1.2" fill={filled ? "#fff" : "white"} stroke="currentColor" strokeWidth="1.6" />
      <path d="m8 11.5 1.5 1.5 2.6-2.8M8 16.5l1.5 1.5 2.6-2.8M14 11.5h2.5M14 16.5h2.5" {...line} stroke={filled ? "#fff" : "currentColor"} />
    </svg>
  );
}
