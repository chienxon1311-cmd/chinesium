"use client";
// Luyện nghe theo bài HSK: đọc bằng giọng tiếng Trung của điện thoại, người học chọn đáp án.
import { useRef, useState } from "react";
import { buildListening, LISTENING_TYPES, type ListeningItem, type ListeningType } from "@/lib/hsk";
import { convertScript, toPinyin } from "@/lib/chinese";
import { getSynthesizer, RATE_VALUE } from "@/lib/speech";
import { addSentenceResult, rateWord, useAppState } from "@/lib/store";
import { Button, Notice } from "./ui";
import { SpeakerIcon } from "./Zh";

export function ListeningPractice({ level, lesson }: { level: number; lesson: number }) {
  const { settings } = useAppState();
  const [types, setTypes] = useState<ListeningType[]>(["word", "sentence", "qa", "dialogue"]);
  const [items, setItems] = useState<ListeningItem[] | null>(null);
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [playing, setPlaying] = useState(false);
  const playId = useRef(0);
  const synth = getSynthesizer();

  async function play(item: ListeningItem, slow = false) {
    synth.unlock();
    const my = ++playId.current;
    setPlaying(true);
    const rate = slow ? 0.5 : RATE_VALUE[settings.rate];
    for (const a of item.audio) {
      if (playId.current !== my) break;
      try {
        await synth.speak(a.zh, { rate, lang: "zh-CN", pitch: a.who === "B" ? 1.35 : a.who === "A" ? 0.85 : 1 });
      } catch {
        break;
      }
      if (item.audio.length > 1) await new Promise((r) => setTimeout(r, 350));
    }
    if (playId.current === my) setPlaying(false);
  }

  function start() {
    const list = buildListening(level, lesson, types, 10, Math.random);
    setItems(list);
    setIdx(0);
    setPicked(null);
    setScore(0);
    if (list[0]) void play(list[0]);
  }

  if (!items) {
    return (
      <div className="flex flex-col gap-3">
        <p className="text-base text-muted">Chọn dạng bài muốn luyện (mỗi lượt 10 câu):</p>
        {LISTENING_TYPES.map((t) => {
          const on = types.includes(t.type);
          return (
            <button
              key={t.type}
              type="button"
              aria-pressed={on}
              onClick={() => setTypes(on ? types.filter((x) => x !== t.type) : [...types, t.type])}
              className={`flex min-h-[64px] items-center gap-3 rounded-2xl border p-3 text-left ${
                on ? "border-brand-500 bg-brand-50" : "border-cream-dark bg-white"
              }`}
            >
              <span className={`flex h-7 w-7 items-center justify-center rounded-md border-2 ${on ? "border-brand-600 bg-brand-600 text-white" : "border-brand-200"}`}>
                {on ? "✓" : ""}
              </span>
              <span className="text-2xl" aria-hidden>
                {t.icon}
              </span>
              <span>
                <span className="block font-semibold">{t.titleVi}</span>
                <span className="block text-sm text-muted">{t.descVi}</span>
              </span>
            </button>
          );
        })}
        <Button className="mt-2 min-h-[60px] text-lg" disabled={!types.length} onClick={start}>
          🎧 Bắt đầu luyện nghe
        </Button>
        <p className="text-sm text-muted">Nên đeo tai nghe. Giọng đọc dùng giọng tiếng Trung có sẵn trên điện thoại.</p>
      </div>
    );
  }

  const item = items[idx];
  if (!item) {
    return (
      <div className="flex flex-col items-center gap-3 rounded-3xl bg-white p-8 text-center shadow-sm">
        <p className="text-5xl">🎧</p>
        <p className="text-xl font-semibold text-brand-800">
          Đúng {score}/{items.length} câu
        </p>
        <p className="text-base text-muted">{score >= items.length * 0.8 ? "Nghe rất tốt!" : "Nghe thêm vài lượt nữa sẽ quen tai hơn nhé."}</p>
        <Button className="w-full" onClick={start}>
          Luyện lượt mới
        </Button>
        <Button variant="ghost" className="w-full" onClick={() => setItems(null)}>
          Chọn dạng bài khác
        </Button>
      </div>
    );
  }

  const typeInfo = LISTENING_TYPES.find((t) => t.type === item.type)!;

  function choose(i: number) {
    if (picked !== null) return;
    setPicked(i);
    const ok = i === item.answer;
    if (ok) setScore((s) => s + 1);
    addSentenceResult({ exerciseId: `nghe:${level}-${lesson}:${item.id}`, correct: ok });
    if (item.wordId) rateWord(item.wordId, ok ? "remembered" : "forgot");
  }

  return (
    <div className="flex flex-col gap-3">
      <div className="flex items-center justify-between text-sm text-muted">
        <span>
          {typeInfo.icon} {typeInfo.titleVi}
        </span>
        <span>
          Câu {idx + 1}/{items.length}
        </span>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-cream-dark">
        <div className="h-full bg-brand-500" style={{ width: `${(idx / items.length) * 100}%` }} />
      </div>

      <div className="flex items-center justify-center gap-3 rounded-3xl bg-white p-5 shadow-sm">
        <button
          type="button"
          onClick={() => void play(item)}
          className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg active:scale-95 ${playing ? "listening-ring bg-brand-500" : "bg-brand-600"}`}
          aria-label="Nghe"
        >
          <SpeakerIcon size={44} active={playing} />
        </button>
        <button
          type="button"
          onClick={() => void play(item, true)}
          className="min-h-[52px] rounded-2xl border border-brand-200 px-4 font-semibold text-brand-700"
        >
          🐢 Nghe chậm
        </button>
      </div>

      <p className="text-lg font-semibold text-brand-800">{item.promptVi}</p>
      <div className="flex flex-col gap-2">
        {item.options.map((o, i) => {
          const state = picked === null ? "" : i === item.answer ? "correct" : i === picked ? "wrong" : "dim";
          return (
            <button
              key={i}
              type="button"
              onClick={() => choose(i)}
              className={`min-h-[60px] rounded-2xl border px-4 py-2 text-left shadow-sm ${
                state === "correct"
                  ? "border-brand-600 bg-brand-50"
                  : state === "wrong"
                    ? "border-danger-600 bg-danger-50"
                    : state === "dim"
                      ? "border-cream-dark bg-white opacity-60"
                      : "border-brand-200 bg-white active:bg-brand-50"
              }`}
            >
              {o.isZh ? (
                <>
                  <span className="han block text-2xl">{convertScript(o.text, settings.script)}</span>
                  {picked !== null && <span className="pinyin block text-sm">{toPinyin(o.text)}</span>}
                </>
              ) : (
                <span className="text-lg">{o.text}</span>
              )}
            </button>
          );
        })}
      </div>

      {picked !== null && (
        <>
          <Notice tone={picked === item.answer ? "success" : "error"}>
            {picked === item.answer ? "✓ Chính xác!" : "✗ Chưa đúng. Nghe lại và xem lời bên dưới nhé."}
          </Notice>
          <div className="rounded-2xl bg-white p-4 shadow-sm">
            <p className="mb-1 text-sm text-muted">Lời bạn vừa nghe:</p>
            {item.reveal.map((r, i) => (
              <div key={i} className="mb-2 last:mb-0">
                <p className="han text-xl">
                  {r.who && <span className="mr-2 text-sm font-semibold text-brand-600">{r.who}:</span>}
                  {convertScript(r.zh, settings.script)}
                </p>
                <p className="pinyin text-sm">{toPinyin(r.zh)}</p>
                {r.vi && <p className="text-sm text-muted">{r.vi}</p>}
              </div>
            ))}
          </div>
          <Button
            className="min-h-[60px] text-lg"
            onClick={() => {
              const next = idx + 1;
              setIdx(next);
              setPicked(null);
              if (items[next]) void play(items[next]);
            }}
          >
            {idx + 1 < items.length ? "Câu tiếp theo →" : "Xem kết quả"}
          </Button>
        </>
      )}
    </div>
  );
}
