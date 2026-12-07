"use client";
import { useEffect, useState } from "react";
import { Button, Card, Notice, PageTitle, Segmented, Toggle } from "@/components/ui";
import { ZhBlock } from "@/components/Zh";
import { getAccessCode, getAiStatus, setAccessCode, type AiStatus } from "@/lib/api-client";
import { RATE_LABEL, sayZh, RATE_VALUE } from "@/lib/speech";
import { exportData, importData, resetAll, updateSettings, useAppState, useHydrated } from "@/lib/store";
import type { SpeechRate } from "@/lib/types";

const ADDRESS = ["bạn", "chị", "cô", "bác", "anh", "chú"];

export default function SettingsPage() {
  const { settings } = useAppState();
  const hydrated = useHydrated();
  const [status, setStatus] = useState<AiStatus | null>(null);
  const [code, setCode] = useState("");
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    void getAiStatus(true).then(setStatus);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc mã đã lưu trên máy
    setCode(getAccessCode());
  }, []);

  if (!hydrated) return <PageTitle title="Cài đặt" />;

  return (
    <div className="flex flex-col gap-4">
      <PageTitle title="Cài đặt" />

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-brand-800">Thông tin của bạn</h2>
        <label className="block">
          <span className="text-base font-medium">Tên của bạn (để AI gọi)</span>
          <input
            value={settings.learnerName}
            onChange={(e) => updateSettings({ learnerName: e.target.value.slice(0, 30) })}
            placeholder="Ví dụ: Mai"
            className="mt-1 min-h-[52px] w-full rounded-2xl border border-brand-200 bg-cream px-4 text-lg outline-none focus:border-brand-500"
          />
        </label>
        <p className="mt-4 mb-1 text-base font-medium">AI xưng hô với bạn là</p>
        <div className="grid grid-cols-3 gap-2">
          {ADDRESS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => updateSettings({ addressVi: a })}
              className={`min-h-[48px] rounded-xl border text-base font-medium ${
                settings.addressVi === a ? "border-brand-600 bg-brand-600 text-white" : "border-brand-200 bg-white"
              }`}
            >
              {a.charAt(0).toUpperCase() + a.slice(1)}
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-brand-800">Mục tiêu mỗi ngày</h2>
        <Segmented<number>
          value={settings.dailyGoal}
          onChange={(v) => updateSettings({ dailyGoal: v })}
          options={[
            { value: 10, label: "10 XP" },
            { value: 20, label: "20 XP" },
            { value: 30, label: "30 XP" },
            { value: 50, label: "50 XP" },
          ]}
        />
        <p className="mt-2 text-sm text-muted">Mỗi phần học trên bản đồ được 10–15 XP (khoảng 5 phút).</p>
        <div className="mt-2 divide-y divide-cream-dark">
          <Toggle
            checked={settings.sfx}
            onChange={(v) => updateSettings({ sfx: v })}
            label="Âm thanh đúng / sai"
            description="Tiếng 'ting' khi đúng, tiếng trầm khi sai"
          />
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-brand-800">Chữ Hán</h2>
        <Segmented
          value={settings.script}
          onChange={(v) => updateSettings({ script: v })}
          options={[
            { value: "simplified", label: "Giản thể" },
            { value: "traditional", label: "Phồn thể" },
          ]}
        />
        <div className="mt-3 rounded-2xl bg-cream p-3">
          <ZhBlock zh="我们一起学习汉语吧！" vi="Chúng ta cùng học tiếng Trung nhé!" size="md" showPinyin showVi />
        </div>
        <p className="mt-2 text-sm text-muted">
          Mặc định là giản thể (dùng ở Trung Quốc đại lục). Phồn thể dùng ở Đài Loan, Hồng Kông.
        </p>
        <div className="mt-2 divide-y divide-cream-dark">
          <Toggle checked={settings.showPinyin} onChange={(v) => updateSettings({ showPinyin: v })} label="Hiện Pinyin" />
          <Toggle
            checked={settings.showVietnamese}
            onChange={(v) => updateSettings({ showVietnamese: v })}
            label="Hiện nghĩa tiếng Việt"
            description="Tắt để luyện nghe như thật (chế độ nâng cao)"
          />
        </div>
      </Card>

      <Card>
        <h2 className="mb-3 text-lg font-semibold text-brand-800">Giọng nói</h2>
        <p className="mb-1 text-base font-medium">Tốc độ AI nói</p>
        <Segmented<SpeechRate>
          value={settings.rate}
          onChange={(v) => {
            updateSettings({ rate: v });
            void sayZh("你好，我是你的中文老师。", RATE_VALUE[v]);
          }}
          options={(["slow", "normal", "natural"] as SpeechRate[]).map((r) => ({ value: r, label: RATE_LABEL[r] }))}
        />
        <div className="mt-2 divide-y divide-cream-dark">
          <Toggle
            checked={settings.autoListen}
            onChange={(v) => updateSettings({ autoListen: v })}
            label="Tự bật micro sau khi AI nói xong"
            description="Nếu tắt, mỗi lượt bạn chạm micro để trả lời"
          />
        </div>
        <p className="mt-4 mb-1 text-base font-medium">Độ khó hội thoại</p>
        <Segmented<0 | 1 | 2 | 3>
          value={settings.levelOverride}
          onChange={(v) => updateSettings({ levelOverride: v })}
          options={[
            { value: 0, label: "Tự động" },
            { value: 1, label: "Dễ" },
            { value: 2, label: "Vừa" },
            { value: 3, label: "Khó hơn" },
          ]}
        />
        <p className="mt-1 text-sm text-muted">“Tự động”: AI tăng độ khó từ từ khi bạn trả lời tốt.</p>
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold text-brand-800">Kết nối AI</h2>
        {status === null ? (
          <p className="text-base text-muted">Đang kiểm tra…</p>
        ) : status.aiReady ? (
          <Notice tone="success">✓ Đã kết nối: {status.providers.join(", ")}</Notice>
        ) : (
          <Notice tone="error">Chưa kết nối AI (thiếu khoá API trên máy chủ).</Notice>
        )}
        {status?.accessCodeRequired && (
          <div className="mt-3">
            <label className="block text-base font-medium">
              Mã truy cập
              <input
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-1 min-h-[52px] w-full rounded-2xl border border-brand-200 bg-cream px-4 text-lg"
                placeholder="Nhập mã do người cài đặt cung cấp"
              />
            </label>
            <Button
              className="mt-2 w-full"
              onClick={() => {
                setAccessCode(code);
                setMsg("Đã lưu mã truy cập.");
              }}
            >
              Lưu mã
            </Button>
          </div>
        )}
      </Card>

      <Card>
        <h2 className="mb-2 text-lg font-semibold text-brand-800">Dữ liệu của bạn</h2>
        <ul className="mb-3 list-disc space-y-1 pl-5 text-base">
          <li>
            Tiến độ học, từ vựng, lịch sử hội thoại (dạng chữ) được lưu <b>ngay trên điện thoại này</b>.
          </li>
          <li>
            Trang web <b>không ghi âm và không lưu</b> giọng nói của bạn.
          </li>
          <li>
            Khi bạn nói, tính năng nhận giọng nói có sẵn của điện thoại (Apple trên iPhone, Google trên Android) chuyển lời nói
            thành chữ.
          </li>
          <li>
            Chữ bạn nói được gửi tới dịch vụ AI (Google Gemini) để trả lời. Ở gói miễn phí, Google có thể dùng nội dung này để cải
            thiện sản phẩm — <b>đừng nói thông tin riêng tư</b> (số tài khoản, địa chỉ, mật khẩu…) khi luyện tập.
          </li>
          <li>Xoá dữ liệu trình duyệt Safari sẽ xoá tiến độ. Hãy sao lưu nếu cần.</li>
        </ul>
        <div className="flex flex-col gap-2">
          <Button
            variant="secondary"
            onClick={() => {
              const blob = new Blob([exportData()], { type: "application/json" });
              const a = document.createElement("a");
              a.href = URL.createObjectURL(blob);
              a.download = `zhongwen-tien-do-${new Date().toISOString().slice(0, 10)}.json`;
              a.click();
              URL.revokeObjectURL(a.href);
            }}
          >
            Sao lưu tiến độ (tải file)
          </Button>
          <label className="inline-flex min-h-[52px] cursor-pointer items-center justify-center rounded-2xl border border-brand-200 bg-white px-5 font-semibold text-brand-700">
            Khôi phục từ file sao lưu
            <input
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (!f) return;
                const ok = importData(await f.text());
                setMsg(ok ? "Đã khôi phục tiến độ." : "File không hợp lệ.");
              }}
            />
          </label>
          <Button
            variant="danger"
            onClick={() => {
              if (confirm("Xoá toàn bộ tiến độ học trên máy này? Không thể hoàn tác.")) {
                resetAll();
                setMsg("Đã xoá tiến độ.");
              }
            }}
          >
            Xoá toàn bộ tiến độ
          </Button>
        </div>
        {msg && <p className="mt-2 text-center text-base text-brand-700">{msg}</p>}
      </Card>
    </div>
  );
}
