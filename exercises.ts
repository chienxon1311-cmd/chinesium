// Bài luyện đặt câu (soạn tay, đã kiểm tra). Pinyin của đáp án được tạo tự động khi hiển thị.
export type ExerciseType = "reorder" | "fill" | "translate" | "structure" | "make" | "speak";

interface Base {
  id: string;
  type: ExerciseType;
  topic: string;
  promptVi: string; // đề bài
  hintWords?: { zh: string; vi: string }[]; // từ vựng gợi ý
  answerZh: string; // đáp án đúng (một đáp án chuẩn)
  acceptZh?: string[]; // các đáp án khác cũng đúng
  answerVi: string; // nghĩa tiếng Việt
  grammarVi: string; // giải thích ngữ pháp
}
export interface ReorderEx extends Base {
  type: "reorder";
  tokens: string[]; // các mảnh, theo đúng thứ tự đáp án
}
export interface FillEx extends Base {
  type: "fill";
  sentence: string; // có "＿＿" ở chỗ trống
  options: string[];
}
export interface StructureEx extends Base {
  type: "structure";
  options: string[]; // các câu để chọn, có một câu đúng = answerZh
}
export interface TranslateEx extends Base {
  type: "translate" | "speak";
}
export interface MakeEx extends Base {
  type: "make";
  targetZh: string;
}
export type Exercise = ReorderEx | FillEx | StructureEx | TranslateEx | MakeEx;

export const EXERCISE_TYPES: { type: ExerciseType; titleVi: string; descVi: string; icon: string; ai?: boolean }[] = [
  { type: "reorder", titleVi: "Sắp xếp thành câu", descVi: "Chạm các mảnh từ theo đúng thứ tự.", icon: "🧱" },
  { type: "fill", titleVi: "Điền từ còn thiếu", descVi: "Chọn từ đúng cho chỗ trống.", icon: "🔤" },
  { type: "structure", titleVi: "Chọn câu đúng", descVi: "Chọn câu có cấu trúc đúng.", icon: "✅" },
  {
    type: "translate",
    titleVi: "Dịch sang tiếng Trung",
    descVi: "Gõ câu tiếng Trung theo nghĩa tiếng Việt.",
    icon: "🔁",
    ai: true,
  },
  { type: "make", titleVi: "Tự đặt câu", descVi: "Dùng một từ cho trước để đặt câu của bạn.", icon: "✍️", ai: true },
  { type: "speak", titleVi: "Nói thành câu", descVi: "Nói câu tiếng Trung bằng giọng nói.", icon: "🎙️", ai: true },
];

export const EXERCISES: Exercise[] = [
  /* ---------- Sắp xếp ---------- */
  {
    id: "r01",
    type: "reorder",
    topic: "self",
    promptVi: "Sắp xếp thành câu: “Tôi là người Việt Nam.”",
    tokens: ["我", "是", "越南", "人"],
    answerZh: "我是越南人",
    answerVi: "Tôi là người Việt Nam.",
    grammarVi: "Câu “A 是 B” nghĩa là “A là B”. Tên nước đứng trước 人 để chỉ người nước đó.",
  },
  {
    id: "r02",
    type: "reorder",
    topic: "self",
    promptVi: "Sắp xếp thành câu: “Tôi sống ở Hà Nội.”",
    tokens: ["我", "住在", "河内"],
    answerZh: "我住在河内",
    answerVi: "Tôi sống ở Hà Nội.",
    grammarVi: "住在 + nơi chốn = sống ở đâu. Khác tiếng Việt, nơi chốn đứng ngay sau 在.",
  },
  {
    id: "r03",
    type: "reorder",
    topic: "time",
    promptVi: "Sắp xếp thành câu: “Tôi ăn sáng lúc bảy giờ.”",
    tokens: ["我", "七点", "吃", "早饭"],
    answerZh: "我七点吃早饭",
    answerVi: "Tôi ăn sáng lúc bảy giờ.",
    grammarVi: "Thời gian đứng TRƯỚC động từ: Chủ ngữ + thời gian + động từ. Không nói “我吃早饭七点”.",
  },
  {
    id: "r04",
    type: "reorder",
    topic: "self",
    promptVi: "Sắp xếp thành câu: “Tôi làm việc ở Hà Nội.”",
    tokens: ["我", "在", "河内", "工作"],
    answerZh: "我在河内工作",
    answerVi: "Tôi làm việc ở Hà Nội.",
    grammarVi: "在 + nơi chốn đứng TRƯỚC động từ: 我在河内工作. Người Việt hay nói nhầm thành “我工作在河内”.",
  },
  {
    id: "r05",
    type: "reorder",
    topic: "colors",
    promptVi: "Sắp xếp thành câu: “Tôi thích quần áo màu đỏ.”",
    tokens: ["我", "喜欢", "红色的", "衣服"],
    answerZh: "我喜欢红色的衣服",
    answerVi: "Tôi thích quần áo màu đỏ.",
    grammarVi: "Từ chỉ tính chất (màu sắc) đứng TRƯỚC danh từ, nối bằng 的: 红色的衣服 (ngược với tiếng Việt “quần áo màu đỏ”).",
  },
  {
    id: "r06",
    type: "reorder",
    topic: "market",
    promptVi: "Sắp xếp thành câu hỏi: “Cà chua bao nhiêu tiền một cân?”",
    tokens: ["西红柿", "多少钱", "一斤"],
    answerZh: "西红柿多少钱一斤",
    answerVi: "Cà chua bao nhiêu tiền một cân?",
    grammarVi: "Hỏi giá ở chợ: Tên hàng + 多少钱 + 一斤? (一斤 = một cân, tức nửa ký).",
  },
  {
    id: "r07",
    type: "reorder",
    topic: "family",
    promptVi: "Sắp xếp thành câu hỏi: “Nhà bạn có mấy người?”",
    tokens: ["你家", "有", "几", "口人"],
    answerZh: "你家有几口人",
    answerVi: "Nhà bạn có mấy người?",
    grammarVi: "Đếm người trong gia đình dùng lượng từ 口. Hỏi số lượng nhỏ dùng 几.",
  },
  {
    id: "r08",
    type: "reorder",
    topic: "shopping",
    promptVi: "Sắp xếp thành câu hỏi: “Tôi thử một chút được không?”",
    tokens: ["我", "可以", "试一下", "吗"],
    answerZh: "我可以试一下吗",
    answerVi: "Tôi thử một chút được không?",
    grammarVi: "可以 + động từ + 吗? = Có thể … không? Thêm 一下 sau động từ để nói “thử một chút”, nghe nhẹ nhàng, lịch sự.",
  },
  {
    id: "r09",
    type: "reorder",
    topic: "travel",
    promptVi: "Sắp xếp thành câu hỏi: “Ga tàu hỏa ở đâu?”",
    tokens: ["火车站", "在", "哪儿"],
    answerZh: "火车站在哪儿",
    answerVi: "Ga tàu hỏa ở đâu?",
    grammarVi: "Hỏi vị trí: Nơi chốn + 在哪儿? Không cần thêm 吗 vì đã có từ để hỏi 哪儿.",
  },
  {
    id: "r10",
    type: "reorder",
    topic: "health",
    promptVi: "Sắp xếp thành câu: “Hôm nay tôi không được khỏe lắm.”",
    tokens: ["我", "今天", "不太", "舒服"],
    answerZh: "我今天不太舒服",
    answerVi: "Hôm nay tôi không được khỏe lắm.",
    acceptZh: ["今天我不太舒服"],
    grammarVi: "不太 + tính từ = không … lắm (nói giảm nhẹ). Thời gian 今天 có thể đứng trước hoặc sau chủ ngữ.",
  },
  {
    id: "r11",
    type: "reorder",
    topic: "food",
    promptVi: "Sắp xếp thành câu hỏi: “Bạn ăn cơm chưa?”",
    tokens: ["你", "吃饭", "了", "吗"],
    answerZh: "你吃饭了吗",
    answerVi: "Bạn ăn cơm chưa?",
    grammarVi: "了 chỉ việc đã xảy ra; thêm 吗 cuối câu để hỏi. Đây cũng là câu chào hỏi rất phổ biến.",
  },
  {
    id: "r12",
    type: "reorder",
    topic: "jobs",
    promptVi: "Sắp xếp thành câu: “Con gái tôi là bác sĩ.”",
    tokens: ["我", "女儿", "是", "医生"],
    answerZh: "我女儿是医生",
    answerVi: "Con gái tôi là bác sĩ.",
    grammarVi: "Với người thân, có thể bỏ 的: 我女儿 = 我的女儿 (con gái tôi).",
  },

  /* ---------- Điền từ ---------- */
  {
    id: "f01",
    type: "fill",
    topic: "numbers",
    promptVi: "Chọn từ đúng: “Tôi có hai đứa con.”",
    sentence: "我有＿＿个孩子。",
    options: ["二", "两", "双"],
    answerZh: "两",
    answerVi: "Tôi có hai đứa con.",
    grammarVi: "Trước lượng từ (个, 斤, 件…) dùng 两, không dùng 二. 二 dùng khi đếm số, số thứ tự, tháng (二月).",
  },
  {
    id: "f02",
    type: "fill",
    topic: "self",
    promptVi: "Chọn từ đúng: “Tôi rất vui.”",
    sentence: "我＿＿高兴。",
    options: ["是", "很", "在"],
    answerZh: "很",
    answerVi: "Tôi rất vui.",
    grammarVi: "Trước tính từ không dùng 是. Nói 我很高兴, không nói “我是高兴”.",
  },
  {
    id: "f03",
    type: "fill",
    topic: "market",
    promptVi: "Chọn từ đúng: “Tôi muốn mua ba quả táo.”",
    sentence: "我想买三＿＿苹果。",
    options: ["个", "斤", "件"],
    answerZh: "个",
    answerVi: "Tôi muốn mua ba quả táo.",
    grammarVi: "Số + lượng từ + danh từ. Quả táo đếm từng quả dùng 个 (nếu mua theo cân thì dùng 斤).",
  },
  {
    id: "f04",
    type: "fill",
    topic: "shopping",
    promptVi: "Chọn từ đúng: “Chiếc áo này bao nhiêu tiền?”",
    sentence: "这＿＿衣服多少钱？",
    options: ["个", "件", "条"],
    answerZh: "件",
    answerVi: "Chiếc áo này bao nhiêu tiền?",
    grammarVi: "Lượng từ cho áo, quần áo nói chung là 件. 条 dùng cho quần, khăn, cá…",
  },
  {
    id: "f05",
    type: "fill",
    topic: "travel",
    promptVi: "Chọn từ đúng: “Nhà vệ sinh ở đâu?”",
    sentence: "洗手间在＿＿？",
    options: ["哪儿", "什么", "谁"],
    answerZh: "哪儿",
    answerVi: "Nhà vệ sinh ở đâu?",
    grammarVi: "哪儿 = ở đâu (hỏi nơi chốn); 什么 = cái gì; 谁 = ai.",
  },
  {
    id: "f06",
    type: "fill",
    topic: "greetings",
    promptVi: "Chọn từ đúng: “Dạo này bạn thế nào?”",
    sentence: "你最近＿＿？",
    options: ["怎么样", "多少", "几点"],
    answerZh: "怎么样",
    answerVi: "Dạo này bạn thế nào?",
    grammarVi: "怎么样 đặt cuối câu để hỏi “thế nào”.",
  },
  {
    id: "f07",
    type: "fill",
    topic: "time",
    promptVi: "Chọn từ đúng: “Ngày mai bạn có rảnh không?”",
    sentence: "你明天有空＿＿？",
    options: ["吗", "呢", "吧"],
    answerZh: "吗",
    answerVi: "Ngày mai bạn có rảnh không?",
    grammarVi: "Câu hỏi có/không: thêm 吗 vào cuối câu kể.",
  },
  {
    id: "f08",
    type: "fill",
    topic: "food",
    promptVi: "Chọn từ đúng: “Món này rất ngon.”",
    sentence: "这个菜很＿＿。",
    options: ["好吃", "好看", "好喝"],
    answerZh: "好吃",
    answerVi: "Món này rất ngon.",
    grammarVi: "好吃 = ngon (đồ ăn); 好喝 = ngon (đồ uống); 好看 = đẹp.",
  },
  {
    id: "f09",
    type: "fill",
    topic: "family",
    promptVi: "Chọn từ đúng: “Tôi và chồng tôi cùng đi.”",
    sentence: "我＿＿我丈夫一起去。",
    options: ["和", "在", "是"],
    answerZh: "和",
    answerVi: "Tôi và chồng tôi cùng đi.",
    grammarVi: "和 = và, nối hai danh từ / hai người. 一起 = cùng nhau, đứng trước động từ.",
  },
  {
    id: "f10",
    type: "fill",
    topic: "home",
    promptVi: "Chọn từ đúng: “Mẹ đang nấu cơm trong bếp.”",
    sentence: "妈妈＿＿厨房做饭。",
    options: ["在", "是", "有"],
    answerZh: "在",
    answerVi: "Mẹ đang nấu cơm trong bếp.",
    grammarVi: "在 + nơi chốn + động từ = làm gì ở đâu.",
  },

  /* ---------- Chọn câu đúng ---------- */
  {
    id: "c01",
    type: "structure",
    topic: "self",
    promptVi: "Câu nào đúng? (Tôi làm việc ở Hà Nội.)",
    options: ["我工作在河内。", "我在河内工作。", "在河内我工作是。"],
    answerZh: "我在河内工作。",
    answerVi: "Tôi làm việc ở Hà Nội.",
    grammarVi: "在 + nơi chốn đứng trước động từ.",
  },
  {
    id: "c02",
    type: "structure",
    topic: "time",
    promptVi: "Câu nào đúng? (Tôi ngủ lúc mười giờ.)",
    options: ["我睡觉十点。", "我十点睡觉。", "十点睡觉是我。"],
    answerZh: "我十点睡觉。",
    answerVi: "Tôi ngủ lúc mười giờ.",
    grammarVi: "Thời gian đứng trước động từ.",
  },
  {
    id: "c03",
    type: "structure",
    topic: "self",
    promptVi: "Câu nào đúng? (Tôi rất bận.)",
    options: ["我是很忙。", "我很忙。", "我忙很。"],
    answerZh: "我很忙。",
    answerVi: "Tôi rất bận.",
    grammarVi: "Trước tính từ không dùng 是; dùng 很 + tính từ.",
  },
  {
    id: "c04",
    type: "structure",
    topic: "colors",
    promptVi: "Câu nào đúng? (Tôi muốn mua một chiếc áo sơ mi trắng.)",
    options: ["我想买一件衬衫白色。", "我想买一件白色的衬衫。", "我想买白色衬衫一件。"],
    answerZh: "我想买一件白色的衬衫。",
    answerVi: "Tôi muốn mua một chiếc áo sơ mi trắng.",
    grammarVi: "Số + lượng từ + (màu sắc + 的) + danh từ.",
  },
  {
    id: "c05",
    type: "structure",
    topic: "greetings",
    promptVi: "Câu hỏi nào đúng? (Bạn là người Trung Quốc à?)",
    options: ["你是中国人吗？", "你是哪国人吗？", "你吗是中国人？"],
    answerZh: "你是中国人吗？",
    answerVi: "Bạn là người Trung Quốc à?",
    grammarVi: "Đã có từ để hỏi (哪) thì không thêm 吗 nữa. Câu có/không thì thêm 吗 ở cuối.",
  },
  {
    id: "c06",
    type: "structure",
    topic: "market",
    promptVi: "Câu nào đúng? (Tôi lấy hai cân thịt lợn.)",
    options: ["我要二斤猪肉。", "我要两斤猪肉。", "我要猪肉两。"],
    answerZh: "我要两斤猪肉。",
    answerVi: "Tôi lấy hai cân thịt lợn.",
    grammarVi: "Trước lượng từ 斤 dùng 两, không dùng 二.",
  },

  /* ---------- Dịch Việt → Trung (AI chấm nếu khác đáp án) ---------- */
  {
    id: "t01",
    type: "translate",
    topic: "greetings",
    promptVi: "Rất vui được làm quen với bạn.",
    hintWords: [
      { zh: "高兴", vi: "vui" },
      { zh: "认识", vi: "làm quen" },
    ],
    answerZh: "很高兴认识你。",
    acceptZh: ["认识你很高兴。"],
    answerVi: "Rất vui được làm quen với bạn.",
    grammarVi: "很高兴 + động từ: rất vui được làm gì.",
  },
  {
    id: "t02",
    type: "translate",
    topic: "self",
    promptVi: "Tôi tên là Mai.",
    hintWords: [{ zh: "叫", vi: "tên là" }],
    answerZh: "我叫阿梅。",
    acceptZh: ["我的名字叫阿梅。", "我叫梅。"],
    answerVi: "Tôi tên là Mai.",
    grammarVi: "我叫 + tên. Có thể thêm 阿 trước tên một chữ để gọi thân mật.",
  },
  {
    id: "t03",
    type: "translate",
    topic: "food",
    promptVi: "Cho tôi một cốc nước.",
    hintWords: [
      { zh: "给", vi: "cho" },
      { zh: "杯", vi: "cốc" },
      { zh: "水", vi: "nước" },
    ],
    answerZh: "请给我一杯水。",
    acceptZh: ["给我一杯水。", "我要一杯水。"],
    answerVi: "Cho tôi một cốc nước.",
    grammarVi: "请给我 + số lượng + đồ vật: xin cho tôi …",
  },
  {
    id: "t04",
    type: "translate",
    topic: "market",
    promptVi: "Đắt quá! Bớt cho một chút đi!",
    hintWords: [
      { zh: "太贵了", vi: "đắt quá" },
      { zh: "便宜", vi: "rẻ" },
    ],
    answerZh: "太贵了！便宜一点儿吧！",
    acceptZh: ["太贵了，便宜一点儿吧！", "太贵了！便宜点儿吧！", "太贵了，便宜一点吧。"],
    answerVi: "Đắt quá! Bớt cho một chút đi!",
    grammarVi: "太 + tính từ + 了 = … quá. Tính từ + 一点儿 = … hơn một chút. 吧 cuối câu làm lời đề nghị nhẹ nhàng.",
  },
  {
    id: "t05",
    type: "translate",
    topic: "family",
    promptVi: "Nhà tôi có bốn người.",
    hintWords: [{ zh: "口", vi: "lượng từ đếm người trong nhà" }],
    answerZh: "我家有四口人。",
    answerVi: "Nhà tôi có bốn người.",
    grammarVi: "Nhà + 有 + số + 口人.",
  },
  {
    id: "t06",
    type: "translate",
    topic: "health",
    promptVi: "Tôi hơi đau đầu.",
    hintWords: [
      { zh: "有点儿", vi: "hơi" },
      { zh: "头疼", vi: "đau đầu" },
    ],
    answerZh: "我有点儿头疼。",
    acceptZh: ["我有点头疼。"],
    answerVi: "Tôi hơi đau đầu.",
    grammarVi: "有点儿 + tính từ = hơi … (thường dùng cho cảm giác không dễ chịu).",
  },
  {
    id: "t07",
    type: "translate",
    topic: "travel",
    promptVi: "Gần đây có ngân hàng không?",
    hintWords: [
      { zh: "附近", vi: "gần đây" },
      { zh: "银行", vi: "ngân hàng" },
    ],
    answerZh: "附近有银行吗？",
    acceptZh: ["这儿附近有银行吗？", "这附近有银行吗？"],
    answerVi: "Gần đây có ngân hàng không?",
    grammarVi: "Nơi chốn + 有 + vật + 吗? = Ở đâu đó có … không?",
  },
  {
    id: "t08",
    type: "translate",
    topic: "time",
    promptVi: "Bây giờ là mấy giờ?",
    hintWords: [
      { zh: "现在", vi: "bây giờ" },
      { zh: "几点", vi: "mấy giờ" },
    ],
    answerZh: "现在几点？",
    acceptZh: ["现在几点了？"],
    answerVi: "Bây giờ là mấy giờ?",
    grammarVi: "Hỏi giờ: 现在几点? Không cần 是 và không thêm 吗.",
  },

  /* ---------- Nói thành câu (micro) ---------- */
  {
    id: "s01",
    type: "speak",
    topic: "greetings",
    promptVi: "Hãy nói: “Xin chào, dạo này bạn thế nào?”",
    answerZh: "你好，你最近怎么样？",
    acceptZh: ["你好！你最近怎么样？", "你好，最近怎么样？"],
    answerVi: "Xin chào, dạo này bạn thế nào?",
    grammarVi: "怎么样 đặt cuối câu để hỏi thăm.",
  },
  {
    id: "s02",
    type: "speak",
    topic: "self",
    promptVi: "Hãy nói: “Tôi là người Việt Nam.”",
    answerZh: "我是越南人。",
    answerVi: "Tôi là người Việt Nam.",
    grammarVi: "A 是 B: A là B.",
  },
  {
    id: "s03",
    type: "speak",
    topic: "market",
    promptVi: "Hãy nói: “Cái này bán thế nào?” (hỏi giá ở chợ)",
    answerZh: "这个怎么卖？",
    acceptZh: ["这个多少钱？"],
    answerVi: "Cái này bán thế nào?",
    grammarVi: "怎么卖 = bán thế nào, cách hỏi giá rất tự nhiên ở chợ.",
  },
  {
    id: "s04",
    type: "speak",
    topic: "food",
    promptVi: "Hãy nói: “Tôi thích uống trà.”",
    answerZh: "我喜欢喝茶。",
    answerVi: "Tôi thích uống trà.",
    grammarVi: "喜欢 + động từ + tân ngữ: thích làm gì.",
  },
  {
    id: "s05",
    type: "speak",
    topic: "greetings",
    promptVi: "Hãy nói: “Cảm ơn bạn, tạm biệt!”",
    answerZh: "谢谢你，再见！",
    acceptZh: ["谢谢，再见！"],
    answerVi: "Cảm ơn bạn, tạm biệt!",
    grammarVi: "谢谢 + người được cảm ơn.",
  },
  {
    id: "s06",
    type: "speak",
    topic: "travel",
    promptVi: "Hãy nói: “Nhà vệ sinh ở đâu?”",
    answerZh: "洗手间在哪儿？",
    acceptZh: ["洗手间在哪里？", "厕所在哪儿？", "厕所在哪里？"],
    answerVi: "Nhà vệ sinh ở đâu?",
    grammarVi: "Nơi chốn + 在哪儿?",
  },
];

/** Bài tự đặt câu được tạo từ thư viện từ vựng: chọn từ người học đang học */
export function makeExerciseFor(word: {
  id: string;
  zh: string;
  vi: string;
  topic: string;
  ex: { zh: string; vi: string };
}): MakeEx {
  return {
    id: `m-${word.id}`,
    type: "make",
    topic: word.topic,
    targetZh: word.zh,
    promptVi: `Hãy đặt một câu của riêng bạn có dùng từ “${word.zh}” (${word.vi}).`,
    hintWords: [{ zh: word.zh, vi: word.vi }],
    answerZh: word.ex.zh,
    answerVi: word.ex.vi,
    grammarVi: "Không có một đáp án duy nhất — AI sẽ đọc câu của bạn và nhận xét. Câu mẫu bên dưới chỉ để tham khảo.",
  };
}
