"use client";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useCallback, useEffect, useState } from "react";
import {
  deleteAudio,
  formatMB,
  importFiles,
  listAudio,
  requestPersist,
  storageEstimate,
  type AudioMeta,
  type BookKind,
} from "@/lib/audio-store";
import { Button, Card, Notice, PageTitle, Segmented, Spinner } from "@/components/ui";

function AudioManager() {
  const params = useSearchParams();
  const [level, setLevel] = useState<number>(Number(params.get("l")) || 1);
  const [book, setBook] = useState<BookKind>("gt");
  const [all, setAll] = useState<AudioMeta[] | null>(null);
  const [busy, setBusy] = useState<{ done: number; total: number } | null>(null);
  const [msg, setMsg] = useState<{ tone: "success" | "warn" | "error"; text: string } | null>(null);
  const [usage, setUsage] = useState<{ usage: number; quota: number } | null>(null);

  const refresh = useCallback(async () => {
    try {
      setAll(await listAudio());
      setUsage(await storageEstimate());
    } catch {
      setAll([]);
      setMsg({ tone: "error", text: "Trình duyệt này không cho lưu file. Hãy mở web bằng Safari (iPhone) hoặc Chrome (Android)." });
    }
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- đọc danh sách file đã lưu trên máy
    void refresh();
  }, [refresh]);

  async function onFiles(files: FileList | null) {
    if (!files?.length) return;
    setMsg(null);
    void requestPersist();
    setBusy({ done: 0, total: files.length });
    try {
      const r = await importFiles(Array.from(files), level, book, (done, total) => setBusy({ done, total }));
      setMsg({
        tone: r.skipped.length ? "warn" : "success",
        text:
          `Đã thêm ${r.saved} file vào HSK ${level} – ${book === "gt" ? "Sách giáo khoa" : "Sách bài tập"}.` +
          (r.skipped.length ? ` Bỏ qua ${r.skipped.length} file không nhận ra số bài: ${r.skipped.slice(0, 3).join(", ")}${r.skipped.length > 3 ? "…" : ""}` : ""),
      });
    } catch {
      setMsg({ tone: "error", text: "Không lưu được file (có thể điện thoại hết dung lượng). Hãy thử thêm ít file hơn." });
    } finally {
      setBusy(null);
      void refresh();
    }
  }

  const mine = (all ?? []).filter((a) => a.level === level);
  const count = (b: BookKind) => mine.filter((a) => a.book === b).length;
  const size = mine.reduce((s, a) => s + a.size, 0);
  const lessons = [...new Set(mine.map((a) => a.lesson))].sort((a, b) => a - b);

  return (
    <div className="flex flex-col gap-4">
      <Link href="/giao-trinh" className="min-h-[44px] py-2 font-medium text-brand-700">
        ← Giáo trình HSK
      </Link>
      <PageTitle title="File nghe của sách" subtitle="Thêm file MP3 của giáo trình vào điện thoại một lần, sau đó nghe ngay trong từng bài học." />

      <Notice tone="info">
        File chỉ được lưu <b>trên điện thoại này</b>, không tải lên mạng. Web tự xếp file vào đúng bài dựa vào tên file, ví dụ <b>03-2.mp3</b> → Bài 3, phần 2.
      </Notice>

      <Card>
        <p className="mb-1 font-semibold">1. Chọn cấp HSK</p>
        <Segmented<number> value={level} onChange={setLevel} options={[1, 2, 3, 4, 5, 6].map((l) => ({ value: l, label: String(l) }))} />
        <p className="mt-4 mb-1 font-semibold">2. Chọn loại sách</p>
        <Segmented<BookKind>
          value={book}
          onChange={setBook}
          options={[
            { value: "gt", label: "Sách giáo khoa" },
            { value: "bt", label: "Sách bài tập" },
          ]}
        />
        <p className="mt-4 mb-1 font-semibold">3. Chọn các file MP3</p>
        <label
          className={`flex min-h-[60px] cursor-pointer items-center justify-center gap-2 rounded-2xl bg-brand-600 px-5 text-lg font-semibold text-white ${busy ? "opacity-60" : ""}`}
        >
          {busy ? (
            <>
              <Spinner /> Đang lưu {busy.done}/{busy.total}…
            </>
          ) : (
            "🎵 Chọn file MP3"
          )}
          <input
            type="file"
            multiple
            accept="audio/*,.mp3,.m4a"
            className="hidden"
            disabled={!!busy}
            onChange={(e) => {
              void onFiles(e.target.files);
              e.target.value = "";
            }}
          />
        </label>
        <p className="mt-2 text-sm text-muted">
          Trên iPhone: chọn “Chọn tệp” → mở thư mục chứa MP3 trong ứng dụng Tệp → bấm “Chọn” ở góc trên → chọn tất cả → “Mở”.
        </p>
        {msg && (
          <Notice tone={msg.tone} className="mt-3">
            {msg.text}
          </Notice>
        )}
      </Card>

      <Card>
        <p className="mb-2 text-lg font-semibold text-brand-800">Đã có trên máy – HSK {level}</p>
        {all === null ? (
          <p className="text-muted">Đang kiểm tra…</p>
        ) : mine.length ? (
          <>
            <p className="text-base">
              Sách giáo khoa: <b>{count("gt")}</b> file · Sách bài tập: <b>{count("bt")}</b> file · {formatMB(size)}
            </p>
            <p className="mt-1 text-sm text-muted">
              Có file cho các bài: {lessons.map((l) => (l === 99 ? "đề thi thử" : l === 0 ? "mở đầu" : l)).join(", ")}
            </p>
            <div className="mt-3 flex flex-col gap-2">
              {(["gt", "bt"] as const).map(
                (b) =>
                  count(b) > 0 && (
                    <Button
                      key={b}
                      variant="danger"
                      onClick={async () => {
                        if (!confirm(`Xoá ${count(b)} file ${b === "gt" ? "sách giáo khoa" : "sách bài tập"} HSK ${level} khỏi máy?`)) return;
                        await deleteAudio({ level, book: b });
                        void refresh();
                      }}
                    >
                      Xoá file {b === "gt" ? "sách giáo khoa" : "sách bài tập"}
                    </Button>
                  ),
              )}
            </div>
          </>
        ) : (
          <p className="text-base text-muted">Chưa có file nào.</p>
        )}
        {usage && usage.quota > 0 && (
          <p className="mt-3 text-sm text-muted">
            Dung lượng web đang dùng trên máy: {formatMB(usage.usage)} / cho phép khoảng {formatMB(usage.quota)}
          </p>
        )}
      </Card>
    </div>
  );
}

export default function Page() {
  return (
    <Suspense fallback={<p className="p-6 text-center text-muted">Đang tải…</p>}>
      <AudioManager />
    </Suspense>
  );
}
