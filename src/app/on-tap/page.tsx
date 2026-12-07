"use client";
import { topicIcon } from "@/lib/icon-map";
import { BrandIcon } from "@/components/Brand";
import { useState } from "react";
import { VOCAB } from "@/data/vocab";
import { VOCAB_TOPICS } from "@/data/vocab-types";
import { FlashcardDeck } from "@/components/FlashcardDeck";
import { Button, Card, LinkButton, PageTitle } from "@/components/ui";
import { ZhBlock } from "@/components/Zh";
import { dueWordIds, getWeakWords } from "@/lib/learner";
import { resolveMistake, useAppState, useHydrated } from "@/lib/store";

export default function ReviewPage() {
  const state = useAppState();
  const hydrated = useHydrated();
  const [deck, setDeck] = useState<string[] | null>(null);

  if (deck) {
    return (
      <div>
        <button type="button" onClick={() => setDeck(null)} className="mb-2 min-h-[44px] font-medium text-brand-700">
          ← Ôn tập
        </button>
        <FlashcardDeck wordIds={deck} onFinish={() => setDeck(null)} finishLabel="Về trang Ôn tập" />
      </div>
    );
  }

  if (!hydrated) return <PageTitle title="Ôn tập" />;

  const due = dueWordIds(state);
  const weak = getWeakWords(state, 20);
  const learned = Object.keys(state.words);
  const mistakes = state.mistakes
    .filter((m) => !m.resolved && m.category !== "E")
    .slice(-10)
    .reverse();

  // chủ đề còn yếu: nhiều từ "Cần ôn tập"
  const weakTopics = VOCAB_TOPICS.map((t) => ({
    t,
    n: VOCAB.filter((w) => w.topic === t.id && state.words[w.id]?.status === "review").length,
  }))
    .filter((x) => x.n > 0)
    .sort((a, b) => b.n - a.n)
    .slice(0, 3);

  return (
    <div className="flex flex-col gap-4">
      <PageTitle title="Ôn tập" subtitle="Hệ thống tự nhắc bạn ôn đúng lúc sắp quên." />

      <Card className="bg-gold-100">
        <p className="text-lg font-semibold text-brand-800">Bài ôn tập hôm nay</p>
        {due.length > 0 ? (
          <>
            <p className="mb-3 text-base">
              Có <b>{due.length}</b> từ đến lúc cần ôn.
            </p>
            <Button className="min-h-[60px] w-full text-lg" onClick={() => setDeck(due.slice(0, 30))}>
              Bắt đầu ôn ({Math.min(due.length, 30)} thẻ)
            </Button>
          </>
        ) : learned.length ? (
          <>
            <p className="mb-3 text-base">Hôm nay chưa có từ nào đến hạn ôn. Giỏi lắm!</p>
            {weak.length > 0 && (
              <Button variant="secondary" className="w-full" onClick={() => setDeck(weak.map((w) => w.id))}>
                Ôn thêm các từ hay quên ({weak.length})
              </Button>
            )}
          </>
        ) : (
          <>
            <p className="mb-3 text-base">Bạn chưa học từ nào. Hãy bắt đầu với một chủ đề nhé.</p>
            <LinkButton href="/tu-vung" className="w-full">
              Đi học từ vựng
            </LinkButton>
          </>
        )}
      </Card>

      {weak.length > 0 && (
        <Card>
          <p className="mb-2 text-lg font-semibold text-brand-800">Từ hay quên</p>
          <div className="flex flex-wrap gap-2">
            {weak.slice(0, 12).map((w) => (
              <span key={w.id} className="rounded-xl bg-cream px-3 py-1">
                <span className="han text-lg">{state.settings.script === "traditional" ? w.zhTrad : w.zh}</span>{" "}
                <span className="text-sm text-muted">{w.vi}</span>
              </span>
            ))}
          </div>
          <p className="mt-3 text-sm text-muted">Khi luyện nói, AI sẽ chủ động hỏi những câu có các từ này để bạn dùng lại.</p>
          <LinkButton href="/luyen-noi/buoi-hoc?mode=free" variant="secondary" className="mt-3 w-full">
            <BrandIcon name="speak" size={26} /> Luyện nói với các từ này
          </LinkButton>
        </Card>
      )}

      {mistakes.length > 0 && (
        <Card>
          <p className="mb-3 text-lg font-semibold text-brand-800">Lỗi cần ôn lại</p>
          <ul className="flex flex-col gap-4">
            {mistakes.map((m) => (
              <li key={m.id} className="border-b border-cream-dark pb-4 last:border-0 last:pb-0">
                <p className="text-sm text-muted">
                  {m.source === "speaking" ? "Khi luyện nói" : "Khi đặt câu"} · {new Date(m.at).toLocaleDateString("vi-VN")}
                </p>
                <p className="han text-lg text-muted line-through decoration-danger-600/50">{m.original}</p>
                <ZhBlock zh={m.correctedZh} size="md" showPinyin showVi={false} />
                <p className="mt-1 text-base">{m.explanationVi}</p>
                <Button variant="ghost" className="mt-1 min-h-[44px] px-2" onClick={() => resolveMistake(m.id)}>
                  Đã hiểu, ẩn lỗi này
                </Button>
              </li>
            ))}
          </ul>
        </Card>
      )}

      {weakTopics.length > 0 && (
        <Card>
          <p className="mb-2 text-lg font-semibold text-brand-800">Chủ đề còn yếu</p>
          <ul className="flex flex-col gap-2">
            {weakTopics.map(({ t, n }) => (
              <li key={t.id}>
                <LinkButton href={`/tu-vung/chu-de?id=${t.id}`} variant="secondary" className="w-full justify-between">
                  <span className="flex items-center gap-2">
                    <BrandIcon name={topicIcon(t.id)} size={28} /> {t.titleVi}
                  </span>
                  <span className="text-sm text-danger-600">{n} từ cần ôn</span>
                </LinkButton>
              </li>
            ))}
          </ul>
        </Card>
      )}
    </div>
  );
}
