export interface HskGrammar {
  titleVi: string;
  explainVi: string;
  examples: { zh: string; vi: string }[];
}

export interface HskQa {
  q: string;
  a: string;
  qVi: string;
  aVi: string;
}

export interface HskDialogue {
  lines: { who: "A" | "B"; zh: string }[];
  questionVi: string;
  options: string[];
  answer: number;
}

export interface HskLesson {
  n: number;
  titleZh: string;
  titleTrad: string;
  titleVi: string;
  topicVi: string;
  words: string[]; // id từ vựng
  grammar: HskGrammar[];
  qa: HskQa[];
  dialogues: HskDialogue[];
}

export interface HskLevelData {
  level: number;
  lessons: HskLesson[];
}

/** Thông tin chung về 6 cấp HSK (số từ theo chuẩn HSK 2.0) */
export const HSK_LEVEL_INFO: { level: number; words: number; lessons: number; status: "ready" | "pending"; noteVi: string }[] = [
  { level: 1, words: 150, lessons: 15, status: "ready", noteVi: "Giao tiếp rất đơn giản: chào hỏi, giới thiệu, số đếm, thời gian." },
  { level: 2, words: 300, lessons: 15, status: "ready", noteVi: "Giao tiếp cơ bản hằng ngày: mua sắm, đi lại, sức khỏe." },
  { level: 3, words: 600, lessons: 20, status: "pending", noteVi: "Giao tiếp đời sống, học tập, công việc ở mức cơ bản." },
  { level: 4, words: 1200, lessons: 20, status: "pending", noteVi: "Trò chuyện về nhiều chủ đề, khá trôi chảy." },
  { level: 5, words: 2500, lessons: 36, status: "pending", noteVi: "Đọc báo, xem phim, diễn thuyết đơn giản." },
  { level: 6, words: 5000, lessons: 40, status: "pending", noteVi: "Hiểu và diễn đạt trôi chảy bằng tiếng Trung." },
];
