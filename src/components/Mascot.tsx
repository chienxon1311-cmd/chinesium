// Trúc Trúc (竹竹) — linh vật gấu trúc đội nón lá của 中文小课堂 (bộ sticker trong public/brand/panda).
import Image from "next/image";

export type MascotMood =
  | "happy" // Vui vẻ
  | "confident" // Tự tin
  | "think" // Suy nghĩ
  | "study" // Học bài
  | "cheer" // Hoàn thành (ăn mừng)
  | "sad" // Thích thú / khích lệ (ôm trái tim) — dùng khi trả lời sai
  | "surprise" // Ngạc nhiên
  | "sleep" // Nghỉ ngơi
  | "wave" // Vẫy chào
  | "main" // Dáng đứng cả người, ôm sách
  | "listen" // Luyện nghe (tai nghe)
  | "laptop" // Học online (laptop)
  | "speak" // Luyện nói (loa)
  | "trophy"; // Đạt thành tích

const FILE: Record<MascotMood, { src: string; w: number; h: number }> = {
  happy: { src: "happy", w: 355, h: 300 },
  wave: { src: "happy", w: 355, h: 300 },
  confident: { src: "confident", w: 362, h: 300 },
  think: { src: "think", w: 325, h: 300 },
  study: { src: "study", w: 353, h: 300 },
  cheer: { src: "cheer", w: 388, h: 300 },
  sad: { src: "heart", w: 310, h: 300 },
  surprise: { src: "surprise", w: 325, h: 300 },
  sleep: { src: "sleep", w: 415, h: 300 },
  main: { src: "main", w: 379, h: 520 },
  listen: { src: "listen", w: 348, h: 300 },
  laptop: { src: "laptop", w: 349, h: 300 },
  speak: { src: "speak", w: 381, h: 300 },
  trophy: { src: "trophy", w: 417, h: 300 },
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

/** Trúc Trúc kèm bong bóng lời nói */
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
      <div className="glass-strong relative mb-4 flex-1 rounded-2xl px-4 py-3 text-base font-medium text-ink">
        <span className="absolute -left-[7px] bottom-4 h-3.5 w-3.5 rotate-45 border-b border-l border-white bg-white/90" />
        {children}
      </div>
    </div>
  );
}
