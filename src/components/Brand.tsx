// Logo, icon màu và hoa văn trang trí theo bộ nhận diện 中文小课堂.
import Image from "next/image";

export function LogoMark({ size = 36 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden>
      <rect width="40" height="40" rx="9" fill="#d8383b" />
      <text x="20" y="29.5" textAnchor="middle" fontSize="27" fontWeight="900" fill="#fff" fontFamily="'Noto Sans SC','PingFang SC',sans-serif">
        中
      </text>
    </svg>
  );
}

export type BrandIconName =
  // chức năng chính
  | "home"
  | "course"
  | "lesson"
  | "vocab"
  | "grammar"
  | "listen"
  | "speak"
  | "read"
  | "write"
  | "review"
  | "test"
  | "trophy"
  // cấp HSK
  | "hsk1"
  | "hsk2"
  | "hsk3"
  | "hsk4"
  | "hsk5"
  | "hsk6"
  // chủ đề
  | "t-family"
  | "t-food"
  | "t-shopping"
  | "t-travel"
  | "t-time"
  | "t-life"
  | "t-study"
  // minh hoạ
  | "i-video"
  | "i-books"
  | "i-target"
  | "i-idea"
  // tiện ích & trạng thái
  | "u-play"
  | "u-pause"
  | "u-volume"
  | "u-mute"
  | "u-repeat"
  | "u-star"
  | "u-bookmark"
  | "u-correct"
  | "u-wrong"
  | "u-info"
  | "u-help"
  | "u-lock"
  | "u-unlock"
  | "u-fire"
  | "u-bolt";

/** Icon 3D trong bộ icon v2 (nền trong suốt, giữ tỉ lệ trong ô vuông) */
export function BrandIcon({ name, size = 48, className = "" }: { name: BrandIconName; size?: number; className?: string }) {
  return (
    <Image
      src={`/brand/icons/${name}.webp`}
      alt=""
      aria-hidden
      width={size}
      height={size}
      unoptimized
      draggable={false}
      className={`select-none object-contain ${className}`}
      style={{ width: size, height: size }}
    />
  );
}

/** Icon đặt trong ô kính bo tròn */
export function IconTile({
  name,
  size = 60,
  tint,
  className = "",
}: {
  name: BrandIconName;
  size?: number;
  tint?: string;
  className?: string;
}) {
  return (
    <span
      className={`icon-tile inline-flex shrink-0 items-center justify-center rounded-[28%] ${className}`}
      style={{ width: size, height: size, background: tint ? `linear-gradient(160deg, rgba(255,255,255,0.92), ${tint})` : undefined }}
    >
      <BrandIcon name={name} size={Math.round(size * 0.68)} />
    </span>
  );
}

/** Mây cát tường — vẽ nét, dùng làm hoa văn nền */
export function CloudPattern({ className = "", color = "#f3c98b" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 160 70" className={className} fill="none" stroke={color} strokeWidth="3" strokeLinecap="round" aria-hidden>
      <path d="M20 58h120c10 0 16-8 13-16-3-7-11-9-17-6 1-11-8-20-19-18-6-11-21-14-31-6-7-6-19-5-24 3-9-3-19 3-19 13-9-1-16 6-15 15 1 9 6 15 12 15z" />
      <path d="M58 36c0-6 5-10 10-10s9 4 9 9-4 8-8 8-6-3-6-6 2-4 4-4" />
      <path d="M98 40c0-5 4-8 8-8s7 3 7 7-3 6-6 6" />
    </svg>
  );
}

/** Sóng nước kiểu cổ (thanh hải ba) */
export function WavePattern({ className = "", color = "#f3c98b" }: { className?: string; color?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} fill="none" stroke={color} strokeWidth="3" aria-hidden>
      {[48, 36, 24, 12].map((r) => (
        <path key={r} d={`M${60 - r} 60a${r} ${r} 0 0 1 ${r * 2} 0`} />
      ))}
      {[34, 24, 14].map((r) => (
        <path key={`l${r}`} d={`M${12 - r} 60a${r} ${r} 0 0 1 ${r * 2} 0`} />
      ))}
      {[34, 24, 14].map((r) => (
        <path key={`r${r}`} d={`M${108 - r} 60a${r} ${r} 0 0 1 ${r * 2} 0`} />
      ))}
    </svg>
  );
}
