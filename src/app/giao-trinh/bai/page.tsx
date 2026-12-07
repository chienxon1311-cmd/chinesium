"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import { getLesson, getLevel, lessonKey, lessonWords } from "@/lib/hsk";
import { BookAudio } from "@/components/BookAudio";
import { FlashcardDeck } from "@/components/FlashcardDeck";
import { BrandIcon, type BrandIconName } from "@/components/Brand";
import { Mascot } from "@/components/Mascot";
import { QuizPractice } from "@/components/QuizPractice";
import { lessonNodes, isNodeDone, wordParts } from "@/lib/path";
import { levelTheme } from "@/lib/level-theme";
import { WordRow } from "@/components/WordRow";
import { Button, LinkButton } from "@/components/ui";
import { ZhBlock } from "@/components/Zh";
import { markLessonDone, useAppState, useHydrated } from "@/lib/store";

type Tab = "context" | "words" | "grammar" | "quiz" | "listen" | "book" | "speak";
const TABS: { id: Tab; label: string; icon: BrandIconName }[] = [
  { id: "context", label: "Học", icon: "lesson" },
  { id: "quiz", label: "Luyện tập", icon: "u-star" },
  { id: "words", label: "Từ vựng", icon: "vocab" },
  { id: "grammar", label: "Ngữ pháp", icon: "grammar" },
  { id: "listen", label: "Nghe", icon: "listen" },
  { id: "speak", label: "Nói", icon: "speak" },
  { id: "book", label: "MP3 sách", icon: "u-play" },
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
      <div className="glass-strong mb-3 mt-1 flex items-center gap-3 rounded-3xl p-3">
        <Link href={`/giao-trinh/cap?l=${level}`} aria-label={`Về HSK ${level}`} className="shrink-0">
          <BrandIcon name={`hsk${level}` as BrandIconName} size={48} />
        </Link>
        <div className="min-w-0 flex-1">
          <p className="text-xs font-bold uppercase tracking-wide" style={{ color: levelTheme(level).dark }}>
            Bài {n} · {lesson.topicVi}
          </p>
          <ZhBlock zh={lesson.titleZh} zhTrad={lesson.titleTrad} vi={lesson.titleVi} size="md" showPinyin showVi />
        </div>
      </div>

      <div className="sticky top-[60px] z-10 -mx-4 mb-3 overflow-x-auto px-4 py-1.5">
        <div className="glass-strong flex w-max gap-1 rounded-2xl p-1">
          {TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex min-h-[42px] shrink-0 items-center gap-1 rounded-xl px-2.5 text-sm font-bold ${
                tab === t.id ? "bg-white text-navy shadow-[0_4px_12px_rgba(15,23,42,0.14)]" : "text-muted"
              }`}
            >
              <BrandIcon name={t.icon} size={22} className={tab === t.id ? "" : "opacity-60 grayscale-[0.5]"} />
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {tab === "words" && (
        <div className="flex flex-col gap-3">
          <Button className="min-h-[60px] text-lg" onClick={() => setCards(words.map((w) => w.id))}>
            <BrandIcon name="vocab" size={28} /> Học {words.length} từ bằng thẻ
          </Button>
          <ul className="glass divide-y divide-cream-dark rounded-2xl ">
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
            <div key={i} className="glass rounded-3xl p-5 ">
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
          <div className="glass rounded-3xl p-5 ">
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
            <BrandIcon name="write" size={26} /> Luyện đặt câu
          </LinkButton>
        </div>
      )}

      {tab === "context" && <LessonParts level={level} n={n} />}

      {tab === "quiz" && <QuizPractice key={`${level}-${n}`} level={level} n={n} />}

      {tab === "listen" && <LessonParts level={level} n={n} only="listen" />}

      {tab === "book" && <BookAudio level={level} lesson={n} />}

      {tab === "speak" && (
        <div className="flex flex-col gap-3">
          <div className="glass rounded-3xl p-5 ">
            <p className="text-base">
              Cô giáo AI sẽ trò chuyện với bạn bằng <b>từ vựng và mẫu câu của bài {n}</b>, hỏi từng câu ngắn để bạn tự trả lời.
            </p>
          </div>
          <LinkButton href={`/luyen-noi/buoi-hoc?mode=guided&hsk=${level}-${n}`} className="min-h-[60px] text-lg">
            <BrandIcon name="speak" size={28} /> Luyện nói có hướng dẫn
          </LinkButton>
          <LinkButton href={`/luyen-noi/goi-dien?hsk=${level}-${n}`} variant="secondary" className="min-h-[60px] text-lg">
            <BrandIcon name="listen" size={28} /> Gọi điện với cô giáo theo bài này
          </LinkButton>
          <LinkButton href={`/luyen-noi/buoi-hoc?mode=free&hsk=${level}-${n}`} variant="secondary">
            <BrandIcon name="t-family" size={26} /> Trò chuyện tự do theo bài
          </LinkButton>
          <LinkButton href={`/luyen-noi/buoi-hoc?mode=reflex&hsk=${level}-${n}`} variant="secondary">
            <BrandIcon name="u-bolt" size={26} /> Phản xạ nhanh theo bài
          </LinkButton>
        </div>
      )}

      <div className="mt-6 flex flex-col gap-2">
        {!done && hydrated && (
          <Button variant="secondary" onClick={() => markLessonDone(lessonKey(level, n))}>
            Đánh dấu đã học xong bài này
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

/** Các phần học của bài (giống trên bản đồ): bấm là vào màn học toàn màn hình */
function LessonParts({ level, n, only }: { level: number; n: number; only?: "listen" }) {
  const state = useAppState();
  const lesson = getLesson(level, n)!;
  const nodes = lessonNodes(level, lesson).filter((x) => !only || x.kind === only);
  const parts = wordParts(lessonNodes(level, lesson));
  const t = levelTheme(level);
  const ICON: Record<string, BrandIconName> = { words: "vocab", listen: "listen", practice: "write", review: "trophy" };
  const TITLE: Record<string, string> = { listen: "Luyện nghe", practice: "Luyện tập câu", review: "Ôn cả bài" };
  const DESC: Record<string, string> = {
    listen: "Nghe từ · nghe câu · nghe hỏi–đáp · nghe hội thoại",
    practice: "Điền từ · sắp xếp câu · ngữ pháp · dịch",
    review: "Trộn tất cả các dạng",
  };
  return (
    <div className="flex flex-col gap-2">
      {!only && (
        <div className="mb-1 flex items-center gap-2">
          <Mascot mood="study" size={58} />
          <p className="text-sm text-muted">Học từ mới qua câu mẫu + ngữ pháp, rồi luyện nghe, luyện câu và ôn cả bài. Không cần học theo thứ tự.</p>
        </div>
      )}
      {nodes.map((nd) => {
        const done = isNodeDone(state, nd);
        return (
          <Link
            key={nd.key}
            href={`/hoc?l=${level}&b=${n}&p=${nd.part}`}
            className="glass flex min-h-[68px] items-center gap-3 rounded-2xl px-3 py-2 active:scale-[0.99]"
            style={done ? { background: `linear-gradient(120deg, ${t.soft}, rgba(255,255,255,0.7))` } : undefined}
          >
            <BrandIcon name={ICON[nd.kind]} size={40} className={done ? "" : "opacity-60 grayscale"} />
            <span className="min-w-0 flex-1">
              <span className="block font-bold text-navy">{nd.kind === "words" ? `Phần ${nd.part + 1}/${parts}: Từ mới` : TITLE[nd.kind]}</span>
              <span className={`block truncate text-sm text-muted ${nd.kind === "words" ? "han" : ""}`}>
                {nd.kind === "words" ? nd.words.map((w) => w.zh).join("、") : DESC[nd.kind]}
              </span>
            </span>
            <span className="text-sm font-bold" style={{ color: done ? t.dark : "#8a90a0" }}>
              {done ? "Đã học" : "Học →"}
            </span>
          </Link>
        );
      })}
    </div>
  );
}
