"use client";
// Nghe file MP3 của giáo trình (do người dùng tự thêm vào điện thoại)
import { BrandIcon } from "@/components/Brand";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getAudioBlob, listAudio, type AudioMeta } from "@/lib/audio-store";
import { LinkButton, Spinner } from "./ui";

const BOOK_LABEL = { gt: "Sách giáo khoa", bt: "Sách bài tập" } as const;

export function BookAudio({ level, lesson }: { level: number; lesson: number }) {
  const [tracks, setTracks] = useState<AudioMeta[] | null>(null);
  const [error, setError] = useState(false);

  useEffect(() => {
    let alive = true;
    listAudio(level)
      .then((all) => alive && setTracks(all.filter((t) => t.lesson === lesson)))
      .catch(() => alive && setError(true));
    return () => {
      alive = false;
    };
  }, [level, lesson]);

  if (error) return <p className="text-base text-danger-600">Trình duyệt này không lưu được file nghe.</p>;
  if (!tracks)
    return (
      <p className="flex items-center gap-2 text-muted">
        <Spinner /> Đang tìm file nghe…
      </p>
    );
  if (!tracks.length)
    return (
      <div className="rounded-2xl bg-cream p-4">
        <p className="mb-2 text-base">
          Chưa có file MP3 của bài {lesson} trên điện thoại này. Thêm file nghe của sách <b>một lần</b>, web sẽ tự xếp vào đúng bài.
        </p>
        <LinkButton href={`/giao-trinh/file-nghe?l=${level}`} className="w-full">
          <BrandIcon name="listen" size={26} /> Thêm file nghe HSK {level}
        </LinkButton>
      </div>
    );

  const groups = (["gt", "bt"] as const).map((b) => ({ b, list: tracks.filter((t) => t.book === b) })).filter((g) => g.list.length);
  return (
    <div className="flex flex-col gap-4">
      {groups.map((g) => (
        <div key={g.b}>
          <p className="mb-2 font-semibold text-brand-800">{BOOK_LABEL[g.b]}</p>
          <ul className="flex flex-col gap-2">
            {g.list.map((t) => (
              <li key={t.key}>
                <Track meta={t} />
              </li>
            ))}
          </ul>
        </div>
      ))}
      <Link href={`/giao-trinh/file-nghe?l=${level}`} className="text-sm text-brand-700 underline">
        Quản lý file nghe
      </Link>
    </div>
  );
}

function Track({ meta }: { meta: AudioMeta }) {
  const [url, setUrl] = useState<string | null>(null);
  const [rate, setRate] = useState(1);
  const ref = useRef<HTMLAudioElement>(null);

  useEffect(() => {
    return () => {
      if (url) URL.revokeObjectURL(url);
    };
  }, [url]);

  async function load() {
    const blob = await getAudioBlob(meta.key);
    if (!blob) return;
    const u = URL.createObjectURL(blob);
    setUrl(u);
    setTimeout(() => {
      if (ref.current) {
        ref.current.playbackRate = rate;
        void ref.current.play().catch(() => {});
      }
    }, 50);
  }

  const label = meta.lesson === 99 ? "Đề thi thử" : meta.track ? `Bài ${meta.lesson} – phần ${meta.track}` : `Bài ${meta.lesson}`;
  return (
    <div className="rounded-2xl border border-cream-dark bg-white p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="font-medium">{label}</span>
        <span className="text-xs text-muted">{meta.name}</span>
      </div>
      {url ? (
        <>
          <audio ref={ref} src={url} controls className="mt-2 w-full" />
          <div className="mt-2 flex gap-2">
            {[0.75, 1].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => {
                  setRate(r);
                  if (ref.current) ref.current.playbackRate = r;
                }}
                className={`min-h-[40px] flex-1 rounded-xl text-sm font-medium ${rate === r ? "bg-brand-600 text-white" : "bg-cream-dark"}`}
              >
                {r === 1 ? "Tốc độ thường" : "Chậm (0.75×)"}
              </button>
            ))}
          </div>
        </>
      ) : (
        <button type="button" onClick={() => void load()} className="mt-2 min-h-[48px] w-full rounded-xl bg-brand-600 font-semibold text-white">
          ▶ Nghe
        </button>
      )}
    </div>
  );
}
