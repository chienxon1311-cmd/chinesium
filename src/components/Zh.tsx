"use client";
// Hiển thị câu tiếng Trung: chữ Hán (giản/phồn theo cài đặt) + Pinyin + nghĩa tiếng Việt
import { useMemo, useState } from "react";
import { convertScript, toPinyin } from "@/lib/chinese";
import { sayZh, RATE_VALUE } from "@/lib/speech";
import { BrandIcon } from "./Brand";
import { useAppState } from "@/lib/store";

const SIZE = {
  sm: "text-xl",
  md: "text-2xl",
  lg: "text-3xl",
  xl: "text-5xl",
};

export function ZhBlock({
  zh,
  vi,
  py,
  size = "md",
  showPinyin,
  showVi,
  speak = true,
  className = "",
  zhTrad,
}: {
  zh: string;
  vi?: string;
  /** pinyin có sẵn (dữ liệu đã kiểm tra); nếu không có sẽ tự tạo */
  py?: string;
  zhTrad?: string;
  size?: keyof typeof SIZE;
  showPinyin?: boolean;
  showVi?: boolean;
  speak?: boolean;
  className?: string;
}) {
  const { settings } = useAppState();
  const pinyinOn = showPinyin ?? settings.showPinyin;
  const viOn = showVi ?? settings.showVietnamese;
  const shown = settings.script === "traditional" ? (zhTrad ?? convertScript(zh, "traditional")) : zh;
  const pinyin = useMemo(() => (pinyinOn ? (py ?? toPinyin(zh)) : ""), [pinyinOn, py, zh]);
  return (
    <div className={`flex items-start gap-3 ${className}`}>
      <div className="min-w-0 flex-1">
        <p
          lang={settings.script === "traditional" ? "zh-Hant" : "zh-Hans"}
          className={`han ${SIZE[size]} font-medium leading-snug text-ink`}
        >
          {shown}
        </p>
        {pinyinOn && pinyin && <p className="pinyin mt-0.5 text-base">{pinyin}</p>}
        {viOn && vi && <p className="mt-1 text-base text-muted">{vi}</p>}
      </div>
      {speak && <SpeakerButton text={zh} />}
    </div>
  );
}

export function SpeakerButton({
  text,
  rate,
  label = "Nghe",
  big = false,
}: {
  text: string;
  rate?: number;
  label?: string;
  big?: boolean;
}) {
  const { settings } = useAppState();
  const [playing, setPlaying] = useState(false);
  return (
    <button
      type="button"
      aria-label={`${label}: ${text}`}
      onClick={async () => {
        setPlaying(true);
        await sayZh(text, rate ?? RATE_VALUE[settings.rate]);
        setPlaying(false);
      }}
      className={`glass-strong flex shrink-0 items-center justify-center rounded-full active:scale-95 ${
        big ? "h-14 w-14" : "h-12 w-12"
      } ${playing ? "ring-2 ring-brand-200" : ""}`}
    >
      <BrandIcon name="u-volume" size={big ? 30 : 26} className={playing ? "animate-pulse" : ""} />
    </button>
  );
}

export function SpeakerIcon({ active = false, size = 24 }: { active?: boolean; size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
      <path d="M4 9v6h4l5 4V5L8 9z" strokeLinejoin="round" fill={active ? "currentColor" : "none"} />
      <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" strokeLinecap="round" />
    </svg>
  );
}
