"use client";
// Thẻ từ vựng: chạm để lật, chọn "Đã nhớ" / "Chưa nhớ" (lưu tiến độ ôn tập ngắt quãng)
import { Mascot } from "@/components/Mascot";
import { useEffect, useState } from "react";
import { getWord } from "@/lib/learner";
import { rateWord, seeWord, useAppState } from "@/lib/store";
import { sayZh, RATE_VALUE } from "@/lib/speech";
import { Button } from "./ui";
import { SpeakerButton, ZhBlock } from "./Zh";
import { StatusBadge } from "./WordRow";

export function FlashcardDeck({
  wordIds,
  onFinish,
  finishLabel = "Xong",
}: {
  wordIds: string[];
  onFinish: (result: { remembered: number; forgot: number }) => void;
  finishLabel?: string;
}) {
  const { settings } = useAppState();
  const [queue, setQueue] = useState(wordIds);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [stats, setStats] = useState({ remembered: 0, forgot: 0 });
  const [requeued, setRequeued] = useState<Set<string>>(new Set());

  const id = queue[idx];
  const word = id ? getWord(id) : undefined;

  useEffect(() => {
    if (id) seeWord(id);
  }, [id]);

  if (!word) {
    return (
      <div className="glass flex flex-col items-center gap-4 rounded-3xl p-8 text-center ">
        <Mascot mood="cheer" size={130} className="mx-auto" />
        <p className="text-xl font-semibold text-brand-800">Hoàn thành!</p>
        <p className="text-base text-muted">
          Đã nhớ: <b>{stats.remembered}</b> · Chưa nhớ: <b>{stats.forgot}</b>
        </p>
        <Button className="w-full" onClick={() => onFinish(stats)}>
          {finishLabel}
        </Button>
      </div>
    );
  }

  const zh = settings.script === "traditional" ? word.zhTrad : word.zh;
  const other = settings.script === "traditional" ? word.zh : word.zhTrad;

  function answer(result: "remembered" | "forgot") {
    rateWord(word!.id, result);
    setStats((s) => ({ ...s, [result]: s[result] + 1 }));
    if (result === "forgot" && !requeued.has(word!.id)) {
      // cho xuất hiện lại cuối lượt để nhớ ngay trong buổi
      setQueue((q) => [...q, word!.id]);
      setRequeued((r) => new Set(r).add(word!.id));
    }
    setFlipped(false);
    setIdx((i) => i + 1);
  }

  return (
    <div>
      <div className="mb-3 flex items-center justify-between text-sm text-muted">
        <span>
          Thẻ {Math.min(idx + 1, queue.length)}/{queue.length}
        </span>
        <StatusBadge wordId={word.id} />
      </div>
      <div className="mb-2 h-2 overflow-hidden rounded-full bg-cream-dark">
        <div className="h-full bg-brand-500 transition-all" style={{ width: `${(idx / queue.length) * 100}%` }} />
      </div>

      <div
        className="flip-card relative h-[470px] w-full cursor-pointer select-none text-left"
        onClick={() => {
          if (!flipped) void sayZh(word.zh, RATE_VALUE[settings.rate]);
          setFlipped(!flipped);
        }}
        role="button"
        tabIndex={0}
        aria-label={flipped ? "Lật lại mặt trước" : "Lật thẻ để xem nghĩa"}
      >
        <div className={`flip-inner relative h-full w-full ${flipped ? "flipped" : ""}`}>
          {/* Mặt trước */}
          <div className="flip-face absolute inset-0 flex flex-col items-center justify-center rounded-3xl bg-white p-6 shadow-md">
            <p className="han text-7xl font-medium text-ink">{zh}</p>
            {other !== zh && (
              <p className="han mt-2 text-xl text-muted">
                ({settings.script === "traditional" ? "Giản thể" : "Phồn thể"}: {other})
              </p>
            )}
            <p className="mt-8 text-base text-muted">Chạm vào thẻ để xem nghĩa</p>
          </div>
          {/* Mặt sau */}
          <div className="flip-face flip-back absolute inset-0 flex flex-col overflow-y-auto rounded-3xl bg-white p-5 shadow-md">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="han text-5xl">{zh}</p>
                <p className="pinyin mt-1 text-2xl">{word.py}</p>
              </div>
              <div onClick={(e) => e.stopPropagation()}>
                <SpeakerButton text={word.zh} big />
              </div>
            </div>
            <p className="mt-3 text-2xl font-semibold text-brand-800">{word.vi}</p>
            <p className="text-sm text-muted">
              {word.pos}
              {other !== zh ? ` · ${settings.script === "traditional" ? "Giản thể" : "Phồn thể"}: ${other}` : ""}
            </p>
            <div className="mt-auto pt-3">
              <div className="rounded-2xl bg-cream p-3" onClick={(e) => e.stopPropagation()}>
                <p className="mb-1 text-sm text-muted">Ví dụ:</p>
                <ZhBlock zh={word.ex.zh} zhTrad={word.ex.zhTrad} py={word.ex.py} vi={word.ex.vi} size="sm" showPinyin showVi />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-3">
        <Button variant="danger" className="min-h-[60px] text-lg" onClick={() => answer("forgot")}>
          Chưa nhớ
        </Button>
        <Button className="min-h-[60px] text-lg" onClick={() => answer("remembered")}>
          Đã nhớ
        </Button>
      </div>
    </div>
  );
}
