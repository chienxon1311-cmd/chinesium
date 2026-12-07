"use client";
import { Mascot } from "@/components/Mascot";
import { BrandIcon } from "@/components/Brand";
import { exerciseIcon } from "@/lib/icon-map";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { EXERCISES, EXERCISE_TYPES, makeExerciseFor, type Exercise, type ExerciseType } from "@/data/exercises";
import { VOCAB } from "@/data/vocab";
import { VOCAB_TOPICS } from "@/data/vocab-types";
import { ExerciseRunner } from "@/components/ExerciseRunner";
import { Button, PageTitle } from "@/components/ui";
import { useAppState } from "@/lib/store";

export function SentencePractice() {
  const params = useSearchParams();
  const topicParam = params.get("topic");
  const topic = VOCAB_TOPICS.find((t) => t.id === topicParam);
  const state = useAppState();
  const [type, setType] = useState<ExerciseType | null>(null);
  const [idx, setIdx] = useState(0);

  const list: Exercise[] = useMemo(() => {
    if (!type) return [];
    if (type === "make") {
      // ưu tiên từ đang học / hay quên, sau đó tới từ của chủ đề
      const learning = Object.values(state.words)
        .filter((p) => p.status !== "known")
        .map((p) => VOCAB.find((w) => w.id === p.wordId))
        .filter((w): w is (typeof VOCAB)[number] => !!w && w.zh.length >= 1);
      const pool = (topic ? VOCAB.filter((w) => w.topic === topic.id) : learning.length >= 5 ? learning : VOCAB).filter(
        (w) => w.pos !== "Cụm từ",
      );
      return pool.slice(0, 10).map(makeExerciseFor);
    }
    const all = EXERCISES.filter((e) => e.type === type);
    const byTopic = topic ? all.filter((e) => e.topic === topic.id) : [];
    return byTopic.length ? [...byTopic, ...all.filter((e) => !byTopic.includes(e))] : all;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [type, topic?.id]);

  if (type) {
    const info = EXERCISE_TYPES.find((t) => t.type === type)!;
    const ex = list[idx];
    return (
      <div>
        <button
          type="button"
          onClick={() => {
            setType(null);
            setIdx(0);
          }}
          className="mb-2 min-h-[44px] font-medium text-brand-700"
        >
          ← Chọn dạng bài khác
        </button>
        <div className="mb-3 flex items-center justify-between">
          <h1 className="flex items-center gap-2 text-xl font-bold text-brand-800">
            <BrandIcon name={exerciseIcon(info.type)} size={34} /> {info.titleVi}
          </h1>
          <span className="text-base text-muted">
            {Math.min(idx + 1, list.length)}/{list.length}
          </span>
        </div>
        {ex ? (
          <ExerciseRunner key={ex.id} ex={ex} onNext={() => setIdx((i) => i + 1)} />
        ) : (
          <div className="glass rounded-3xl p-8 text-center ">
            <Mascot mood="cheer" size={130} className="mx-auto" />
            <p className="mt-2 text-xl font-semibold text-brand-800">Bạn đã làm hết các bài!</p>
            <Button className="mt-4 w-full" onClick={() => setIdx(0)}>
              Làm lại từ đầu
            </Button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div>
      <PageTitle
        title="Luyện đặt câu"
        subtitle={topic ? `Ưu tiên chủ đề: ${topic.titleVi}` : "Từ nhớ từng từ → biết dùng từ để nói thành câu."}
      />
      <ul className="grid grid-cols-1 gap-3">
        {EXERCISE_TYPES.map((t) => (
          <li key={t.type}>
            <button
              type="button"
              onClick={() => setType(t.type)}
              className="glass flex min-h-[80px] w-full items-center gap-4 rounded-3xl p-4 text-left active:scale-[0.99]"
            >
              <BrandIcon name={exerciseIcon(t.type)} size={46} />
              <span>
                <span className="block text-lg font-semibold text-brand-800">{t.titleVi}</span>
                <span className="block text-base text-muted">
                  {t.descVi}
                  {t.ai ? " (AI chấm)" : ""}
                </span>
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
