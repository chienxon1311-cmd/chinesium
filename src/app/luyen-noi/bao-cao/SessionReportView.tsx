"use client";
// Báo cáo sau mỗi buổi hội thoại. Số liệu (thời lượng, số lượt, từ đã dùng) tính từ dữ liệu thật;
// phần nhận xét do AI viết dựa trên đúng nội dung buổi học.
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { ApiClientError, tutorReport } from "@/lib/api-client";
import { CRITERIA_LABEL, computeLevel, getWord } from "@/lib/learner";
import { liveHref, sessionHref, sessionTitle } from "@/lib/modes";
import { getState, saveSession, useAppState, useHydrated } from "@/lib/store";
import type { CriterionKey, CriterionLevel, SpeakingSession } from "@/lib/types";
import { Button, Card, LinkButton, Notice, Spinner } from "@/components/ui";
import { ZhBlock } from "@/components/Zh";

const LEVEL_STYLE: Record<CriterionLevel, { text: string; cls: string }> = {
  good: { text: "Tốt", cls: "bg-brand-100 text-brand-700" },
  ok: { text: "Khá", cls: "bg-gold-100 text-gold-600" },
  practice: { text: "Cần luyện thêm", cls: "bg-danger-50 text-danger-600" },
  insufficient: { text: "Chưa đủ dữ liệu", cls: "bg-cream-dark text-muted" },
};

export function SessionReportView() {
  const params = useSearchParams();
  const id = params.get("id");
  const state = useAppState();
  const hydrated = useHydrated();
  const session = state.sessions.find((s) => s.id === id);
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  if (!hydrated) return <p className="p-6 text-center text-muted">Đang tải…</p>;
  if (!session)
    return (
      <div className="py-10 text-center">
        <p className="mb-4 text-lg">Không tìm thấy buổi học này trên máy.</p>
        <LinkButton href="/luyen-noi">Về trang Luyện nói</LinkButton>
      </div>
    );

  const learnerTurns = session.turns.filter((t) => t.role === "learner");
  const minutes = Math.max(0, Math.round(session.activeMs / 60000));
  const usedWords = session.wordsUsed.map(getWord).filter(Boolean);
  const corrections = learnerTurns.filter((t) => t.correction);
  const r = session.report;

  return (
    <div className="flex flex-col gap-4">
      <div className="mt-2">
        <p className="text-sm text-muted">{new Date(session.startedAt).toLocaleString("vi-VN")}</p>
        <h1 className="text-2xl font-bold text-brand-800">Báo cáo buổi học</h1>
        <p className="text-base text-muted">{session.live ? "📞 Gọi điện – " : ""}{sessionTitle(session.mode, session.topicId)}</p>
      </div>

      <div className="grid grid-cols-3 gap-2">
        <Stat label="Phút luyện" value={minutes < 1 ? "<1" : String(minutes)} />
        <Stat label="Lượt nói" value={String(learnerTurns.length)} />
        <Stat label="Từ đã dùng" value={String(usedWords.length)} />
      </div>

      {!session.endedAt && (
        <Notice tone="warn">Buổi học này chưa được kết thúc đúng cách (có thể do tắt trang giữa chừng).</Notice>
      )}

      {!r && learnerTurns.length < 2 && (
        <Notice tone="info">
          Buổi này mới có {learnerTurns.length} lượt trả lời nên <b>chưa đủ dữ liệu</b> để AI nhận xét. Lần sau hãy nói chuyện lâu
          hơn một chút nhé!
        </Notice>
      )}

      {!r && learnerTurns.length >= 2 && (
        <Card>
          {session.reportError && <p className="mb-3 text-base text-danger-600">{session.reportError}</p>}
          {err && <p className="mb-3 text-base text-danger-600">{err}</p>}
          <Button
            className="w-full"
            disabled={loading}
            onClick={async () => {
              setLoading(true);
              setErr(null);
              const e = await createReport(session);
              setErr(e);
              setLoading(false);
            }}
          >
            {loading ? (
              <>
                <Spinner /> Đang tạo báo cáo…
              </>
            ) : (
              "Tạo nhận xét của AI"
            )}
          </Button>
        </Card>
      )}

      {r && (
        <>
          <Card>
            <h2 className="mb-2 text-lg font-semibold text-brand-800">Nhận xét của cô giáo</h2>
            <p className="text-base">{r.summaryVi}</p>
          </Card>

          {r.goodSentences.length > 0 && (
            <Card>
              <h2 className="mb-2 text-lg font-semibold text-brand-800">👍 Những câu nói tốt</h2>
              <div className="flex flex-col gap-3">
                {r.goodSentences.map((g, i) => (
                  <ZhBlock key={i} zh={g.zh} vi={g.vi} size="md" showPinyin showVi />
                ))}
              </div>
            </Card>
          )}

          {r.mistakes.length > 0 && (
            <Card>
              <h2 className="mb-2 text-lg font-semibold text-brand-800">Những lỗi cần chú ý</h2>
              <ul className="flex flex-col gap-4">
                {r.mistakes.map((m, i) => (
                  <li key={i} className="border-b border-cream-dark pb-3 last:border-0 last:pb-0">
                    <p className="han text-lg text-muted line-through decoration-danger-600/50">{m.original}</p>
                    <ZhBlock zh={m.correctedZh} size="md" showPinyin showVi={false} />
                    <p className="mt-1 text-base">💡 {m.explanationVi}</p>
                  </li>
                ))}
              </ul>
            </Card>
          )}

          <Card>
            <h2 className="mb-1 text-lg font-semibold text-brand-800">Khả năng phản xạ</h2>
            <p className="text-base">{r.reflexVi}</p>
            <p className="mt-2 text-sm text-muted">Số lần nhờ gợi ý: {session.hintsUsed}</p>
          </Card>

          <Card>
            <h2 className="mb-3 text-lg font-semibold text-brand-800">Khả năng giao tiếp buổi này</h2>
            <ul className="flex flex-col gap-3">
              {(Object.keys(CRITERIA_LABEL) as CriterionKey[]).map((k) => {
                const c = r.criteria[k];
                const st = LEVEL_STYLE[c.level];
                return (
                  <li key={k}>
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-medium">{CRITERIA_LABEL[k]}</span>
                      <span className={`shrink-0 rounded-full px-3 py-1 text-sm font-medium ${st.cls}`}>{st.text}</span>
                    </div>
                    {c.noteVi && <p className="text-sm text-muted">{c.noteVi}</p>}
                  </li>
                );
              })}
            </ul>
          </Card>

          <Card>
            <h2 className="mb-1 text-lg font-semibold text-brand-800">Nên luyện thêm</h2>
            <p className="text-base">{r.nextFocusVi}</p>
            {r.weakWords.length > 0 && (
              <div className="mt-3 flex flex-col gap-2">
                {r.weakWords.map((w, i) => (
                  <ZhBlock key={i} zh={w.zh} vi={w.vi} size="sm" showPinyin showVi />
                ))}
                <p className="text-sm text-muted">Các từ có trong thư viện đã được đưa vào danh sách Ôn tập.</p>
              </div>
            )}
          </Card>
        </>
      )}

      {corrections.length > 0 && !r && (
        <Card>
          <h2 className="mb-2 text-lg font-semibold text-brand-800">Các câu đã được sửa</h2>
          <ul className="flex flex-col gap-3">
            {corrections.map((t) => (
              <li key={t.id}>
                <p className="han text-lg text-muted line-through">{t.zh}</p>
                <ZhBlock zh={t.correction!.correctedZh} vi={t.correction!.correctedVi} size="md" showPinyin showVi />
              </li>
            ))}
          </ul>
        </Card>
      )}

      {usedWords.length > 0 && (
        <Card>
          <h2 className="mb-2 text-lg font-semibold text-brand-800">Từ vựng bạn đã tự dùng</h2>
          <div className="flex flex-wrap gap-2">
            {usedWords.map((w) => (
              <span key={w!.id} className="rounded-xl bg-brand-50 px-3 py-1">
                <span className="han text-lg">{w!.zh}</span> <span className="text-sm text-muted">{w!.vi}</span>
              </span>
            ))}
          </div>
        </Card>
      )}

      {session.newWords.length > 0 && (
        <Card>
          <h2 className="mb-2 text-lg font-semibold text-brand-800">Từ mới xuất hiện</h2>
          <div className="flex flex-col gap-2">
            {session.newWords.map((w, i) => (
              <ZhBlock key={i} zh={w.zh} vi={w.vi} size="sm" showPinyin showVi />
            ))}
          </div>
        </Card>
      )}

      <details className="rounded-3xl bg-white p-5 shadow-sm">
        <summary className="cursor-pointer text-lg font-semibold text-brand-800">Xem lại toàn bộ hội thoại</summary>
        <ul className="mt-3 flex flex-col gap-2">
          {session.turns.map((t) => (
            <li key={t.id} className={t.role === "ai" ? "" : "text-right"}>
              <span className="text-xs text-muted">{t.role === "ai" ? "Cô giáo" : "Bạn"}</span>
              <p className="han text-lg">{t.zh}</p>
              {t.vi && <p className="text-sm text-muted">{t.vi}</p>}
            </li>
          ))}
        </ul>
      </details>

      <div className="flex flex-col gap-2">
        <LinkButton href={session.live ? liveHref(session.topicId) : sessionHref(session.mode, session.topicId)}>
          Luyện tiếp chủ đề này
        </LinkButton>
        <LinkButton href="/on-tap" variant="secondary">
          Đi ôn tập
        </LinkButton>
        <Link href="/" className="py-3 text-center text-brand-700">
          Về trang chủ
        </Link>
      </div>
    </div>
  );
}

async function createReport(s: SpeakingSession): Promise<string | null> {
  try {
    const st = getState();
    const report = await tutorReport({
      mode: s.mode,
      scenarioId: s.topicId,
      level: computeLevel(st),
      addressVi: st.settings.addressVi,
      reviewWords: [],
      recentMistakes: [],
      action: "report",
      durationMin: Math.max(1, Math.round(s.activeMs / 60000)),
      hintsUsed: s.hintsUsed,
      turns: s.turns.map((t) => ({
        role: t.role,
        zh: t.zh,
        category: t.category ?? null,
        correctedZh: t.correction?.correctedZh,
        typed: t.typed,
      })),
    });
    saveSession({ ...s, endedAt: s.endedAt ?? Date.now(), report, reportError: undefined });
    return null;
  } catch (e) {
    return e instanceof ApiClientError ? e.messageVi : "Chưa tạo được báo cáo.";
  }
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-white p-3 text-center shadow-sm">
      <p className="text-2xl font-bold text-brand-700">{value}</p>
      <p className="text-sm text-muted">{label}</p>
    </div>
  );
}
