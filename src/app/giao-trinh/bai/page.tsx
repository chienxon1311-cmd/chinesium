"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { getLesson, getLevel, lessonKey, lessonWords } from "@/lib/hsk";
import { BookAudio } from "@/components/BookAudio";
import { FlashcardDeck } from "@/components/FlashcardDeck";
import { ContextLearning } from "@/components/ContextLearning";
import { ListeningPractice } from "@/components/ListeningPractice";
import { QuizPractice } from "@/components/QuizPractice";
import { WordRow } from "@/components/WordRow";
import { Button, LinkButton } from "@/components/ui";
import { ZhBlock } from "@/components/Zh";
import { markLessonDone, useAppState, useHydrated } from "@/lib/store";

type Tab = "context" | "words" | "grammar" | "quiz" | "listen" | "book" | "speak";
const TABS: { id: Tab; label: string }[] = [
  { id: "context", label: "📚 Học qua câu" },
  { id: "words", label: "Từ vựng" },
  { id: "grammar", label: "Ngữ pháp" },
  { id: "quiz", label: "🎯 Luyện tập" },
  { id: "listen", label: "Nghe" },
  { id: "book", label: "MP3 sách" },
  { id: "speak", label: "Nói" },
];

function LessonView() {
  const params = useSearchParams();
  const level = Number(params.get("l"));
  const n = Number(params.get("b"));
  const lesson = getLesson(level, n);
  const lv = getLevel(level);
  const state = useAppState();
  const hydrated = useHydrated();
  const [tab, setTab] = useState<Tab>((params.get("tab") as Tab) || "context");
  const [cards, setCards] = useState<string[] | null>(null);

  if (!lesson || !lv)
    return (
      <div className="py-10 text-center">
        <p className="mb-4">Không tìm thấy bài học.</p>
        <LinkButton href="/giao-trinh">Về Giáo trình</LinkButton>
      </div>
    );

  const words = lessonWords(lesson);
  const done = hydrated && state.lessonsDone.includes(lessonKey(level, n));
  const next = lv.lessons.find((l) => l.n === n + 1);

  if (cards)
    return (
      <div>
        <button type="button" onClick={() => setCards(null)} className="mb-2 min-h-[44px] font-medium text-brand-700">
          ← Bài {n}
        </button>
        <FlashcardDeck wordIds={cards} onFinish={() => setCards(null)} finishLabel="Về bài học" />
      </div>
    );

  return (
    <div>
      <Link href={`/giao-trinh/cap?l=${level}`} className="mb-1 inline-block min-h-[44px] py-2 font-medium text-brand-700">
        ← HSK {level}
      </Link>
      <p className="text-sm text-muted">
        HSK {level} · Bài {n} · {lesson.topicVi}
      </p>
      <ZhBlock zh={lesson.titleZh} zhTrad={lesson.titleTrad} vi={lesson.titleVi} size="lg" showPinyin showVi className="mb-3" />

      <div className="sticky top-[57px] z-10 -mx-4 mb-4 overflow-x-auto bg-cream/95 px-4 py-2 backdrop-blur">
        <div className="flex gap-1.5">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`min-h-[44px] shrink-0 rounded-full px-3 text-base font-medium ${tab === t.id ? "bg-brand-600 text-white" : "bg-white text-brand-700"}`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "words" && (
        <div className="flex flex-col gap-3">
          <Button className="min-h-[60px] text-lg" onClick={() => setCards(words.map((w) => w.id))}>
            📇 Học {words.length} từ bằng thẻ
          </Button>
          <ul className="divide-y divide-cream-dark rounded-2xl bg-white shadow-sm">
            {words.map((w) => (
              <li key={w.id}>
                <WordRow word={w} onClick={() => setCards([w.id])} />
              </li>
            ))}
          </ul>
        </div>
      )}

      {tab === "grammar" && (
        <div className="flex flex-col gap-3">
          {lesson.grammar.map((g, i) => (
            <div key={i} className="rounded-3xl bg-white p-5 shadow-sm">
              <p className="text-lg font-semibold text-brand-800">
                {i + 1}. {g.titleVi}
              </p>
              <p className="mt-1 text-base">{g.explainVi}</p>
              <div className="mt-3 flex flex-col gap-3">
                {g.examples.map((e, k) => (
                  <ZhBlock key={k} zh={e.zh} vi={e.vi} size="sm" showPinyin showVi />
                ))}
              </div>
            </div>
          ))}
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="mb-2 text-lg font-semibold text-brand-800">Mẫu hỏi – đáp của bài</p>
            <div className="flex flex-col gap-4">
              {lesson.qa.map((q, i) => (
                <div key={i} className="border-l-4 border-brand-200 pl-3">
                  <ZhBlock zh={q.q} vi={q.qVi} size="sm" showPinyin showVi />
                  <ZhBlock zh={q.a} vi={q.aVi} size="sm" showPinyin showVi className="mt-2" />
                </div>
              ))}
            </div>
          </div>
          <LinkButton href={`/dat-cau`} variant="secondary">
            ✏️ Luyện đặt câu
          </LinkButton>
        </div>
      )}

      {tab === "context" && <ContextLearning key={`${level}-${n}`} level={level} lesson={lesson} onDone={() => setTab("quiz")} />}

      {tab === "quiz" && <QuizPractice key={`${level}-${n}`} level={level} lesson={lesson} />}

      {tab === "listen" && <ListeningPractice level={level} lesson={n} />}

      {tab === "book" && <BookAudio level={level} lesson={n} />}

      {tab === "speak" && (
        <div className="flex flex-col gap-3">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-base">
              Cô giáo AI sẽ trò chuyện với bạn bằng <b>từ vựng và mẫu câu của bài {n}</b>, hỏi từng câu ngắn để bạn tự trả lời.
            </p>
          </div>
          <LinkButton href={`/luyen-noi/buoi-hoc?mode=guided&hsk=${level}-${n}`} className="min-h-[60px] text-lg">
            🎙️ Luyện nói có hướng dẫn
          </LinkButton>
          <LinkButton href={`/luyen-noi/goi-dien?hsk=${level}-${n}`} variant="secondary" className="min-h-[60px] text-lg">
            📞 Gọi điện với cô giáo theo bài này
          </LinkButton>
          <LinkButton href={`/luyen-noi/buoi-hoc?mode=free&hsk=${level}-${n}`} variant="secondary">
            💬 Trò chuyện tự do theo bài
          </LinkButton>
          <LinkButton href={`/luyen-noi/buoi-hoc?mode=reflex&hsk=${level}-${n}`} variant="secondary">
            ⚡ Phản xạ nhanh theo bài
          </LinkButton>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-2">
        {!done && hydrated && (
          <Button variant="secondary" onClick={() => markLessonDone(lessonKey(level, n))}>
            ✓ Đánh dấu đã học xong bài này
          </Button>
        )}
        {next && (
          <LinkButton href={`/giao-trinh/bai?l=${level}&b=${next.n}`} variant="ghost">
            Bài {next.n}: {next.titleVi} →
          </LinkButton>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang tải…</p>}>
      <LessonView />
    </Suspense>
  );
}
