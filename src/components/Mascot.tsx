// Gấu trúc đội nón lá — linh vật của 中文小课堂 (bộ sticker trong public/brand/panda).
import Image from "next/image";

export type MascotMood =
  | "happy" // Vui vẻ
  | "confident" // Tự tin
  | "think" // Suy nghĩ
  | "study" // Học bài
  | "cheer" // Hoàn thành (ăn mừng)
  | "sad" // Khích lệ (ôm trái tim) — dùng khi trả lời sai
  | "surprise" // Ngạc nhiên
  | "sleep" // Nghỉ ngơi
  | "wave" // Vẫy chào
  | "main"; // Dáng đứng cả người, ôm sách

const FILE: Record<MascotMood, { src: string; w: number; h: number }> = {
  happy: { src: "happy", w: 313, h: 300 },
  wave: { src: "happy", w: 313, h: 300 },
  confident: { src: "confident", w: 312, h: 300 },
  think: { src: "think", w: 270, h: 300 },
  study: { src: "study", w: 299, h: 300 },
  cheer: { src: "celebrate", w: 332, h: 300 },
  sad: { src: "heart", w: 313, h: 300 },
  surprise: { src: "surprise", w: 309, h: 300 },
  sleep: { src: "sleep", w: 324, h: 300 },
  main: { src: "main", w: 363, h: 520 },
};

export function Mascot({ mood = "happy", size = 96, className = "" }: { mood?: MascotMood; size?: number; className?: string }) {
  const f = FILE[mood];
  return (
    <Image
      src={`/brand/panda/${f.src}.webp`}
      alt=""
      aria-hidden
      width={size}
      height={Math.round((size * f.h) / f.w)}
      unoptimized
      priority={mood === "main"}
      draggable={false}
      className={`select-none ${mood === "cheer" ? "animate-mascot-bounce" : ""} ${className}`}
    />
  );
}

/** Gấu trúc kèm bong bóng lời nói */
export function MascotSays({
  children,
  mood = "happy",
  size = 84,
}: {
  children: React.ReactNode;
  mood?: MascotMood;
  size?: number;
}) {
  return (
    <div className="flex items-end gap-2">
      <Mascot mood={mood} size={size} className="shrink-0" />
      <div className="relative mb-5 flex-1 rounded-2xl border-2 border-cream-dark bg-white px-4 py-3 text-base font-medium text-ink shadow-[0_2px_0_var(--color-cream-dark)]">
        <span className="absolute -left-[9px] bottom-4 h-4 w-4 rotate-45 border-b-2 border-l-2 border-cream-dark bg-white" />
        {children}
      </div>
    </div>
  );
}
