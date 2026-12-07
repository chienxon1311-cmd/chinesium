"use client";
// Trang tiến độ: mọi con số đều tính từ dữ liệu học thật trên máy, không tự tạo điểm số.
import { topicIcon } from "@/lib/icon-map";
import { BrandIcon } from "@/components/Brand";
import { VOCAB } from "@/data/vocab";
import { VOCAB_TOPICS } from "@/data/vocab-types";
import { PATH } from "@/data/path";
import { Card, LinkButton, PageTitle } from "@/components/ui";
import { CRITERIA_LABEL, LEVEL_NAME, computeLevel, streakDays } from "@/lib/learner";
import { useAppState, useHydrated } from "@/lib/store";
import type { AppState, CriterionKey, CriterionLevel } from "@/lib/types";

const LEVEL_TEXT: Record<CriterionLevel, { t: string; cls: string }> = {
  good: { t: "Tốt", cls: "bg-brand-100 text-brand-700" },
  ok: { t: "Khá", cls: "bg-gold-100 text-gold-600" },
  practice: { t: "Cần luyện thêm", cls: "bg-danger-50 text-danger-600" },
  insufficient: { t: "Chưa đủ dữ liệu", cls: "bg-cream-dark text-muted" },
};

const CAT_LABEL: Record<string, string> = {
  B: "Câu chưa tự nhiên",
  C: "Dùng sai từ",
  D: "Sai ngữ pháp",
};

export default function ProgressPage() {
  const state = useAppState();
  const hydrated = useHydrated();
  if (!hydrated) return <PageTitle title="Tiến độ học tập" />;

  const words = Object.values(state.words);
  const known = words.filter((w) => w.status === "known").length;
  const speakingMs = state.sessions.reduce((a, s) => a + s.activeMs, 0);
  const sessions = state.sessions.filter((s) => s.turns.some((t) => t.role === "learner"));
  const learnerTurns = sessions.reduce((a, s) => a + s.turns.filter((t) => t.role === "learner").length, 0);
  const topicsDone = VOCAB_TOPICS.filter((t) => {
    const ws = VOCAB.filter((w) => w.topic === t.id);
    return ws.every((w) => state.words[w.id]?.status === "known");
  });
  const lessonsTotal = PATH.reduce((a, s) => a + s.lessons.length, 0);
  const level = computeLevel(state);

  const mistakeCounts = ["B", "C", "D"].map((c) => ({ c, n: state.mistakes.filter((m) => m.category === c).length }));
  const recentMistakes = state.mistakes
    .filter((m) => m.category !== "E")
    .slice(-3)
    .reverse();

  return (
    <div className="flex flex-col gap-4">
      <PageTitle
        title="Tiến độ học tập"
        subtitle={`Trình độ hiện tại: ${LEVEL_NAME[level]}${state.settings.levelOverride ? " (tự chọn)" : ""}`}
      />

      <div className="grid grid-cols-2 gap-3">
        <Big value={words.length} label="Từ đã học" />
        <Big value={known} label="Từ đã ghi nhớ" />
        <Big value={streakDays(state.activeDays)} label="Ngày học liên tục" />
        <Big value={Math.round(speakingMs / 60000)} label="Phút luyện nói" />
        <Big value={sessions.length} label="Buổi hội thoại" />
        <Big value={state.lessonsDone.length} label={`Bài trong lộ trình / ${lessonsTotal}`} />
      </div>

      <Card>
        <h2 className="text-lg font-semibold text-brand-800">Chủ đề đã hoàn thành</h2>
        <p className="mb-2 text-sm text-muted">Chủ đề có tất cả các từ ở trạng thái “Đã nhớ”.</p>
        {topicsDone.length ? (
          <div className="flex flex-wrap gap-2">
            {topicsDone.map((t) => (
              <span key={t.id} className="glass-strong flex items-center gap-1.5 rounded-full py-1 pl-1.5 pr-3 text-base">
                <BrandIcon name={topicIcon(t.id)} size={24} /> {t.titleVi}
              </span>
            ))}
          </div>
        ) : (
          <p className="text-base text-muted">Chưa có chủ đề nào hoàn thành. Cứ từ từ nhé!</p>
        )}
      </Card>

      <WeeklyProgress state={state} />

      <CommunicationAbility state={state} learnerTurns={learnerTurns} />

      <Card>
        <h2 className="mb-2 text-lg font-semibold text-brand-800">Các lỗi thường gặp</h2>
        {state.mistakes.length ? (
          <>
            <ul className="mb-3 flex flex-col gap-1">
              {mistakeCounts.map(({ c, n }) => (
                <li key={c} className="flex justify-between text-base">
                  <span>{CAT_LABEL[c]}</span>
                  <b>{n} lần</b>
                </li>
              ))}
            </ul>
            <p className="text-sm text-muted">Gần đây nhất:</p>
            <ul className="mt-1 flex flex-col gap-2">
              {recentMistakes.map((m) => (
                <li key={m.id} className="text-base">
                  <span className="han text-muted line-through">{m.original}</span> → <span className="han">{m.correctedZh}</span>
                </li>
              ))}
            </ul>
            <LinkButton href="/on-tap" variant="secondary" className="mt-3 w-full">
              Ôn lại các lỗi
            </LinkButton>
          </>
        ) : (
          <p className="text-base text-muted">Chưa có dữ liệu. Lỗi sẽ được ghi lại khi bạn luyện nói và đặt câu.</p>
        )}
      </Card>
    </div>
  );
}

function Big({ value, label }: { value: number; label: string }) {
  return (
    <div className="glass rounded-3xl p-4 ">
      <p className="text-3xl font-bold text-brand-700">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}

function weekStart(t: number) {
  const d = new Date(t);
  const day = (d.getDay() + 6) % 7; // thứ Hai là đầu tuần
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() - day);
  return d.getTime();
}

function WeeklyProgress({ state }: { state: AppState }) {
  const WEEKS = 6;
  const thisWeek = weekStart(new Date().getTime());
  const weeks = Array.from({ length: WEEKS }, (_, i) => thisWeek - (WEEKS - 1 - i) * 7 * 86400000);
  const rows = weeks.map((w) => {
    const end = w + 7 * 86400000;
    const newWords = Object.values(state.words).filter((p) => p.createdAt >= w && p.createdAt < end).length;
    const minutes = Math.round(
      state.sessions.filter((s) => s.startedAt >= w && s.startedAt < end).reduce((a, s) => a + s.activeMs, 0) / 60000,
    );
    const sentences = state.sentenceResults.filter((r) => r.at >= w && r.at < end && r.correct).length;
    return { w, newWords, minutes, sentences };
  });
  const hasAny = rows.some((r) => r.newWords || r.minutes || r.sentences);
  const maxW = Math.max(1, ...rows.map((r) => r.newWords));
  const maxM = Math.max(1, ...rows.map((r) => r.minutes));
  return (
    <Card>
      <h2 className="mb-1 text-lg font-semibold text-brand-800">Tiến bộ qua từng tuần</h2>
      {!hasAny ? (
        <p className="text-base text-muted">Chưa có dữ liệu. Biểu đồ sẽ hiện sau khi bạn học vài buổi.</p>
      ) : (
        <>
          <div className="mb-2 flex gap-4 text-sm">
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-brand-500" /> Từ mới
            </span>
            <span className="flex items-center gap-1">
              <span className="inline-block h-3 w-3 rounded-sm bg-gold-300" /> Phút luyện nói
            </span>
          </div>
          <div className="flex h-40 items-end gap-2">
            {rows.map((r) => (
              <div key={r.w} className="flex flex-1 flex-col items-center gap-1">
                <div className="flex h-32 w-full items-end justify-center gap-1">
                  <div
                    className="w-1/2 rounded-t bg-brand-500"
                    style={{ height: `${(r.newWords / maxW) * 100}%` }}
                    title={`${r.newWords} từ mới`}
                  />
                  <div
                    className="w-1/2 rounded-t bg-gold-300"
                    style={{ height: `${(r.minutes / maxM) * 100}%` }}
                    title={`${r.minutes} phút`}
                  />
                </div>
                <span className="text-xs text-muted">
                  {new Date(r.w).getDate()}/{new Date(r.w).getMonth() + 1}
                </span>
              </div>
            ))}
          </div>
          <table className="mt-3 w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="font-normal">Tuần bắt đầu</th>
                <th className="text-right font-normal">Từ mới</th>
                <th className="text-right font-normal">Phút nói</th>
                <th className="text-right font-normal">Câu đúng</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.w}>
                  <td>{new Date(r.w).toLocaleDateString("vi-VN")}</td>
                  <td className="text-right">{r.newWords}</td>
                  <td className="text-right">{r.minutes}</td>
                  <td className="text-right">{r.sentences}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </>
      )}
    </Card>
  );
}

function CommunicationAbility({ state, learnerTurns }: { state: AppState; learnerTurns: number }) {
  const reports = state.sessions.filter((s) => s.report).slice(-5);
  return (
    <Card>
      <h2 className="text-lg font-semibold uppercase tracking-wide text-brand-800">Khả năng giao tiếp</h2>
      <p className="mb-3 text-sm text-muted">
        Dựa trên nhận xét của AI trong {reports.length} buổi hội thoại gần nhất ({learnerTurns} lượt nói tổng cộng). Không phải
        điểm số chính xác.
      </p>
      <ul className="flex flex-col gap-3">
        {(Object.keys(CRITERIA_LABEL) as CriterionKey[]).map((k) => {
          const evidence = reports
            .map((s) => ({ s, c: s.report!.criteria[k] }))
            .filter((x) => x.c && x.c.level !== "insufficient");
          const latest = evidence[evidence.length - 1];
          const lv = latest ? latest.c.level : "insufficient";
          const st = LEVEL_TEXT[lv];
          return (
            <li key={k}>
              <div className="flex items-center justify-between gap-2">
                <span className="font-medium">{CRITERIA_LABEL[k]}</span>
                <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium ${st.cls}`}>{st.t}</span>
              </div>
              {latest ? (
                <p className="text-sm text-muted">
                  {latest.c.noteVi} <span className="whitespace-nowrap">(có dữ liệu ở {evidence.length} buổi)</span>
                </p>
              ) : (
                <p className="text-sm text-muted">Chưa đủ dữ liệu — cần thêm buổi luyện nói có báo cáo.</p>
              )}
            </li>
          );
        })}
      </ul>
      {!reports.length && (
        <LinkButton href="/luyen-noi" className="mt-4 w-full">
          Luyện nói để có đánh giá
        </LinkButton>
      )}
    </Card>
  );
}
