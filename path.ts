// Lộ trình học cho người mới bắt đầu – 4 giai đoạn
import type { SpeakingMode } from "@/lib/types";

export interface Lesson {
  id: string;
  titleVi: string;
  goalVi: string;
  vocabTopic?: string;
  scenario?: string;
  speakMode?: SpeakingMode;
  special?: "pinyin";
}

export interface Stage {
  id: number;
  titleVi: string;
  descVi: string;
  lessons: Lesson[];
}

export const PATH: Stage[] = [
  {
    id: 1,
    titleVi: "Giai đoạn 1: Làm quen tiếng Trung",
    descVi: "Pinyin, thanh điệu, chào hỏi, giới thiệu bản thân, số đếm và thời gian.",
    lessons: [
      {
        id: "s1-pinyin",
        titleVi: "Pinyin và 4 thanh điệu",
        goalVi: "Hiểu Pinyin, nghe và phân biệt 4 thanh điệu.",
        special: "pinyin",
      },
      {
        id: "s1-greet",
        titleVi: "Chào hỏi",
        goalVi: "Chào hỏi, cảm ơn, xin lỗi, tạm biệt.",
        vocabTopic: "greetings",
        scenario: "greeting",
        speakMode: "guided",
      },
      {
        id: "s1-self",
        titleVi: "Giới thiệu bản thân",
        goalVi: "Nói tên, quê, nơi ở, sở thích của mình.",
        vocabTopic: "self",
        scenario: "self-intro",
        speakMode: "guided",
      },
      {
        id: "s1-num",
        titleVi: "Số đếm",
        goalVi: "Đếm từ 1 đến 100, hỏi số lượng, hỏi giá đơn giản.",
        vocabTopic: "numbers",
        speakMode: "reflex",
      },
      { id: "s1-time", titleVi: "Thời gian", goalVi: "Hỏi và nói giờ, ngày, thứ.", vocabTopic: "time", speakMode: "reflex" },
    ],
  },
  {
    id: 2,
    titleVi: "Giai đoạn 2: Giao tiếp cơ bản",
    descVi: "Gia đình, đồ ăn, mua sắm, đi chợ, hỏi đường.",
    lessons: [
      {
        id: "s2-family",
        titleVi: "Gia đình",
        goalVi: "Kể về các thành viên trong gia đình.",
        vocabTopic: "family",
        scenario: "family",
        speakMode: "scenario",
      },
      {
        id: "s2-food",
        titleVi: "Đồ ăn và thức uống",
        goalVi: "Nói mình thích ăn gì, uống gì.",
        vocabTopic: "food",
        speakMode: "free",
      },
      {
        id: "s2-shop",
        titleVi: "Mua sắm",
        goalVi: "Hỏi giá, chọn màu, chọn cỡ, mặc cả.",
        vocabTopic: "shopping",
        scenario: "shopping",
        speakMode: "scenario",
      },
      {
        id: "s2-market",
        titleVi: "Đi chợ",
        goalVi: "Mua rau, thịt, trái cây; hỏi giá theo cân.",
        vocabTopic: "market",
        scenario: "market",
        speakMode: "scenario",
      },
      {
        id: "s2-dir",
        titleVi: "Hỏi đường",
        goalVi: "Hỏi đường, hiểu trái/phải/đi thẳng.",
        vocabTopic: "travel",
        scenario: "directions",
        speakMode: "scenario",
      },
    ],
  },
  {
    id: 3,
    titleVi: "Giai đoạn 3: Giao tiếp đời sống",
    descVi: "Nhà hàng, du lịch, sức khỏe, thời tiết, giao tiếp xã hội.",
    lessons: [
      {
        id: "s3-rest",
        titleVi: "Nhà hàng",
        goalVi: "Gọi món, hỏi món, thanh toán.",
        vocabTopic: "food",
        scenario: "restaurant",
        speakMode: "scenario",
      },
      {
        id: "s3-travel",
        titleVi: "Du lịch",
        goalVi: "Mua vé, hỏi giờ mở cửa, nhận phòng khách sạn.",
        vocabTopic: "travel",
        scenario: "travel",
        speakMode: "scenario",
      },
      {
        id: "s3-health",
        titleVi: "Sức khỏe",
        goalVi: "Hỏi thăm sức khỏe, nói triệu chứng đơn giản.",
        vocabTopic: "health",
        scenario: "health",
        speakMode: "scenario",
      },
      {
        id: "s3-weather",
        titleVi: "Thời tiết",
        goalVi: "Nói về thời tiết hôm nay, mùa yêu thích.",
        vocabTopic: "time",
        scenario: "weather",
        speakMode: "scenario",
      },
      {
        id: "s3-social",
        titleVi: "Giao tiếp xã hội",
        goalVi: "Rủ bạn đi uống trà, hẹn giờ, nói về sở thích.",
        vocabTopic: "home",
        scenario: "friends",
        speakMode: "scenario",
      },
    ],
  },
  {
    id: 4,
    titleVi: "Giai đoạn 4: Mở rộng phản xạ",
    descVi: "Hội thoại dài hơn, trả lời câu hỏi mở, tự diễn đạt suy nghĩ.",
    lessons: [
      { id: "s4-long", titleVi: "Hội thoại dài hơn", goalVi: "Duy trì một cuộc trò chuyện 10 lượt trở lên.", speakMode: "free" },
      { id: "s4-open", titleVi: "Trả lời câu hỏi mở", goalVi: "Trả lời “vì sao”, “thế nào” bằng 2 câu.", speakMode: "free" },
      {
        id: "s4-express",
        titleVi: "Tự diễn đạt suy nghĩ",
        goalVi: "Kể về một ngày của mình, nói ý kiến của mình.",
        speakMode: "guided",
      },
      {
        id: "s4-free",
        titleVi: "Giao tiếp không cần câu mẫu",
        goalVi: "Phản xạ nhanh với các câu hỏi hằng ngày.",
        speakMode: "reflex",
      },
    ],
  },
];
