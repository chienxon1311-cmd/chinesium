"use client";
import Link from "next/link";
import { MicIcon } from "@/components/BottomNav";
import { Card } from "@/components/ui";
import { VOCAB } from "@/data/vocab";
import { PATH } from "@/data/path";
import { countDue, getWeakWords, streakDays } from "@/lib/learner";
import { useAppState, useHydrated } from "@/lib/store";

export default function Home() {
  const state = useAppState();
  const hydrated = useHydrated();
  const name = state.settings.learnerName;
  const dueCount = hydrated ? countDue(state) : 0;
  const learned = hydrated ? Object.keys(state.words).length : 0;
  const streak = hydrated ? streakDays(state.activeDays) : 0;
  const weak = hydrated ? getWeakWords(state, 3) : [];
  const nextLesson = PATH.flatMap((s) => s.lessons).find((l) => !state.lessonsDone.includes(l.id));

  return (
    <div className="flex flex-col gap-4">
      <div className="mt-1">
        <p className="text-lg text-muted">
          {hydrated ? greeting() : "Xin chào"}
          {name ? `, ${name}` : ""}!
        </p>
        <p className="han text-2xl font-semibold text-brand-800">
          {state.settings.script === "traditional" ? "今天我們練習說中文吧！" : "今天我们练习说中文吧！"}
        </p>
        <p className="text-base text-muted">Hôm nay mình cùng luyện nói tiếng Trung nhé!</p>
      </div>

      {/* Luyện nói với AI – vị trí nổi bật nhất */}
      <Link
        href="/luyen-noi"
        className="relative overflow-hidden rounded-[2rem] bg-brand-600 p-6 text-white shadow-lg active:scale-[0.99]"
      >
        <div className="flex items-center gap-4">
          <span className="flex h-20 w-20 shrink-0 items-center justify-center rounded-full bg-white/15 ring-4 ring-white/20">
            <MicIcon size={40} />
          </span>
          <div>
            <p className="text-2xl font-bold leading-tight">Luyện nói với AI</p>
            <p className="mt-1 text-base text-brand-100">Trò chuyện 1:1 bằng giọng nói. AI nghe, trả lời và sửa lỗi cho bạn.</p>
          </div>
        </div>
        <span className="mt-5 flex min-h-[56px] items-center justify-center rounded-2xl bg-white text-lg font-semibold text-brand-700">
          Bắt đầu nói chuyện →
        </span>
      </Link>

      <Link href="/giao-trinh" className="flex min-h-[80px] items-center gap-4 rounded-3xl bg-white p-4 shadow-sm active:bg-brand-50">
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gold-100 text-2xl font-bold text-brand-700">HSK</span>
        <span>
          <span className="block text-lg font-semibold text-brand-800">Học theo giáo trình HSK</span>
          <span className="block text-sm text-muted">Từng bài theo sách: từ vựng, ngữ pháp, luyện nghe, file nghe của sách</span>
        </span>
      </Link>

      <div className="grid grid-cols-3 gap-2">
        <MiniStat value={hydrated ? String(streak) : "–"} label="ngày liên tục" />
        <MiniStat value={hydrated ? String(learned) : "–"} label="từ đã học" />
        <MiniStat value={hydrated ? String(dueCount) : "–"} label="từ cần ôn" highlight={dueCount > 0} />
      </div>

      {dueCount > 0 && (
        <Link
          href="/on-tap"
          className="flex min-h-[64px] items-center justify-between rounded-2xl border border-gold-300 bg-gold-100 px-5 py-3"
        >
          <span className="text-base">
            <b>Bài ôn tập hôm nay:</b> {dueCount} từ đang chờ bạn
          </span>
          <span className="font-semibold text-brand-700">Ôn ngay →</span>
        </Link>
      )}

      {weak.length > 0 && (
        <Card>
          <p className="mb-2 text-base font-semibold text-brand-800">Từ bạn hay quên</p>
          <div className="flex flex-wrap gap-2">
            {weak.map((w) => (
              <span key={w.id} className="rounded-xl bg-cream px-3 py-1">
                <span className="han text-lg">{state.settings.script === "traditional" ? w.zhTrad : w.zh}</span>{" "}
                <span className="text-sm text-muted">{w.vi}</span>
              </span>
            ))}
          </div>
          <p className="mt-2 text-sm text-muted">AI sẽ lồng các từ này vào cuộc trò chuyện để bạn dùng lại.</p>
        </Card>
      )}

      {nextLesson && (
        <Link href="/lo-trinh" className="block">
          <Card className="active:bg-brand-50">
            <p className="text-sm text-muted">Bài tiếp theo trong lộ trình</p>
            <p className="text-lg font-semibold text-brand-800">{nextLesson.titleVi}</p>
            <p className="text-base text-muted">{nextLesson.goalVi}</p>
          </Card>
        </Link>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Tile href="/tu-vung" icon="📖" title="Học từ vựng" sub={`${VOCAB.length} từ, 13 chủ đề`} />
        <Tile href="/dat-cau" icon="✏️" title="Luyện đặt câu" sub="Ghép, điền, dịch, tự đặt câu" />
        <Tile href="/on-tap" icon="🔁" title="Ôn tập" sub="Ôn đúng lúc sắp quên" />
        <Tile href="/lo-trinh" icon="🗺️" title="Lộ trình học" sub="4 giai đoạn từ đầu" />
      </div>
    </div>
  );
}

function greeting() {
  const h = new Date().getHours();
  if (h < 11) return "Chào buổi sáng";
  if (h < 14) return "Chào buổi trưa";
  if (h < 18) return "Chào buổi chiều";
  return "Chào buổi tối";
}

function MiniStat({ value, label, highlight }: { value: string; label: string; highlight?: boolean }) {
  return (
    <div className={`rounded-2xl p-3 text-center shadow-sm ${highlight ? "bg-gold-100" : "bg-white"}`}>
      <p className="text-2xl font-bold text-brand-700">{value}</p>
      <p className="text-sm leading-tight text-muted">{label}</p>
    </div>
  );
}

function Tile({ href, icon, title, sub }: { href: string; icon: string; title: string; sub: string }) {
  return (
    <Link
      href={href}
      className="flex min-h-[112px] flex-col justify-between rounded-3xl bg-white p-4 shadow-sm active:bg-brand-50"
    >
      <span className="text-3xl" aria-hidden>
        {icon}
      </span>
      <span>
        <span className="block text-base font-semibold text-brand-800">{title}</span>
        <span className="block text-sm text-muted">{sub}</span>
      </span>
    </Link>
  );
}
