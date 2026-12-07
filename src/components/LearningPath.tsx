"use client";
// Bản đồ bài học: đường zig-zag các nút tròn, chia chặng theo từng bài HSK.
// Không khoá bài: học vượt thoải mái. Nút/bài chưa học → không màu (xám); đã học → màu của cấp.
import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { convertScript } from "@/lib/chinese";
import { levelTheme, type LevelTheme } from "@/lib/level-theme";
import { currentIndex, isNodeDone, levelUnits, wordParts, type PathNode } from "@/lib/path";
import { playSfx, unlockSfx } from "@/lib/sfx";
import { setPathLevel, useAppState } from "@/lib/store";
import { BrandIcon, type BrandIconName } from "./Brand";
import { Mascot, type MascotMood } from "./Mascot";

const OFFSETS = [0, 46, 70, 46, 0, -46, -70, -46];
const KIND_ICON: Record<PathNode["kind"], BrandIconName | null> = { words: null, listen: "listen", practice: "write", review: "trophy" };
const KIND_LABEL: Record<PathNode["kind"], string> = { words: "Từ mới", listen: "Luyện nghe", practice: "Luyện tập câu", review: "Ôn cả bài" };
const MOODS: MascotMood[] = ["happy", "study", "confident", "listen", "speak"];

export function LearningPath({ level }: { level: number }) {
  const state = useAppState();
  const units = useMemo(() => levelUnits(level), [level]);
  const cur = currentIndex(state, units);
  const [open, setOpen] = useState<string | null>(null);
  const curRef = useRef<HTMLDivElement>(null);
  const t = levelTheme(level);

  useEffect(() => {
    if (cur > 0) curRef.current?.scrollIntoView({ block: "center" });
  }, [level, cur]);

  return (
    <div className="flex flex-col gap-2 pb-6" onPointerDown={unlockSfx}>
      {units.map((u, ui) => {
        const doneCount = u.nodes.filter((nd) => isNodeDone(state, nd)).length;
        const started = doneCount > 0;
        const parts = wordParts(u.nodes);
        return (
          <section key={u.lesson.n} className="flex flex-col">
            {/* băng tên bài: chưa học → không màu */}
            <div
              className="glass-strong mt-4 flex items-center gap-3 overflow-hidden rounded-2xl py-2.5 pl-2.5 pr-3"
              style={started ? { background: `linear-gradient(120deg, ${t.soft}f2, rgba(255,255,255,0.82))` } : undefined}
            >
              <span
                className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-lg font-extrabold text-white"
                style={{ background: started ? `linear-gradient(160deg, ${t.main}, ${t.dark})` : "linear-gradient(160deg,#c9ced8,#aab1bf)" }}
              >
                {u.lesson.n}
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-[0.7rem] font-extrabold uppercase tracking-wider" style={{ color: started ? t.dark : "#8a90a0" }}>
                  HSK {level} · Bài {u.lesson.n} · {doneCount}/{u.nodes.length}
                </p>
                <p className="truncate text-base font-bold leading-snug text-navy">{u.lesson.titleVi}</p>
                <p className="han truncate text-sm text-muted">{convertScript(u.lesson.titleZh, state.settings.script)}</p>
              </div>
              <Link
                href={`/giao-trinh/bai?l=${level}&b=${u.lesson.n}`}
                className="icon-tile flex shrink-0 flex-col items-center rounded-xl px-2 py-1 text-[0.65rem] font-bold text-navy"
              >
                <BrandIcon name="lesson" size={26} />
                Sách
              </Link>
            </div>

            <div className="relative flex flex-col items-center gap-9 pb-2 pt-12">
              {u.nodes.map((nd, k) => {
                const done = isNodeDone(state, nd);
                const isCur = nd.index === cur;
                const off = OFFSETS[k % OFFSETS.length];
                return (
                  <div key={nd.key} ref={isCur ? curRef : undefined} className="flex w-full flex-col items-center">
                    <div className="relative" style={{ transform: `translateX(${off}px)` }}>
                      {isCur && (
                        <span className="glass-strong animate-bob absolute -top-11 left-1/2 z-10 -translate-x-1/2 whitespace-nowrap rounded-xl px-3 py-1.5 text-sm font-extrabold text-brand-600">
                          {cur === 0 && !started ? "BẮT ĐẦU" : "HỌC TIẾP"}
                          <span className="absolute -bottom-[6px] left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white/90" />
                        </span>
                      )}
                      {isCur && <span className="animate-node-ring absolute -inset-2.5 rounded-full border-[5px]" style={{ borderColor: `${t.main}55` }} />}
                      <NodeButton
                        nd={nd}
                        done={done}
                        t={t}
                        onClick={() => {
                          playSfx("tap");
                          setOpen(open === nd.key ? null : nd.key);
                        }}
                      />
                      {isCur && (
                        <div className={`pointer-events-none absolute -top-3 ${off >= 0 ? "-left-[120px]" : "-right-[120px]"}`}>
                          <Mascot mood={MOODS[ui % MOODS.length]} size={100} className="animate-bob" />
                        </div>
                      )}
                    </div>
                    {open === nd.key && <NodePopover nd={nd} parts={parts} done={done} t={t} onClose={() => setOpen(null)} />}
                  </div>
                );
              })}
            </div>
          </section>
        );
      })}

      {units.length > 0 && (
        <div className="glass-strong mt-6 flex flex-col items-center gap-3 rounded-3xl p-6 text-center">
          <Mascot mood="trophy" size={120} className={cur === -1 ? "" : "opacity-60 grayscale"} />
          <p className="text-xl font-bold text-navy">{cur === -1 ? `Đã hoàn thành HSK ${level}!` : `Đích đến: hoàn thành HSK ${level}`}</p>
          {level < 6 && (
            <button
              type="button"
              onClick={() => {
                setPathLevel(level + 1);
                window.scrollTo({ top: 0 });
              }}
              className="btn3d btn-primary min-h-[52px] rounded-2xl px-6 font-extrabold"
            >
              Sang HSK {level + 1} →
            </button>
          )}
        </div>
      )}
    </div>
  );
}

/** Nút phẳng (flat) kiểu Duolingo: một màu trơn, viền đáy đậm hơn, icon trắng phẳng */
function NodeButton({ nd, done, t, onClick }: { nd: PathNode; done: boolean; t: LevelTheme; onClick: () => void }) {
  const size = nd.kind === "review" ? 80 : 72;
  const glyph = done ? "#ffffff" : "#aeb6c4";
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`${KIND_LABEL[nd.kind]}${nd.kind === "words" ? ` ${nd.part + 1}` : ""} – bài ${nd.n}${done ? " (đã học)" : ""}`}
      className="node3d relative flex items-center justify-center rounded-full"
      style={{ width: size, height: size * 0.88, background: done ? t.main : "#e4e8ef", ["--node-shadow" as string]: done ? t.dark : "#c8ced9" }}
    >
      {/* vệt sáng nhỏ phía trên, giữ cảm giác phẳng */}
      <span className="pointer-events-none absolute left-[22%] top-[14%] h-[14%] w-[22%] rounded-full bg-white/35" />
      <NodeGlyph kind={nd.kind} color={glyph} />
    </button>
  );
}

function NodeGlyph({ kind, color }: { kind: PathNode["kind"]; color: string }) {
  const p = { width: 34, height: 34, viewBox: "0 0 24 24", "aria-hidden": true } as const;
  if (kind === "words")
    return (
      <svg {...p} fill={color}>
        <path d="M3 5.2c0-.6.5-1 1-1 2.8 0 5 .7 7 2.2v13.2c-2-1.4-4.2-2-7-2-.5 0-1-.5-1-1zM21 5.2c0-.6-.5-1-1-1-2.8 0-5 .7-7 2.2v13.2c2-1.4 4.2-2 7-2 .5 0 1-.5 1-1z" />
      </svg>
    );
  if (kind === "listen")
    return (
      <svg {...p} fill={color}>
        <path d="M12 3a8.5 8.5 0 0 0-8.5 8.5V17a3 3 0 0 0 3 3H8a1 1 0 0 0 1-1v-5.5a1 1 0 0 0-1-1H5.6v-1A6.4 6.4 0 0 1 12 5.1a6.4 6.4 0 0 1 6.4 6.4v1H16a1 1 0 0 0-1 1V19a1 1 0 0 0 1 1h1.5a3 3 0 0 0 3-3v-5.5A8.5 8.5 0 0 0 12 3z" />
      </svg>
    );
  if (kind === "practice")
    return (
      <svg {...p} fill={color}>
        <path d="M15.8 3.6a2 2 0 0 1 2.8 0l1.8 1.8a2 2 0 0 1 0 2.8L9.6 19 4 20.4a.5.5 0 0 1-.6-.6L4.9 14.3z" />
      </svg>
    );
  return (
    <svg {...p} fill={color}>
      <path d="M7 3h10v2h3a1 1 0 0 1 1 1v1.5a4.5 4.5 0 0 1-4.3 4.5A5 5 0 0 1 13 14.9V17h3a1 1 0 0 1 1 1v2H7v-2a1 1 0 0 1 1-1h3v-2.1A5 5 0 0 1 7.3 12 4.5 4.5 0 0 1 3 7.5V6a1 1 0 0 1 1-1h3zm0 4H5v.5A2.5 2.5 0 0 0 7 10zm10 0v3a2.5 2.5 0 0 0 2-2.5V7z" />
    </svg>
  );
}

function NodePopover({ nd, parts, done, t, onClose }: { nd: PathNode; parts: number; done: boolean; t: LevelTheme; onClose: () => void }) {
  const { settings } = useAppState();
  const href = `/hoc?l=${nd.level}&b=${nd.n}&p=${nd.part}`;
  const title = nd.kind === "words" ? `Phần ${nd.part + 1}/${parts}: Từ mới` : KIND_LABEL[nd.kind];
  const sub =
    nd.kind === "words"
      ? nd.words.map((w) => convertScript(w.zh, settings.script)).join("、")
      : nd.kind === "listen"
        ? "Nghe từ, nghe câu, nghe hỏi – đáp, nghe hội thoại"
        : nd.kind === "practice"
          ? "Điền từ, sắp xếp câu, ngữ pháp, dịch, hỏi – đáp"
          : "Trộn tất cả các dạng: nghe, từ, câu, ngữ pháp";
  return (
    <div className="relative mt-5 w-full">
      <span className="absolute -top-2 left-1/2 h-4 w-4 -translate-x-1/2 rotate-45 bg-white/90" />
      <div className="glass-strong relative rounded-2xl p-4" style={{ borderTop: `4px solid ${done ? t.main : "#c9ced8"}` }}>
        <button type="button" onClick={onClose} aria-label="Đóng" className="absolute right-2 top-1 h-9 w-9 text-2xl text-muted">
          ×
        </button>
        <p className="flex items-center gap-2 pr-8 text-lg font-bold text-navy">
          {KIND_ICON[nd.kind] && <BrandIcon name={KIND_ICON[nd.kind]!} size={28} />}
          {title}
        </p>
        <p className={`mt-1 text-base text-muted ${nd.kind === "words" ? "han" : ""}`}>{sub}</p>
        <Link href={href} className="btn3d btn-primary mt-3 flex min-h-[52px] items-center justify-center rounded-2xl text-lg font-extrabold">
          {done ? "HỌC LẠI" : "BẮT ĐẦU"}
        </Link>
      </div>
    </div>
  );
}
