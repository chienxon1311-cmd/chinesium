"use client";
// Bản đồ bài học kiểu Duolingo: đường zig-zag các nút tròn, chia chặng theo từng bài HSK.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { convertScript } from "@/lib/chinese";
import { currentIndex, isNodeDone, levelUnits, nodeXp, type PathNode } from "@/lib/path";
import { playSfx, unlockSfx } from "@/lib/sfx";
import { setPathLevel, useAppState } from "@/lib/store";
import { Mascot } from "./Mascot";

const COLORS = [
  { bg: "#3f9a6e", shadow: "#2c7350" },
  { bg: "#4c8fd6", shadow: "#2f6aa8" },
  { bg: "#d0873a", shadow: "#a4651f" },
  { bg: "#8a5cc2", shadow: "#673f99" },
  { bg: "#d0567a", shadow: "#a43a5a" },
  { bg: "#2a9d9b", shadow: "#1d7472" },
];
const OFFSETS = [0, 46, 70, 46, 0, -46, -70, -46];

export function LearningPath({ level }: { level: number }) {
  const state = useAppState();
  const units = useMemo(() => levelUnits(level), [level]);
  const cur = currentIndex(state, units);
  const [open, setOpen] = useState<string | null>(null);
  const curRef = useRef<HTMLDivElement>(null);

  // cuộn tới nút đang học (khi đã học qua vài nút)
  useEffect(() => {
    if (cur > 0) curRef.current?.scrollIntoView({ block: "center" });
  }, [level, cur]);

  return (
    <div className="flex flex-col gap-2 pb-6" onPointerDown={unlockSfx}>
      {units.map((u, ui) => {
        const color = COLORS[ui % COLORS.length];
        const parts = u.nodes.length - 1;
        return (
          <section key={u.lesson.n} className="flex flex-col">
            {/* băng tên chặng */}
            <div
              className="mt-4 flex items-center gap-3 rounded-2xl px-4 py-3 text-white"
              style={{ background: color.bg, boxShadow: `0 5px 0 ${color.shadow}` }}
            >
              <div className="min-w-0 flex-1">
                <p className="text-xs font-extrabold uppercase tracking-wider opacity-85">
                  HSK {level} · Bài {u.lesson.n}
                </p>
                <p className="text-lg font-bold leading-snug">{u.lesson.titleVi}</p>
                <p className="han text-base opacity-90">{convertScript(u.lesson.titleZh, state.settings.script)}</p>
              </div>
              <Link
                href={`/giao-trinh/bai?l=${level}&b=${u.lesson.n}`}
                className="flex shrink-0 flex-col items-center rounded-xl border-2 border-white/40 px-2.5 py-1.5 text-xs font-bold active:bg-white/20"
              >
                <span className="text-xl">📖</span>
                Sách
              </Link>
            </div>

            {/* các nút */}
            <div className="relative flex flex-col items-center gap-9 pb-2 pt-12">
              {u.nodes.map((nd, k) => {
                const done = isNodeDone(state, nd);
                const isCur = nd.index === cur;
                const locked = !done && !isCur && (cur === -1 ? false : nd.index > cur);
                const off = OFFSETS[k % OFFSETS.length];
                return (
                  <div key={nd.key} ref={isCur ? curRef : undefined} className="flex w-full flex-col items-center">
                    <div className="relative" style={{ transform: `translateX(${off}px)` }}>
                      {isCur && (
                        <span className="animate-bob absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl border-2 border-cream-dark bg-white px-3 py-1.5 text-sm font-extrabold" style={{ color: color.bg }}>
                          {done ? "ÔN LẠI" : "BẮT ĐẦU"}
                          <span className="absolute -bottom-[7px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 border-b-2 border-r-2 border-cream-dark bg-white" />
                        </span>
                      )}
                      {isCur && (
                        <span className="animate-node-ring absolute -inset-2.5 rounded-full border-[6px]" style={{ borderColor: `${color.bg}55` }} />
                      )}
                      <NodeButton
                        nd={nd}
                        done={done}
                        locked={locked}
                        color={color}
                        onClick={() => {
                          playSfx("tap");
                          setOpen(open === nd.key ? null : nd.key);
                        }}
                      />
                      {isCur && (
                        <div className={`pointer-events-none absolute top-0 ${off >= 0 ? "-left-28" : "-right-28"}`}>
                          <Mascot mood="wave" size={82} className="animate-bob" />
                        </div>
                      )}
                    </div>
                    {open === nd.key && (
                      <NodePopover nd={nd} parts={parts} done={done} locked={locked} color={color} onClose={() => setOpen(null)} />
                    )}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {units.length > 0 && (
        <div className="mt-6 flex flex-col items-center gap-3 rounded-3xl border-2 border-cream-dark bg-white p-6 text-center">
          <span className="text-6xl">🏆</span>
          <p className="text-xl font-bold text-brand-800">{cur === -1 ? `Đã hoàn thành HSK ${level}!` : `Đích đến: hoàn thành HSK ${level}`}</p>
          {level < 6 && (
            <button
              type="button"
              onClick={() => {
                setPathLevel(level + 1);
                window.scrollTo({ top: 0 });
              }}
              className="btn3d min-h-[52px] rounded-2xl border-[#2c8a57] bg-[#58b77f] px-6 font-extrabold text-white"
            >
              SANG HSK {level + 1} →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

function NodeButton({
  nd,
  done,
  locked,
  color,
  onClick,
}: {
  nd: PathNode;
  done: boolean;
  locked: boolean;
  color: { bg: string; shadow: string };
  onClick: () => void;
}) {
  const bg = locked ? "#e3ddd1" : done ? "#f5c33b" : color.bg;
  const shadow = locked ? "#c6bfb0" : done ? "#cf9a14" : color.shadow;
  const size = nd.kind === "review" ? 82 : 72;
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${nd.kind === "review" ? "Ôn cả bài" : `Phần ${nd.part + 1}`} – bài ${nd.n}${done ? " (đã xong)" : locked ? " (chưa mở)" : ""}`}
      className="node3d relative flex items-center justify-center rounded-full"
      style={{ width: size, height: size * 0.9, background: bg, ["--node-shadow" as string]: shadow }}
    >
      {nd.kind === "review" ? (
        <span className={`text-4xl ${locked ? "opacity-40 grayscale" : ""}`}>🏆</span>
      ) : locked ? (
        <svg width="30" height="30" viewBox="0 0 24 24" fill="#a59d8c" aria-hidden>
          <path d="M7 10V7a5 5 0 0 1 10 0v3h1a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1v-9a1 1 0 0 1 1-1h1zm2 0h6V7a3 3 0 0 0-6 0v3z" />
        </svg>
      ) : done ? (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
          <path d="M5 12.5l4.5 4.5L19 7.5" />
        </svg>
      ) : (
        <svg width="36" height="36" viewBox="0 0 24 24" fill="#fff" aria-hidden>
          <path d="M12 2.8l2.8 5.7 6.3.9-4.55 4.43 1.07 6.27L12 17.1l-5.62 2.96 1.07-6.27L2.9 9.4l6.3-.9z" />
        </svg>
      )}
    </button>
  );
}

function NodePopover({
  nd,
  parts,
  done,
  locked,
  color,
  onClose,
}: {
  nd: PathNode;
  parts: number;
  done: boolean;
  locked: boolean;
  color: { bg: string; shadow: string };
  onClose: () => void;
}) {
  const { settings } = useAppState();
  const href = `/hoc?l=${nd.level}&b=${nd.n}&p=${nd.part}`;
  const title = nd.kind === "review" ? "Ôn tập cả bài 🏆" : `Phần ${nd.part + 1}/${parts}: Từ mới`;
  const sub =
    nd.kind === "review"
      ? "Điền từ, sắp xếp câu, ngữ pháp, nghe, dịch, hỏi – đáp"
      : nd.words.map((w) => convertScript(w.zh, settings.script)).join("、");
  const xp = nodeXp(nd, done, false);
  return (
    <div className="relative mt-5 w-full">
      <span
        className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45"
        style={{ background: locked ? "#f1eadb" : color.bg }}
      />
      <div className="relative rounded-2xl p-4" style={{ background: locked ? "#f1eadb" : color.bg, color: locked ? "#5f6b66" : "#fff" }}>
        <button type="button" onClick={onClose} aria-label="Đóng" className="absolute right-2 top-1 h-9 w-9 text-2xl opacity-70">
          ×
        </button>
        <p className="pr-8 text-lg font-bold">{title}</p>
        <p className={`mt-1 text-base ${nd.kind === "words" ? "han" : ""} opacity-90`}>{sub}</p>
        {locked ? (
          <>
            <p className="mt-3 text-base">🔒 Học xong các phần phía trên để mở khoá.</p>
            <Link href={href} className="mt-2 inline-block text-base font-bold text-brand-700 underline">
              Vẫn học phần này →
            </Link>
          </>
        ) : (
          <Link
            href={href}
            className="btn3d mt-3 flex min-h-[52px] items-center justify-center rounded-2xl border-black/10 bg-white text-lg font-extrabold"
            style={{ color: color.bg }}
          >
            {done ? `ÔN LẠI +${xp} XP` : `BẮT ĐẦU +${xp} XP`}
          </Link>
        )}
      </div>
    </div>
  );
}
