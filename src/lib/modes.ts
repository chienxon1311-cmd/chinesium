import { SCENARIOS } from "@/data/scenarios";
import type { SpeakingMode } from "./types";

export const MODES: { id: SpeakingMode; title: string; desc: string; icon: string }[] = [
  {
    id: "free",
    title: "Trò chuyện tự do",
    desc: "Nói chuyện như với một người bạn Trung Quốc, không theo kịch bản.",
    icon: "💬",
  },
  {
    id: "scenario",
    title: "Hội thoại theo tình huống",
    desc: "Đi chợ, gọi món, hỏi đường… AI đóng vai, bạn tự trả lời.",
    icon: "🎭",
  },
  { id: "guided", title: "Luyện nói có hướng dẫn", desc: "Dành cho người mới: có từ gợi ý và mẫu câu giúp bạn nói.", icon: "🧩" },
  {
    id: "reflex",
    title: "Luyện phản xạ nhanh",
    desc: "Câu hỏi ngắn, quen thuộc. Trả lời thong thả, không tính giờ.",
    icon: "⚡",
  },
];

export function sessionTitle(mode: SpeakingMode, topicId: string | null) {
  const hsk = topicId?.match(/^hsk-(\d)-(\d+)$/);
  if (hsk) return `${MODES.find((x) => x.id === mode)?.title ?? ""}: HSK ${hsk[1]} – Bài ${hsk[2]}`;
  const sc = SCENARIOS.find((s) => s.id === topicId);
  const m = MODES.find((x) => x.id === mode)?.title ?? "";
  return sc ? `${m}: ${sc.titleVi}` : m;
}

/** Đường dẫn để luyện tiếp đúng chủ đề / bài */
export function sessionHref(mode: SpeakingMode, topicId: string | null) {
  const hsk = topicId?.match(/^hsk-(\d)-(\d+)$/);
  if (hsk) return `/luyen-noi/buoi-hoc?mode=${mode}&hsk=${hsk[1]}-${hsk[2]}`;
  return `/luyen-noi/buoi-hoc?mode=${mode}${topicId ? `&topic=${topicId}` : ""}`;
}

/** Đường dẫn gọi điện lại đúng chủ đề / bài */
export function liveHref(topicId: string | null) {
  const hsk = topicId?.match(/^hsk-(\d)-(\d+)$/);
  if (hsk) return `/luyen-noi/goi-dien?hsk=${hsk[1]}-${hsk[2]}`;
  return `/luyen-noi/goi-dien${topicId ? `?topic=${topicId}` : ""}`;
}
