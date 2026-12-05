"use client";
// Chạy một bài luyện đặt câu. Bài có đáp án cố định chấm ngay trên máy;
// bài dịch / tự đặt câu / nói thì nếu khác đáp án mẫu sẽ nhờ AI phân tích.
import { useRef, useState } from "react";
import type { Exercise, FillEx, ReorderEx, StructureEx } from "@/data/exercises";
import { ApiClientError, checkSentence } from "@/lib/api-client";
import { convertScript, normalizeZh, toPinyin } from "@/lib/chinese";
import { getRecognizer, getSynthesizer } from "@/lib/speech";
import { addMistake, addSentenceResult, useAppState } from "@/lib/store";
import type { SentenceCheckResponse } from "@/lib/tutor-contract";
import { MicIcon } from "./BottomNav";
import { Button, Notice, Spinner } from "./ui";
import { ZhBlock } from "./Zh";

interface Outcome {
  correct: boolean | null; // null = chưa chấm được (AI lỗi)
  learner?: string;
  ai?: SentenceCheckResponse;
  aiError?: string;
}

export function ExerciseRunner({ ex, onNext }: { ex: Exercise; onNext: () => void }) {
  const [outcome, setOutcome] = useState<Outcome | null>(null);
  const [checking, setChecking] = useState(false);

  function finish(o: Outcome) {
    setOutcome(o);
    if (o.correct !== null) addSentenceResult({ exerciseId: ex.id, correct: o.correct, at: Date.now() });
    if (o.correct === false && o.ai && o.learner && o.ai.correctedZh && o.ai.category !== "E") {
      addMistake({
        source: "sentence",
        category: o.ai.category,
        original: o.learner,
        correctedZh: o.ai.correctedZh,
        explanationVi: o.ai.explanationVi,
        topicId: ex.topic,
      });
    }
  }

  function matchesAnswer(text: string) {
    const n = normalizeZh(text);
    return [ex.answerZh, ...(ex.acceptZh ?? [])].some((a) => normalizeZh(a) === n);
  }

  async function checkFree(text: string, spoken: boolean) {
    if (matchesAnswer(text)) {
      finish({ correct: true, learner: text });
      return;
    }
    setChecking(true);
    try {
      const ai = await checkSentence({
        taskVi: ex.type === "translate" ? `Dịch sang tiếng Trung: “${ex.promptVi}”` : ex.promptVi,
        targetZh: ex.type === "make" ? ex.targetZh : undefined,
        referenceZh: ex.answerZh,
        learnerZh: text,
        spoken,
      });
      finish({ correct: ai.correct, learner: text, ai });
    } catch (e) {
      finish({
        correct: null,
        learner: text,
        aiError: e instanceof ApiClientError ? e.messageVi : "Chưa nhờ AI chấm được.",
      });
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="rounded-3xl bg-white p-5 shadow-sm">
        <p className="text-sm text-muted">Đề bài</p>
        <p className="text-xl font-semibold text-brand-800">{ex.promptVi}</p>
        {ex.hintWords && ex.hintWords.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {ex.hintWords.map((h) => (
              <span key={h.zh} className="rounded-xl bg-gold-100 px-3 py-1">
                <span className="han text-lg">{h.zh}</span> <span className="pinyin text-sm">{toPinyin(h.zh)}</span>{" "}
                <span className="text-sm text-muted">{h.vi}</span>
              </span>
            ))}
          </div>
        )}
      </div>

      {!outcome && (
        <>
          {ex.type === "reorder" && (
            <Reorder ex={ex} onCheck={(text) => finish({ correct: matchesAnswer(text), learner: text })} />
          )}
          {ex.type === "fill" && (
            <Choice
              ex={ex}
              options={ex.options}
              sentence={ex.sentence}
              onPick={(o) => finish({ correct: o === ex.answerZh, learner: o })}
            />
          )}
          {ex.type === "structure" && (
            <Choice ex={ex} options={ex.options} onPick={(o) => finish({ correct: o === ex.answerZh, learner: o })} />
          )}
          {(ex.type === "translate" || ex.type === "make") && (
            <FreeText
              placeholder={ex.type === "make" ? `Đặt câu có từ ${ex.targetZh}…` : "Gõ câu tiếng Trung…"}
              checking={checking}
              onSubmit={(t) => void checkFree(t, false)}
            />
          )}
          {ex.type === "speak" && <Speak checking={checking} onResult={(t, typed) => void checkFree(t, !typed)} />}
        </>
      )}

      {outcome && <Result ex={ex} outcome={outcome} />}
      {outcome && (
        <Button className="min-h-[60px] text-lg" onClick={onNext}>
          Bài tiếp theo →
        </Button>
      )}
    </div>
  );
}

/* ---------- Sắp xếp ---------- */
function seededShuffle<T>(arr: T[], seed: string): T[] {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    h = (h * 1103515245 + 12345) >>> 0;
    const j = h % (i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  // tránh trường hợp xáo trùng đúng thứ tự
  if (a.join("") === arr.join("") && a.length > 1) [a[0], a[1]] = [a[1], a[0]];
  return a;
}

function Reorder({ ex, onCheck }: { ex: ReorderEx; onCheck: (text: string) => void }) {
  const { settings } = useAppState();
  const [pool] = useState(() =>
    seededShuffle(
      ex.tokens.map((t, i) => ({ t, i })),
      ex.id,
    ),
  );
  const [picked, setPicked] = useState<number[]>([]);
  const text = picked.map((i) => ex.tokens[i]).join("");
  return (
    <div className="flex flex-col gap-3">
      <div className="flex min-h-[76px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-brand-200 bg-white p-3">
        {picked.length === 0 && <span className="text-base text-muted">Chạm các mảnh bên dưới theo thứ tự…</span>}
        {picked.map((i) => (
          <button
            key={i}
            type="button"
            onClick={() => setPicked((p) => p.filter((x) => x !== i))}
            className="han min-h-[52px] rounded-xl bg-brand-600 px-4 text-2xl text-white"
          >
            {convertScript(ex.tokens[i], settings.script)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2">
        {pool.map(({ t, i }) => (
          <button
            key={i}
            type="button"
            disabled={picked.includes(i)}
            onClick={() => setPicked((p) => [...p, i])}
            className="han min-h-[56px] rounded-xl border border-brand-200 bg-white px-4 text-2xl shadow-sm disabled:opacity-25"
          >
            {convertScript(t, settings.script)}
          </button>
        ))}
      </div>
      <Button disabled={picked.length !== ex.tokens.length} onClick={() => onCheck(text)}>
        Kiểm tra
      </Button>
    </div>
  );
}

/* ---------- Chọn đáp án ---------- */
function Choice({
  options,
  sentence,
  onPick,
}: {
  ex: FillEx | StructureEx;
  options: string[];
  sentence?: string;
  onPick: (o: string) => void;
}) {
  const { settings } = useAppState();
  return (
    <div className="flex flex-col gap-3">
      {sentence && (
        <p className="han rounded-2xl bg-white p-4 text-center text-3xl shadow-sm">{convertScript(sentence, settings.script)}</p>
      )}
      {options.map((o) => (
        <button
          key={o}
          type="button"
          onClick={() => onPick(o)}
          className="han min-h-[64px] rounded-2xl border border-brand-200 bg-white px-4 text-left text-2xl shadow-sm active:bg-brand-50"
        >
          {convertScript(o, settings.script)}
        </button>
      ))}
    </div>
  );
}

/* ---------- Gõ câu ---------- */
function FreeText({
  placeholder,
  checking,
  onSubmit,
}: {
  placeholder: string;
  checking: boolean;
  onSubmit: (t: string) => void;
}) {
  const [text, setText] = useState("");
  return (
    <form
      className="flex flex-col gap-3"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onSubmit(text.trim());
      }}
    >
      <textarea
        value={text}
        onChange={(e) => setText(e.target.value)}
        rows={3}
        lang="zh"
        placeholder={placeholder}
        className="han w-full rounded-2xl border border-brand-200 bg-white px-4 py-3 text-2xl outline-none focus:border-brand-500"
      />
      <p className="text-sm text-muted">
        Mẹo: trên iPhone, thêm bàn phím “Tiếng Trung giản thể – Bính âm” hoặc “Viết tay” trong Cài đặt → Cài đặt chung → Bàn phím.
      </p>
      <Button type="submit" disabled={!text.trim() || checking}>
        {checking ? (
          <>
            <Spinner /> AI đang chấm…
          </>
        ) : (
          "Kiểm tra"
        )}
      </Button>
    </form>
  );
}

/* ---------- Nói câu ---------- */
function Speak({ checking, onResult }: { checking: boolean; onResult: (t: string, typed: boolean) => void }) {
  const rec = getRecognizer();
  const [state, setState] = useState<"idle" | "listening">("idle");
  const [partial, setPartial] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const [typing, setTyping] = useState(!rec.isSupported());
  const done = useRef(false);

  if (typing) return <FreeText placeholder="Gõ câu tiếng Trung…" checking={checking} onSubmit={(t) => onResult(t, true)} />;

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="min-h-[3rem] w-full rounded-2xl bg-white p-3 text-center shadow-sm">
        <span className="han text-2xl">{partial || (state === "listening" ? "…" : "")}</span>
      </div>
      {err && <Notice tone="error">{err}</Notice>}
      <button
        type="button"
        disabled={checking}
        onClick={() => {
          if (state === "listening") {
            rec.stop();
            return;
          }
          getSynthesizer().cancel();
          setErr(null);
          setPartial("");
          done.current = false;
          setState("listening");
          rec.start("zh-CN", {
            onPartial: setPartial,
            onResult: (r) => {
              setState("idle");
              setPartial(r.text);
              if (!done.current) {
                done.current = true;
                onResult(r.text, false);
              }
            },
            onError: (code) => {
              setState("idle");
              if (code === "no-speech") setErr("Chưa nghe thấy tiếng. Chạm micro và nói lại nhé.");
              else if (code === "not-allowed")
                setErr("Chưa có quyền dùng micro. Hãy cho phép micro trong Cài đặt → Safari → Micro.");
              else if (code !== "aborted") setErr("Có lỗi khi nghe. Hãy thử lại hoặc gõ chữ.");
            },
          });
        }}
        className={`flex h-24 w-24 items-center justify-center rounded-full text-white shadow-lg ${
          state === "listening" ? "listening-ring bg-danger-600" : "bg-brand-600"
        } disabled:bg-brand-200`}
        aria-label={state === "listening" ? "Nói xong" : "Bắt đầu nói"}
      >
        {checking ? (
          <Spinner />
        ) : state === "listening" ? (
          <span className="h-7 w-7 rounded-md bg-white" />
        ) : (
          <MicIcon size={44} />
        )}
      </button>
      <p className="text-base text-brand-700">
        {checking ? "AI đang chấm…" : state === "listening" ? "Đang nghe… chạm để dừng" : "Chạm để nói"}
      </p>
      <button type="button" onClick={() => setTyping(true)} className="min-h-[44px] text-base text-brand-700 underline">
        Gõ chữ thay vì nói
      </button>
    </div>
  );
}

/* ---------- Kết quả ---------- */
function Result({ ex, outcome }: { ex: Exercise; outcome: Outcome }) {
  const { settings } = useAppState();
  const { correct, ai, aiError, learner } = outcome;
  return (
    <div className="flex flex-col gap-3">
      {correct === true && (
        <Notice tone="success">
          ✓ <b>Chính xác!</b> {ai?.explanationVi ?? "Làm tốt lắm!"}
        </Notice>
      )}
      {correct === false && (
        <Notice tone="error">
          ✗ <b>Chưa đúng.</b> {ai?.explanationVi ?? "Xem đáp án và giải thích bên dưới nhé."}
        </Notice>
      )}
      {correct === null && <Notice tone="warn">{aiError} Hãy tự so sánh câu của bạn với đáp án mẫu.</Notice>}

      {learner && (
        <div className="rounded-2xl bg-white p-4 shadow-sm">
          <p className="text-sm text-muted">Câu của bạn</p>
          <p className="han text-2xl">{convertScript(learner, settings.script)}</p>
          {ai?.learnerMeaningVi && <p className="text-base text-muted">Nghĩa: {ai.learnerMeaningVi}</p>}
          {ai && !ai.correct && ai.correctedZh && (
            <div className="mt-3 border-t border-cream-dark pt-3">
              <p className="text-sm font-semibold text-brand-700">Sửa lại:</p>
              <ZhBlock zh={ai.correctedZh} size="md" showPinyin showVi={false} />
            </div>
          )}
        </div>
      )}

      <div className="rounded-2xl bg-white p-4 shadow-sm">
        <p className="text-sm font-semibold text-brand-700">{ex.type === "make" ? "Câu mẫu tham khảo" : "Đáp án đúng"}</p>
        <ZhBlock
          zh={ex.type === "fill" ? ex.sentence.replace("＿＿", ex.answerZh) : ex.answerZh}
          vi={ex.answerVi}
          size="md"
          showPinyin
          showVi
        />
        {ai?.betterZh && normalizeZh(ai.betterZh) !== normalizeZh(ex.answerZh) && (
          <div className="mt-3 border-t border-cream-dark pt-3">
            <p className="text-sm text-muted">Một cách nói khác:</p>
            <ZhBlock zh={ai.betterZh} vi={ai.betterVi} size="sm" showPinyin showVi />
          </div>
        )}
      </div>

      <div className="rounded-2xl bg-cream-dark/60 p-4">
        <p className="text-sm font-semibold text-brand-800">📘 Giải thích ngữ pháp</p>
        <p className="text-base">{ex.grammarVi}</p>
      </div>
    </div>
  );
}
