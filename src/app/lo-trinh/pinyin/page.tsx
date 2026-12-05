"use client";
import { useRouter } from "next/navigation";
import { Button, Card, PageTitle } from "@/components/ui";
import { SpeakerButton } from "@/components/Zh";
import { markLessonDone } from "@/lib/store";

const TONES = [
  {
    mark: "mā",
    zh: "妈",
    vi: "mẹ",
    tone: "Thanh 1 (ngang, cao, đều)",
    tip: "Giống giọng đọc cao, kéo dài — gần như thanh ngang tiếng Việt nhưng cao hơn.",
  },
  { mark: "má", zh: "麻", vi: "tê, cây gai", tone: "Thanh 2 (đi lên)", tip: "Giọng đi lên giống thanh sắc tiếng Việt." },
  {
    mark: "mǎ",
    zh: "马",
    vi: "con ngựa",
    tone: "Thanh 3 (xuống rồi lên)",
    tip: "Hạ giọng thấp rồi lên nhẹ, gần giống thanh hỏi.",
  },
  {
    mark: "mà",
    zh: "骂",
    vi: "mắng",
    tone: "Thanh 4 (đi xuống mạnh)",
    tip: "Giọng rơi nhanh từ cao xuống thấp, gần giống thanh huyền nhưng dứt khoát.",
  },
];

const PAIRS = [
  { zh: "你好", py: "nǐ hǎo", vi: "xin chào", note: "Hai thanh 3 đứng cạnh nhau: chữ đầu đọc thành thanh 2 → “ní hǎo”." },
  { zh: "谢谢", py: "xièxie", vi: "cảm ơn", note: "Chữ thứ hai đọc nhẹ, ngắn (thanh nhẹ, không có dấu)." },
  { zh: "不客气", py: "bú kèqi", vi: "không có gì", note: "不 đứng trước thanh 4 thì đọc thành thanh 2 (bú)." },
  { zh: "一个", py: "yí gè", vi: "một cái", note: "一 đứng trước thanh 4 đọc thành thanh 2 (yí)." },
];

export default function PinyinLesson() {
  const router = useRouter();
  return (
    <div className="flex flex-col gap-4">
      <PageTitle title="Pinyin và 4 thanh điệu" subtitle="Pinyin là cách viết cách đọc chữ Hán bằng chữ cái Latinh." />
      <Card>
        <p className="text-base">
          Mỗi chữ Hán có một âm. Pinyin ghi âm đó, ví dụ 好 = <span className="pinyin">hǎo</span>. Dấu trên chữ cái là{" "}
          <b>thanh điệu</b>. Tiếng Trung có 4 thanh và 1 thanh nhẹ. Đổi thanh là đổi nghĩa — giống tiếng Việt “ma, má, mã, mà”.
        </p>
      </Card>
      <h2 className="text-lg font-semibold text-brand-800">Nghe và nhắc lại</h2>
      <ul className="flex flex-col gap-3">
        {TONES.map((t) => (
          <li key={t.zh} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm">
            <div className="w-16 text-center">
              <p className="han text-4xl">{t.zh}</p>
              <p className="pinyin text-xl">{t.mark}</p>
            </div>
            <div className="flex-1">
              <p className="font-semibold">{t.tone}</p>
              <p className="text-sm text-muted">Nghĩa: {t.vi}</p>
              <p className="text-sm">{t.tip}</p>
            </div>
            <SpeakerButton text={t.zh} rate={0.55} big />
          </li>
        ))}
      </ul>
      <h2 className="text-lg font-semibold text-brand-800">Biến điệu thường gặp</h2>
      <ul className="flex flex-col gap-3">
        {PAIRS.map((p) => (
          <li key={p.zh} className="flex items-center gap-4 rounded-3xl bg-white p-4 shadow-sm">
            <div className="flex-1">
              <p className="han text-3xl">{p.zh}</p>
              <p className="pinyin text-lg">{p.py}</p>
              <p className="text-sm text-muted">{p.vi}</p>
              <p className="mt-1 text-sm">{p.note}</p>
            </div>
            <SpeakerButton text={p.zh} rate={0.6} big />
          </li>
        ))}
      </ul>
      <Card className="bg-gold-100">
        <p className="text-base">
          <b>Mẹo:</b> Đừng lo đọc chưa chuẩn. Hãy nghe nhiều, nhắc lại nhiều. Khi luyện nói với AI, nếu AI nghe chưa rõ, AI sẽ hỏi
          lại.
        </p>
      </Card>
      <Button
        className="w-full"
        onClick={() => {
          markLessonDone("s1-pinyin");
          router.push("/lo-trinh");
        }}
      >
        ✓ Đã học xong, quay lại lộ trình
      </Button>
    </div>
  );
}
