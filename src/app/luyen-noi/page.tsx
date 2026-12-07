"use client";
import { BrandIcon } from "@/components/Brand";
import { topicIcon, modeIcon } from "@/lib/icon-map";
import Link from "next/link";
import { Mascot } from "@/components/Mascot";
import { useState } from "react";
import { SCENARIOS } from "@/data/scenarios";
import { PageTitle } from "@/components/ui";
import { SystemCheck } from "@/components/SystemCheck";
import { useAppState, useHydrated } from "@/lib/store";
import type { SpeakingMode } from "@/lib/types";
import { MODES, sessionTitle } from "@/lib/modes";

export default function SpeakingHome() {
  const [mode, setMode] = useState<SpeakingMode | null>(null);
  const state = useAppState();
  const hydrated = useHydrated();
  const unfinished = hydrated ? [...state.sessions].reverse().find((s) => !s.endedAt && s.turns.length > 1) : undefined;

  if (mode === "scenario" || mode === "guided") {
    return (
      <div>
        <button type="button" onClick={() => setMode(null)} className="mb-2 min-h-[44px] text-base font-medium text-brand-700">
          ← Chọn lại cách luyện
        </button>
        <PageTitle
          title={mode === "scenario" ? "Chọn tình huống" : "Chọn chủ đề"}
          subtitle={
            mode === "scenario"
              ? "AI sẽ đóng vai người bán, người phục vụ… còn bạn tự trả lời."
              : "AI sẽ gợi ý từ và mẫu câu để bạn tự nói."
          }
        />
        {mode === "guided" && (
          <Link
            href={`/luyen-noi/buoi-hoc?mode=guided`}
            className="glass mb-3 flex min-h-[64px] items-center gap-3 rounded-2xl p-4 active:bg-brand-50"
          >
            <BrandIcon name="t-life" size={40} />
            <span className="text-lg font-semibold">Chủ đề đời sống hằng ngày</span>
          </Link>
        )}
        <ul className="grid grid-cols-1 gap-3">
          {SCENARIOS.map((s) => (
            <li key={s.id}>
              <Link
                href={`/luyen-noi/buoi-hoc?mode=${mode}&topic=${s.id}`}
                className="glass flex min-h-[72px] items-center gap-3 rounded-2xl p-4 active:scale-[0.99]"
              >
                <BrandIcon name={topicIcon(s.id)} size={42} />
                <span>
                  <span className="block text-lg font-semibold">{s.titleVi}</span>
                  <span className="block text-sm text-muted">{s.descVi}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    );
  }

  return (
    <div>
      <PageTitle title="Luyện nói với AI" subtitle="Chọn cách luyện. Bạn nói bằng giọng, AI nghe, trả lời và sửa lỗi." />
      <SystemCheck />
      {unfinished && (
        <Link
          href={`/luyen-noi/bao-cao?id=${unfinished.id}`}
          className="mb-3 block rounded-2xl border border-gold-300 bg-gold-100 p-4 text-base"
        >
          Buổi học trước chưa kết thúc. <span className="font-semibold text-brand-700">Xem và tạo báo cáo →</span>
        </Link>
      )}
      <Link
        href="/luyen-noi/goi-dien"
        className="call-bg relative mb-3 flex min-h-[156px] items-center overflow-hidden rounded-3xl border border-white/90 p-5 shadow-[0_8px_24px_rgba(15,23,42,0.08)] active:scale-[0.99]"
      >
        <span className="relative z-10 max-w-[62%]">
          <span className="mb-2 inline-block rounded-full bg-mint-soft px-2.5 py-0.5 text-xs font-extrabold text-green-dark">MỚI</span>
          <span className="block text-xl font-extrabold leading-tight text-navy">Luyện giao tiếp</span>
          <span className="mt-1 block text-sm text-muted">Gọi điện với cô giáo Trúc Trúc: cứ nói, cô nghe và sửa lỗi ngay</span>
          <span className="btn-primary mt-3 inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-bold">Gọi ngay →</span>
        </span>
        <Mascot mood="speak" size={150} className="absolute -bottom-2 -right-3" />
      </Link>
      <ul className="grid grid-cols-1 gap-3">
        {MODES.map((m) => {
          const content = (
            <>
              <BrandIcon name={modeIcon(m.id)} size={46} />
              <span>
                <span className="block text-lg font-semibold text-brand-800">{m.title}</span>
                <span className="block text-base text-muted">{m.desc}</span>
              </span>
            </>
          );
          const cls =
            "glass flex min-h-[88px] w-full items-center gap-4 rounded-3xl p-5 text-left active:scale-[0.99]";
          return (
            <li key={m.id}>
              {m.id === "scenario" || m.id === "guided" ? (
                <button type="button" className={cls} onClick={() => setMode(m.id)}>
                  {content}
                </button>
              ) : (
                <Link className={cls} href={`/luyen-noi/buoi-hoc?mode=${m.id}`}>
                  {content}
                </Link>
              )}
            </li>
          );
        })}
      </ul>
      <RecentSessions />
    </div>
  );
}

function RecentSessions() {
  const state = useAppState();
  const hydrated = useHydrated();
  const done = hydrated
    ? [...state.sessions]
        .filter((s) => s.endedAt)
        .reverse()
        .slice(0, 5)
    : [];
  if (!done.length) return null;
  return (
    <section className="mt-8">
      <h2 className="mb-2 text-lg font-semibold text-brand-800">Các buổi gần đây</h2>
      <ul className="glass divide-y divide-cream-dark rounded-2xl ">
        {done.map((s) => (
          <li key={s.id}>
            <Link href={`/luyen-noi/bao-cao?id=${s.id}`} className="flex min-h-[60px] items-center justify-between px-4 py-3">
              <span>
                <span className="block font-medium">
                  {s.live ? "Gọi điện – " : ""}
                  {sessionTitle(s.mode, s.topicId)}
                </span>
                <span className="block text-sm text-muted">
                  {new Date(s.startedAt).toLocaleDateString("vi-VN")} · {s.turns.filter((t) => t.role === "learner").length} lượt
                  nói
                </span>
              </span>
              <span className="text-brand-600">Xem →</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
