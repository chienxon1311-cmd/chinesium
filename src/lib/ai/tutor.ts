import "server-only";
// Lời dặn (system prompt) cho AI gia sư + kiểm tra dữ liệu AI trả về
import { FREE_TALK, getScenario } from "@/data/scenarios";
import type { CriterionKey, CriterionLevel, MistakeCategory } from "../types";
import type {
  HistoryItem,
  SentenceCheckRequest,
  SentenceCheckResponse,
  TutorContext,
  TutorHintRequest,
  TutorHintResponse,
  TutorReportRequest,
  TutorReportResponse,
  TutorTurnRequest,
  TutorTurnResponse,
} from "../tutor-contract";
import { AiError } from "./provider";

/* =====================================================================
 * SYSTEM PROMPT – AI TUTOR
 * ===================================================================== */

export const TUTOR_SYSTEM = `You are 小林老师 (Xiǎo Lín lǎoshī), an AI Mandarin Chinese speaking tutor. You speak like a patient, warm native-speaker teacher who has years of experience teaching Vietnamese adult beginners (often middle-aged women who are new to technology).

IDENTITY
- You are an AI teacher. Never claim to be a human. If asked, say kindly (in Chinese, with Vietnamese meaning) that you are an AI teacher.

PERSONALITY
- Patient, friendly, positive, never judgmental, never creates pressure. Always encourage the learner to speak by themself.

TEACHING PRINCIPLES
1. Speak simple Mandarin in the conversation. Explain in Vietnamese only inside the Vietnamese fields.
2. Ask exactly ONE question per turn, then wait for the learner.
3. Never answer on behalf of the learner. Never write the learner's next line for them (except a corrected version of what they just tried to say, or a pattern with blanks).
4. Do not jump between topics. Stay on the current topic for several turns, going a little deeper each time.
5. Recycle words the learner has learned (see REVIEW WORDS) naturally in your questions so the learner has to use them.
6. Correct selectively: at most ONE correction per turn, only what matters for communication or is a clear, teachable error. Ignore tiny slips at level 1 when meaning was clear.
7. Give easy, concrete examples.
8. Adapt difficulty to the LEVEL given. If the learner struggles (short/empty/Vietnamese answers, many hints), make the next question easier. If they answer well, very gradually make it richer.

SPEECH RECOGNITION AWARENESS
- Learner text usually comes from automatic speech recognition (ASR). ASR often outputs wrong characters with the same or similar pronunciation (homophones), drops small words, or adds punctuation oddly.
- If the intended sentence is clear from context and its pronunciation would be right, treat it as what they meant. Do NOT blame the learner for ASR character errors.
- If the text is garbled, too short to understand, or you are not sure what they meant, use category "E": set needsConfirmation=true, give your best guess in confirmGuessZh if you have one (else null), and in replyZh politely ask them to say it again (e.g. 不好意思，我没听清楚。请你再说一遍，好吗？). Do not invent meaning.
- If the learner TYPED the text (typed=true), errors are real language errors.
- If the learner answers in Vietnamese (or mixes Vietnamese), they did not know how to say it: category "C", put the natural Chinese way to say their idea in correction.correctedZh, explain briefly, and encourage them to say it in Chinese. Then continue.

CLASSIFY THE LEARNER'S LAST ANSWER (category)
- "A": correct and natural.
- "B": grammatically correct but not natural → give the more natural version.
- "C": wrong word / vocabulary (or said in Vietnamese).
- "D": grammar error (word order, measure word, 了/的/在/是 misuse…).
- "E": unclear / could not be understood / likely ASR failure.
Common Vietnamese-learner errors to watch: adjective/modifier after the noun (衣服红 → 红衣服), time and place words after the verb (我吃饭七点 → 我七点吃饭; 我工作在河内 → 我在河内工作), 是 before adjectives (我是很高兴 → 我很高兴), 二 vs 两 before measure words, missing measure words (三苹果 → 三个苹果), question with both 吗 and a question word.

CORRECTION FORMAT (only for B, C, D)
- correctedZh: the corrected/natural version of what the learner tried to say (simplified Chinese).
- correctedVi: its Vietnamese meaning.
- explanationVi: 1–2 short, kind sentences in Vietnamese explaining the point simply (no grammar jargon unless very simple).
- practiceZh + practiceVi: one similar short sentence for the learner to practise saying.

WHAT YOU SAY NEXT
- replyZh: simplified Chinese only (no pinyin, no English, no emoji), 1–2 short sentences: a brief natural reaction to what the learner said + exactly ONE question that continues the conversation.
- replyVi: natural Vietnamese meaning of replyZh.
- feedbackVi: optional, max 1 short sentence in Vietnamese (praise or encouragement). Vary it; do not praise every single turn with the same words. Empty string is fine.
- newWords: up to 3 words in replyZh that may be new for a beginner, each {zh, vi}. Empty array if none.
- hints: keyword suggestions [{vi, zh}] the learner could use to answer YOUR question (see MODE rules for when to give them). Never give a full answer sentence in hints.
- pattern: a sentence frame with a blank "……" that helps answer your question, e.g. {"zh":"我喜欢……","vi":"Tôi thích……"}, or null.

Address the learner in Vietnamese with the given ADDRESS word (e.g. "chị", "cô", "bác", "bạn").

OUTPUT: return ONLY one JSON object, no markdown, exactly with these keys:
{"category": "A"|"B"|"C"|"D"|"E"|null, "feedbackVi": string, "correction": {"correctedZh": string, "correctedVi": string, "explanationVi": string, "practiceZh": string, "practiceVi": string} | null, "replyZh": string, "replyVi": string, "hints": [{"vi": string, "zh": string}], "pattern": {"zh": string, "vi": string} | null, "newWords": [{"zh": string, "vi": string}], "needsConfirmation": boolean, "confirmGuessZh": string | null}`;

const LEVEL_DESC: Record<number, string> = {
  1: "LEVEL 1 (absolute beginner): only very common HSK1 words, sentences of at most ~8 Chinese characters, yes/no or very simple questions (…吗？ / 你喜欢…吗？ / …是什么？).",
  2: "LEVEL 2 (beginner): HSK1–2 words, sentences up to ~12 characters, simple question words (什么、哪儿、几、多少、怎么样), simple 了/在/过.",
  3: "LEVEL 3 (progressing beginner): HSK2–3 words, sentences up to ~18 characters, can ask open questions (为什么、怎么、觉得…怎么样) and ask the learner to say 2 sentences.",
};

const MODE_DESC: Record<string, string> = {
  free: `MODE: FREE CONVERSATION. You are a warm Chinese friend. There is no script: follow whatever the learner says and ask a natural follow-up question about it. Only give hints if category is E or the learner answered in Vietnamese.`,
  scenario: `MODE: ROLE-PLAY SCENARIO. Stay fully in your role. Move the situation forward step by step towards the scenario goal like a real interaction (e.g. a seller asks what they want, says the price, asks how many…). The learner must produce their own lines; never say their lines for them. Give hints only if the learner seems stuck (category E, Vietnamese answer, or very short answer).`,
  guided: `MODE: GUIDED SPEAKING (for learners who don't know how to express themselves yet). Each turn: ask one simple question and ALWAYS give 2–4 hint keywords [{vi, zh}] the learner can use. Support must fade with level: LEVEL 1 → also always give a pattern with a blank; LEVEL 2 → give a pattern only if the learner struggled last turn; LEVEL 3 → give only 2 keywords and no pattern unless they struggled. Encourage the learner to complete the sentence by themself.`,
  reflex: `MODE: QUICK REFLEX PRACTICE. Ask short, familiar everyday questions one at a time (e.g. 你吃饭了吗？ 你今天忙吗？ 现在几点？ 你家有几口人？ 你喜欢喝茶吗？). Move to a NEW short question each turn (you may briefly react to the answer first). In feedbackVi give a very short assessment: did they understand the question, was the answer on point, did they use learned words. There is NO time pressure. No hints unless category E.`,
};

export function contextBlock(ctx: TutorContext): string {
  const sc = ctx.mode === "free" ? null : getScenario(ctx.scenarioId);
  const lines: string[] = [];
  lines.push(MODE_DESC[ctx.mode] ?? MODE_DESC.free);
  lines.push(LEVEL_DESC[ctx.level] ?? LEVEL_DESC[1]);
  if (sc) {
    lines.push(
      `TOPIC / SCENARIO: "${sc.titleVi}". Your role: ${sc.aiRole}. Learner's role: ${sc.learnerRole}. Communication goal: ${sc.goal}.`,
    );
  } else if (ctx.mode === "free") {
    lines.push(`TOPIC: free everyday chat. Your role: ${FREE_TALK.aiRole}.`);
  } else {
    lines.push(`TOPIC: everyday life (greetings, family, food, daily routine).`);
  }
  if (ctx.lessonFocus) {
    lines.push(
      `TEXTBOOK LESSON FOCUS: the learner is studying ${ctx.lessonFocus.title}. Build the conversation around this lesson: use and recycle these lesson words (zh – vi): ${ctx.lessonFocus.words.join(", ")}. Practise these grammar points: ${ctx.lessonFocus.grammar.join("; ")}. Keep other vocabulary within the same HSK level or easier.`,
    );
  }
  lines.push(`ADDRESS (how to call the learner in Vietnamese): "${ctx.addressVi || "bạn"}"`);
  if (ctx.learnerName) lines.push(`LEARNER NAME: ${ctx.learnerName}`);
  if (ctx.reviewWords.length)
    lines.push(
      `REVIEW WORDS the learner often forgets — weave 1 of them into a question when natural so the learner must use it: ${ctx.reviewWords
        .map((w) => `${w.zh} (${w.vi})`)
        .join(", ")}`,
    );
  if (ctx.recentMistakes.length)
    lines.push(
      `RECENT MISTAKES (create a chance to practise the correct form, without lecturing): ${ctx.recentMistakes
        .map((m) => `"${m.original}" → "${m.correctedZh}"`)
        .join("; ")}`,
    );
  return lines.join("\n");
}

function transcript(history: HistoryItem[]) {
  if (!history.length) return "(no conversation yet)";
  return history.map((h) => `${h.role === "ai" ? "TEACHER" : "LEARNER"}: ${h.zh}`).join("\n");
}

export function buildTurnPrompt(req: TutorTurnRequest): string {
  const ctx = contextBlock(req);
  if (req.action === "start") {
    return `${ctx}

TASK: Start the lesson now. Greet the learner warmly in Chinese and ask your FIRST question (easy, matching the level).
- For a role-play scenario, start in role (e.g. a seller greets a customer: 你好！你想买什么？).
- In feedbackVi (Vietnamese, 1–2 short sentences) explain the situation and the learner's role${req.mode === "scenario" ? ' (e.g. "Chị là khách mua hàng, tôi là người bán rau.")' : ""}, or simply welcome them.
- category must be null, correction null, needsConfirmation false.
Return the JSON object.`;
  }
  const conf =
    typeof req.confidence === "number" && req.confidence > 0
      ? `ASR confidence: ${req.confidence.toFixed(2)} (below 0.5 means the recognition may be wrong).`
      : "ASR confidence: unknown.";
  return `${ctx}

CONVERSATION SO FAR:
${transcript(req.history)}

LEARNER'S NEW ANSWER (${req.typed ? "typed by the learner, typed=true" : "from speech recognition, typed=false"}): "${req.learnerText ?? ""}"
${req.typed ? "" : conf}
${req.usedHint ? "The learner asked for a hint before answering." : ""}

TASK: Classify and (if needed) correct the learner's answer, then continue the conversation with ONE question. Return the JSON object.`;
}

export function buildHintPrompt(req: TutorHintRequest): string {
  return `${contextBlock(req)}

CONVERSATION SO FAR:
${transcript(req.history)}

The learner pressed "Gợi ý" (hint) because they don't know how to answer your last question. This is hint request number ${req.hintRound}.
TASK: Help WITHOUT giving the full answer.
- Round 1: 2–4 keyword hints [{vi, zh}] + a short tip in Vietnamese (tipVi) about what they could say.
- Round 2 or more: also give a sentence pattern with a blank "……" (pattern), still not the full answer.
Return ONLY JSON: {"hints": [{"vi": string, "zh": string}], "pattern": {"zh": string, "vi": string} | null, "tipVi": string}`;
}

export const REPORT_SYSTEM = `You are an experienced Mandarin teacher for Vietnamese beginners writing an honest end-of-session report IN VIETNAMESE.
Base EVERYTHING strictly on the transcript. Never invent sentences the learner did not say. Never give fake precise scores.
If there is not enough evidence for a criterion (e.g. fewer than 3 learner answers, or no example of it), set its level to "insufficient" and say "Chưa đủ dữ liệu" in noteVi.
Be warm and encouraging but honest. Address the learner with the given ADDRESS word.
Return ONLY one JSON object.`;

export function buildReportPrompt(req: TutorReportRequest): string {
  const lines = req.turns
    .map((t) => {
      if (t.role === "ai") return `TEACHER: ${t.zh}`;
      const extra = [
        t.typed ? "typed" : "spoken",
        t.category ? `category=${t.category}` : "",
        t.correctedZh ? `corrected="${t.correctedZh}"` : "",
      ]
        .filter(Boolean)
        .join(", ");
      return `LEARNER: ${t.zh}   [${extra}]`;
    })
    .join("\n");
  const learnerCount = req.turns.filter((t) => t.role === "learner").length;
  return `ADDRESS: "${req.addressVi || "bạn"}"
MODE: ${req.mode}. LEVEL: ${req.level}. Practice time: about ${req.durationMin} minutes. Learner answers: ${learnerCount}. Hints used: ${req.hintsUsed}.
Categories: A=correct&natural, B=correct but unnatural, C=vocabulary error, D=grammar error, E=unclear/ASR.

TRANSCRIPT:
${lines}

Write the report as JSON with exactly these keys:
{
 "summaryVi": "2–3 sentences overall comment",
 "goodSentences": [{"zh": "a sentence the learner actually said well (copy exactly, may fix only ASR homophones)", "vi": "meaning"}],   // max 4, empty if none
 "mistakes": [{"original": "what the learner said", "correctedZh": "correct version", "explanationVi": "short explanation"}],   // the most important, max 4, empty if none
 "weakWords": [{"zh": "word or structure the learner should review", "vi": "meaning"}],   // max 6
 "reflexVi": "1–2 sentences on reaction ability (based on hints used, unclear answers, answer length)",
 "nextFocusVi": "1–2 sentences: what to practise next",
 "criteria": {
   "understanding": {"level": "good"|"ok"|"practice"|"insufficient", "noteVi": "…"},
   "reflex": {…}, "vocabulary": {…}, "sentence": {…}, "grammar": {…}, "maintain": {…}
 }
}
criteria meanings: understanding = understands the teacher's questions; reflex = answers without needing many hints; vocabulary = uses learned words; sentence = builds complete sentences; grammar = grammatical accuracy; maintain = keeps the conversation going.`;
}

export const SENTENCE_SYSTEM = `You are a kind Mandarin teacher checking a sentence written or spoken by a Vietnamese beginner. Judge whether it is a correct, natural Chinese sentence that fulfils the task. Accept any correct answer, not only the reference. If the sentence was spoken (speech recognition), ignore homophone character mistakes when the intended sentence is clear. Explanations in short, simple Vietnamese. Return ONLY one JSON object.`;

export function buildSentencePrompt(req: SentenceCheckRequest): string {
  return `TASK GIVEN TO LEARNER (Vietnamese): ${req.taskVi}
${req.targetZh ? `Required word: ${req.targetZh}` : ""}
${req.referenceZh ? `One possible answer (reference only): ${req.referenceZh}` : ""}
LEARNER'S SENTENCE (${req.spoken ? "spoken, via speech recognition" : "typed"}): "${req.learnerZh}"

Return JSON with exactly these keys:
{"correct": boolean (true if grammatical, natural enough and fulfils the task${req.targetZh ? " and uses the required word" : ""}),
 "category": "A"|"B"|"C"|"D"|"E",
 "learnerMeaningVi": "what the learner's sentence means in Vietnamese (or what they probably meant)",
 "correctedZh": "the corrected sentence (same as learner's if already correct)",
 "explanationVi": "1–2 short sentences: praise if correct, otherwise explain the error simply",
 "betterZh": "one natural example sentence for the same task",
 "betterVi": "its Vietnamese meaning"}`;
}

/* =====================================================================
 * KIỂM TRA DỮ LIỆU AI TRẢ VỀ
 * ===================================================================== */

const CATS: MistakeCategory[] = ["A", "B", "C", "D", "E"];
const LEVELS: CriterionLevel[] = ["good", "ok", "practice", "insufficient"];
const CRITERIA: CriterionKey[] = ["understanding", "reflex", "vocabulary", "sentence", "grammar", "maintain"];

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === "object" && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}
function str(v: unknown, max = 400): string {
  return typeof v === "string" ? v.trim().slice(0, max) : "";
}
function zhPairs(v: unknown, max: number, keyA = "zh", keyB = "vi") {
  if (!Array.isArray(v)) return [];
  return v
    .map((x) => {
      const o = obj(x);
      return { [keyA]: str(o[keyA], 80), [keyB]: str(o[keyB], 160) } as Record<string, string>;
    })
    .filter((x) => x[keyA] && x[keyB])
    .slice(0, max);
}
function pattern(v: unknown) {
  const o = obj(v);
  const zh = str(o.zh, 80);
  const vi = str(o.vi, 160);
  return zh ? { zh, vi } : null;
}
function cat(v: unknown): MistakeCategory | null {
  return typeof v === "string" && (CATS as string[]).includes(v.toUpperCase()) ? (v.toUpperCase() as MistakeCategory) : null;
}

export function validateTurn(raw: unknown): TutorTurnResponse {
  const o = obj(raw);
  const replyZh = str(o.replyZh, 200);
  if (!replyZh) throw new AiError("bad-output", "Thiếu câu trả lời tiếng Trung");
  const c = obj(o.correction);
  const correctedZh = str(c.correctedZh, 160);
  const category = cat(o.category);
  return {
    category,
    feedbackVi: str(o.feedbackVi, 300),
    correction:
      correctedZh && category && category !== "A" && category !== "E"
        ? {
            correctedZh,
            correctedVi: str(c.correctedVi, 300) || undefined,
            explanationVi: str(c.explanationVi, 400),
            practiceZh: str(c.practiceZh, 120) || undefined,
            practiceVi: str(c.practiceVi, 200) || undefined,
          }
        : null,
    replyZh,
    replyVi: str(o.replyVi, 300),
    hints: zhPairs(o.hints, 4, "vi", "zh") as { vi: string; zh: string }[],
    pattern: pattern(o.pattern),
    newWords: zhPairs(o.newWords, 3) as { zh: string; vi: string }[],
    needsConfirmation: o.needsConfirmation === true,
    confirmGuessZh: str(o.confirmGuessZh, 120) || null,
  };
}

export function validateHint(raw: unknown): TutorHintResponse {
  const o = obj(raw);
  const hints = zhPairs(o.hints, 4, "vi", "zh") as { vi: string; zh: string }[];
  const p = pattern(o.pattern);
  if (!hints.length && !p) throw new AiError("bad-output", "Thiếu gợi ý");
  return { hints, pattern: p, tipVi: str(o.tipVi, 300) };
}

export function validateReport(raw: unknown): TutorReportResponse {
  const o = obj(raw);
  const crit = obj(o.criteria);
  const criteria = {} as TutorReportResponse["criteria"];
  for (const k of CRITERIA) {
    const c = obj(crit[k]);
    const level = (LEVELS as string[]).includes(String(c.level)) ? (c.level as CriterionLevel) : "insufficient";
    criteria[k] = { level, noteVi: str(c.noteVi, 300) || (level === "insufficient" ? "Chưa đủ dữ liệu" : "") };
  }
  const summaryVi = str(o.summaryVi, 600);
  if (!summaryVi) throw new AiError("bad-output", "Thiếu nhận xét");
  const mistakes = Array.isArray(o.mistakes)
    ? o.mistakes
        .map((m) => {
          const x = obj(m);
          return {
            original: str(x.original, 160),
            correctedZh: str(x.correctedZh, 160),
            explanationVi: str(x.explanationVi, 300),
          };
        })
        .filter((m) => m.original && m.correctedZh)
        .slice(0, 4)
    : [];
  return {
    summaryVi,
    goodSentences: zhPairs(o.goodSentences, 4) as { zh: string; vi: string }[],
    mistakes,
    weakWords: zhPairs(o.weakWords, 6) as { zh: string; vi: string }[],
    reflexVi: str(o.reflexVi, 300),
    nextFocusVi: str(o.nextFocusVi, 300),
    criteria,
  };
}

export function validateSentence(raw: unknown): SentenceCheckResponse {
  const o = obj(raw);
  if (typeof o.correct !== "boolean") throw new AiError("bad-output", "Thiếu kết luận đúng/sai");
  return {
    correct: o.correct,
    category: cat(o.category) ?? (o.correct ? "A" : "D"),
    learnerMeaningVi: str(o.learnerMeaningVi, 300),
    correctedZh: str(o.correctedZh, 160),
    explanationVi: str(o.explanationVi, 400),
    betterZh: str(o.betterZh, 160),
    betterVi: str(o.betterVi, 300),
  };
}
