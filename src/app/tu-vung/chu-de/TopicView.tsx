"use client";
import { topicIcon } from "@/lib/icon-map";
import { BrandIcon } from "@/components/Brand";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { VOCAB } from "@/data/vocab";
import { VOCAB_TOPICS } from "@/data/vocab-types";
import { SCENARIOS } from "@/data/scenarios";
import { FlashcardDeck } from "@/components/FlashcardDeck";
import { WordRow } from "@/components/WordRow";
import { Button, LinkButton, Segmented } from "@/components/ui";
import { useAppState, useHydrated } from "@/lib/store";

type Filter = "all" | "notyet" | "forgot" | "known";

export function TopicView() {
  const params = useSearchParams();
  const topic = VOCAB_TOPICS.find((t) => t.id === params.get("id"));
  const state = useAppState();
  const hydrated = useHydrated();
  const [studying, setStudying] = useState<string[] | null>(null);
  const [filter, setFilter] = useState<Filter>("all");

  if (!topic)
    return (
      <div className="py-10 text-center">
        <p className="mb-4">Không tìm thấy chủ đề.</p>
        <LinkButton href="/tu-vung">Về danh sách chủ đề</LinkButton>
      </div>
    );

  const words = VOCAB.filter((w) => w.topic === topic.id);
  const filtered = words.filter((w) => {
    if (!hydrated || filter === "all") return true;
    const p = state.words[w.id];
    if (filter === "notyet") return !p || p.status === "new" || p.status === "learning";
    if (filter === "forgot") return p?.status === "review" || (p?.lapses ?? 0) > 0;
    return p?.status === "known";
  });
  const scenario = SCENARIOS.find((s) => s.vocabTopicId === topic.id);

  if (studying) {
    return (
      <div>
        <button type="button" onClick={() => setStudying(null)} className="mb-2 min-h-[44px] font-medium text-brand-700">
          ← {topic.titleVi}
        </button>
        <FlashcardDeck wordIds={studying} onFinish={() => setStudying(null)} finishLabel="Về danh sách từ" />
      </div>
    );
  }

  const notKnown = words.filter((w) => state.words[w.id]?.status !== "known").map((w) => w.id);

  return (
    <div>
      <Link href="/tu-vung" className="mb-1 inline-block min-h-[44px] py-2 font-medium text-brand-700">
        ← Tất cả chủ đề
      </Link>
      <h1 className="flex items-center gap-2 text-2xl font-bold text-brand-800">
        <BrandIcon name={topicIcon(topic.id)} size={40} /> {topic.titleVi}
      </h1>
      <p className="mb-4 text-base text-muted">{words.length} từ</p>

      <div className="mb-4 flex flex-col gap-2">
        <Button className="min-h-[60px] text-lg" onClick={() => setStudying(notKnown.length ? notKnown : words.map((w) => w.id))}>
          <BrandIcon name="vocab" size={28} /> Học bằng thẻ từ ({notKnown.length || words.length} thẻ)
        </Button>
        <div className="grid grid-cols-2 gap-2">
          <LinkButton href={`/dat-cau?topic=${topic.id}`} variant="secondary">
            <BrandIcon name="write" size={26} /> Luyện đặt câu
          </LinkButton>
          <LinkButton
            href={scenario ? `/luyen-noi/buoi-hoc?mode=scenario&topic=${scenario.id}` : "/luyen-noi/buoi-hoc?mode=guided"}
            variant="secondary"
          >
            <BrandIcon name="speak" size={26} /> Nói với AI
          </LinkButton>
        </div>
      </div>

      <Segmented<Filter>
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "Tất cả" },
          { value: "notyet", label: "Chưa nhớ" },
          { value: "forgot", label: "Hay quên" },
          { value: "known", label: "Đã nhớ" },
        ]}
      />
      <ul className="glass mt-3 divide-y divide-cream-dark rounded-2xl ">
        {filtered.map((w) => (
          <li key={w.id}>
            <WordRow word={w} onClick={() => setStudying([w.id])} />
          </li>
        ))}
        {!filtered.length && <li className="p-5 text-center text-muted">Không có từ nào trong mục này.</li>}
      </ul>
    </div>
  );
}
