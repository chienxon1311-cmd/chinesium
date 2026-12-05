export interface VocabWord {
  id: string;
  topic: string;
  zh: string; // giản thể
  zhTrad: string; // phồn thể
  py: string; // pinyin có dấu thanh điệu
  pos: string; // từ loại
  vi: string; // nghĩa tiếng Việt
  ex: { zh: string; zhTrad: string; py: string; vi: string };
}

export interface VocabTopic {
  id: string;
  titleVi: string;
  icon: string;
  stage: 1 | 2 | 3 | 4;
}

export const VOCAB_TOPICS: VocabTopic[] = [
  { id: "greetings", titleVi: "Chào hỏi", icon: "👋", stage: 1 },
  { id: "self", titleVi: "Giới thiệu bản thân", icon: "🙋", stage: 1 },
  { id: "numbers", titleVi: "Số đếm", icon: "🔢", stage: 1 },
  { id: "time", titleVi: "Thời gian và thời tiết", icon: "🕒", stage: 1 },
  { id: "family", titleVi: "Gia đình", icon: "👨‍👩‍👧", stage: 2 },
  { id: "colors", titleVi: "Màu sắc", icon: "🎨", stage: 2 },
  { id: "food", titleVi: "Đồ ăn và thức uống", icon: "🍵", stage: 2 },
  { id: "market", titleVi: "Đi chợ", icon: "🥬", stage: 2 },
  { id: "shopping", titleVi: "Mua sắm", icon: "🛍️", stage: 2 },
  { id: "home", titleVi: "Nhà cửa", icon: "🏠", stage: 3 },
  { id: "jobs", titleVi: "Nghề nghiệp", icon: "💼", stage: 3 },
  { id: "health", titleVi: "Sức khỏe", icon: "🩺", stage: 3 },
  { id: "travel", titleVi: "Du lịch", icon: "✈️", stage: 3 },
];
