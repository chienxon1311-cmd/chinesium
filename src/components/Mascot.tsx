// "Bé Trúc" — chú gấu trúc nhỏ đồng hành cùng người học (nhân vật riêng của 中文小课堂).
export type MascotMood = "happy" | "cheer" | "sad" | "think" | "wave";

export function Mascot({ mood = "happy", size = 96, className = "" }: { mood?: MascotMood; size?: number; className?: string }) {
  const ink = "#23302b";
  const armsUp = mood === "cheer";
  return (
    <svg
      viewBox="0 0 120 130"
      width={size}
      height={(size * 130) / 120}
      className={`${mood === "cheer" ? "animate-mascot-bounce" : ""} ${className}`}
      role="img"
      aria-label="Bé Trúc"
    >
      {/* thân */}
      <ellipse cx="60" cy="104" rx="34" ry="24" fill="#fff" stroke={ink} strokeWidth="3" />
      <ellipse cx="60" cy="108" rx="18" ry="13" fill="#eef4f1" />
      {/* chân */}
      <ellipse cx="40" cy="124" rx="11" ry="6" fill={ink} />
      <ellipse cx="80" cy="124" rx="11" ry="6" fill={ink} />
      {/* tay */}
      {armsUp ? (
        <>
          <path d="M30 96 Q14 80 18 62" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M90 96 Q106 80 102 62" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "wave" ? (
        <>
          <path d="M30 98 Q20 108 26 116" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M90 96 Q108 86 106 66" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
        </>
      ) : mood === "think" ? (
        <>
          <path d="M30 98 Q20 108 26 116" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M88 100 Q82 86 72 78" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
        </>
      ) : (
        <>
          <path d="M30 98 Q20 108 26 116" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
          <path d="M90 98 Q100 108 94 116" stroke={ink} strokeWidth="13" strokeLinecap="round" fill="none" />
        </>
      )}
      {/* tai */}
      <circle cx="27" cy="24" r="13" fill={ink} />
      <circle cx="93" cy="24" r="13" fill={ink} />
      {/* đầu */}
      <ellipse cx="60" cy="50" rx="40" ry="35" fill="#fff" stroke={ink} strokeWidth="3" />
      {/* mầm tre trên đầu */}
      <path d="M60 16 Q58 8 62 2" stroke="#3f7563" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M61 6 Q72 0 78 6 Q70 12 61 6Z" fill="#5a9a7f" />
      {/* quầng mắt */}
      <ellipse cx="42" cy="50" rx="11" ry="13" fill={ink} transform="rotate(-25 42 50)" />
      <ellipse cx="78" cy="50" rx="11" ry="13" fill={ink} transform="rotate(25 78 50)" />
      {/* mắt */}
      {mood === "cheer" ? (
        <>
          <path d="M37 50 Q43 43 49 50" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
          <path d="M71 50 Q77 43 83 50" stroke="#fff" strokeWidth="3.5" fill="none" strokeLinecap="round" />
        </>
      ) : mood === "sad" ? (
        <>
          <circle cx="44" cy="53" r="5" fill="#fff" />
          <circle cx="45" cy="55" r="2.6" fill={ink} />
          <circle cx="76" cy="53" r="5" fill="#fff" />
          <circle cx="75" cy="55" r="2.6" fill={ink} />
          <path d="M36 42 L49 46" stroke={ink} strokeWidth="3" strokeLinecap="round" />
          <path d="M84 42 L71 46" stroke={ink} strokeWidth="3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="44" cy="50" r="5.5" fill="#fff" />
          <circle cx={mood === "think" ? 46 : 45} cy={mood === "think" ? 47 : 51} r="3" fill={ink} />
          <circle cx="76" cy="50" r="5.5" fill="#fff" />
          <circle cx={mood === "think" ? 78 : 77} cy={mood === "think" ? 47 : 51} r="3" fill={ink} />
        </>
      )}
      {/* má hồng */}
      <ellipse cx="32" cy="66" rx="6" ry="3.5" fill="#f4b7b0" opacity=".8" />
      <ellipse cx="88" cy="66" rx="6" ry="3.5" fill="#f4b7b0" opacity=".8" />
      {/* mũi + miệng */}
      <ellipse cx="60" cy="62" rx="5" ry="3.5" fill={ink} />
      {mood === "sad" ? (
        <path d="M52 74 Q60 68 68 74" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      ) : mood === "cheer" ? (
        <path d="M50 68 Q60 82 70 68 Z" fill="#c0504a" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
      ) : mood === "think" ? (
        <path d="M54 72 L66 71" stroke={ink} strokeWidth="3" strokeLinecap="round" />
      ) : (
        <path d="M52 69 Q60 77 68 69" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** Bé Trúc kèm bong bóng lời nói */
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
      <div className="relative mb-6 flex-1 rounded-2xl border-2 border-cream-dark bg-white px-4 py-3 text-base font-medium text-ink">
        <span className="absolute -left-[9px] bottom-4 h-4 w-4 rotate-45 border-b-2 border-l-2 border-cream-dark bg-white" />
        {children}
      </div>
    </div>
  );
}
