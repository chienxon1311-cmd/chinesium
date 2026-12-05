"use client";
// Kiểm tra thật: AI đã kết nối chưa, máy có nhận diện giọng nói và giọng đọc tiếng Trung không.
// Không hiển thị trạng thái "sẵn sàng" giả.
import { useEffect, useState } from "react";
import { getAiStatus, type AiStatus } from "@/lib/api-client";
import { getRecognizer, getSynthesizer } from "@/lib/speech";
import { Notice } from "./ui";

export interface SystemState {
  ai: AiStatus | null | "loading";
  mic: boolean | null;
  voice: boolean | null;
}

export function useSystemState(): SystemState {
  const [ai, setAi] = useState<AiStatus | null | "loading">("loading");
  const [mic, setMic] = useState<boolean | null>(null);
  const [voice, setVoice] = useState<boolean | null>(null);
  useEffect(() => {
    let alive = true;
    void getAiStatus().then((s) => alive && setAi(s));
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc khả năng của trình duyệt sau khi tải trang
    setMic(getRecognizer().isSupported());
    void getSynthesizer()
      .hasChineseVoice()
      .then((v) => alive && setVoice(v));
    return () => {
      alive = false;
    };
  }, []);
  return { ai, mic, voice };
}

export function SystemCheck({ compact = false }: { compact?: boolean }) {
  const { ai, mic, voice } = useSystemState();
  const items: React.ReactNode[] = [];
  if (ai === null)
    items.push(
      <Notice key="ai-off" tone="error">
        Không kiểm tra được kết nối AI. Hãy kiểm tra mạng Internet rồi tải lại trang.
      </Notice>,
    );
  else if (ai !== "loading" && !ai.aiReady)
    items.push(
      <Notice key="ai" tone="error">
        <b>AI chưa được kết nối.</b> Trang web chưa có khoá API nên chưa thể trò chuyện. Người cài đặt web cần thêm{" "}
        <code className="rounded bg-white px-1">GEMINI_API_KEY</code> theo hướng dẫn. Các phần Từ vựng, Đặt câu (trừ chấm câu bằng
        AI) và Ôn tập vẫn dùng được.
      </Notice>,
    );
  if (mic === false)
    items.push(
      <Notice key="mic" tone="warn">
        Trình duyệt này chưa hỗ trợ nhận diện giọng nói. Trên iPhone hãy dùng <b>Safari</b> (iOS 14.5 trở lên); trên Android hãy
        dùng <b>Chrome</b>. Bạn vẫn có thể gõ chữ để trả lời.
      </Notice>,
    );
  if (voice === false)
    items.push(
      <Notice key="voice" tone="warn">
        Máy chưa có giọng đọc tiếng Trung nên AI sẽ chỉ hiện chữ. Trên iPhone:{" "}
        <b>Cài đặt → Trợ năng → Nội dung được đọc → Giọng nói → Tiếng Trung (Trung Quốc đại lục)</b>, tải một giọng về.
      </Notice>,
    );
  if (!items.length) {
    if (compact || !ai || ai === "loading") return null;
    return (
      <Notice tone="success" className="mb-4">
        ✓ AI đã kết nối{ai.providers.length ? ` (${ai.providers.join(", ")})` : ""}. Máy này hỗ trợ nhận giọng nói và có giọng đọc
        tiếng Trung.
      </Notice>
    );
  }
  return <div className="mb-4 flex flex-col gap-2">{items}</div>;
}
