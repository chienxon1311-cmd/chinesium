"use client";
import Link from "next/link";
import { PATH } from "@/data/path";
import { Button, PageTitle } from "@/components/ui";
import { markLessonDone, useAppState, useHydrated } from "@/lib/store";

export default function PathPage() {
  const state = useAppState();
  const hydrated = useHydrated();
  return (
    <div className="flex flex-col gap-5">
      <PageTitle
        title="Lộ trình học"
        subtitle="Đi từng bước từ đầu. Bạn có thể luyện nói với AI bất cứ lúc nào, không cần học hết bài."
      />
      <Link href="/giao-trinh" className="block rounded-3xl border border-gold-300 bg-gold-100 p-4">
        <span className="block text-lg font-semibold text-brand-800">📚 Đang học Giáo trình chuẩn HSK?</span>
        <span className="block text-base">Mở phần Giáo trình HSK để học đúng theo từng bài của sách.</span>
      </Link>
      {PATH.map((stage) => (
        <section key={stage.id}>
          <h2 className="text-lg font-bold text-brand-800">{stage.titleVi}</h2>
          <p className="mb-2 text-base text-muted">{stage.descVi}</p>
          <ol className="flex flex-col gap-3">
            {stage.lessons.map((l) => {
              const done = hydrated && state.lessonsDone.includes(l.id);
              return (
                <li key={l.id} className={`rounded-3xl bg-white p-4 shadow-sm ${done ? "ring-2 ring-gold-300" : ""}`}>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-lg font-semibold">{l.titleVi}</p>
                      <p className="text-base text-muted">🎯 {l.goalVi}</p>
                    </div>
                    {done && <span className="rounded-full bg-gold-100 px-2 py-1 text-sm text-gold-600">✓ Xong</span>}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {l.special === "pinyin" && <Chip href="/lo-trinh/pinyin">📘 Học Pinyin</Chip>}
                    {l.vocabTopic && <Chip href={`/tu-vung/chu-de?id=${l.vocabTopic}`}>📖 Từ vựng</Chip>}
                    {l.vocabTopic && <Chip href={`/dat-cau?topic=${l.vocabTopic}`}>✏️ Đặt câu</Chip>}
                    {l.speakMode && (
                      <Chip href={`/luyen-noi/buoi-hoc?mode=${l.speakMode}${l.scenario ? `&topic=${l.scenario}` : ""}`}>
                        🎙️ Nói với AI
                      </Chip>
                    )}
                  </div>
                  {!done && hydrated && (
                    <Button variant="ghost" className="mt-2 min-h-[44px] px-2" onClick={() => markLessonDone(l.id)}>
                      Đánh dấu đã học xong
                    </Button>
                  )}
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </div>
  );
}

function Chip({ href, children }: { href: string; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      className="inline-flex min-h-[44px] items-center rounded-xl border border-brand-200 bg-cream px-3 text-base font-medium text-brand-700"
    >
      {children}
    </Link>
  );
}
