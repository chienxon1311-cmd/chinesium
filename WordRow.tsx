"use client";
import type { VocabWord } from "@/data/vocab-types";
import { STATUS_LABEL } from "@/lib/srs";
import { useAppState } from "@/lib/store";
import { SpeakerButton } from "./Zh";

export function StatusBadge({ wordId }: { wordId: string }) {
  const { words } = useAppState();
  const p = words[wordId];
  if (!p) return <span className="rounded-full bg-cream-dark px-2 py-0.5 text-xs text-muted">Chưa học</span>;
  const cls = {
    new: "bg-brand-50 text-brand-700",
    learning: "bg-gold-100 text-gold-600",
    known: "bg-brand-100 text-brand-700",
    review: "bg-danger-50 text-danger-600",
  }[p.status];
  return <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${cls}`}>{STATUS_LABEL[p.status]}</span>;
}

export function WordRow({ word, onClick }: { word: VocabWord; onClick?: () => void }) {
  const { settings } = useAppState();
  const zh = settings.script === "traditional" ? word.zhTrad : word.zh;
  return (
    <div className="flex items-center gap-3 px-4 py-3">
      <button type="button" onClick={onClick} className="min-w-0 flex-1 text-left" disabled={!onClick}>
        <span className="flex items-baseline gap-2">
          <span className="han text-2xl">{zh}</span>
          <span className="pinyin text-base">{word.py}</span>
        </span>
        <span className="block text-base text-muted">{word.vi}</span>
        <span className="mt-0.5 flex items-center gap-2">
          <span className="text-xs text-muted">{word.pos}</span>
          <StatusBadge wordId={word.id} />
        </span>
      </button>
      <SpeakerButton text={word.zh} />
    </div>
  );
}
