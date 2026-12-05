// Thư viện tình huống hội thoại cho phần Luyện nói với AI
export interface Scenario {
  id: string;
  titleVi: string;
  icon: string;
  descVi: string;
  /** Vai AI đóng (mô tả cho AI, tiếng Anh để mô hình hiểu chính xác) */
  aiRole: string;
  learnerRole: string;
  /** Mục tiêu giao tiếp của tình huống */
  goal: string;
  vocabTopicId?: string;
  stage: 1 | 2 | 3 | 4;
}

export const SCENARIOS: Scenario[] = [
  {
    id: "greeting",
    titleVi: "Chào hỏi và làm quen",
    icon: "👋",
    descVi: "Chào nhau, hỏi thăm, làm quen người mới",
    aiRole: "a friendly Chinese neighbour meeting the learner for the first time",
    learnerRole: "a Vietnamese person meeting a new Chinese neighbour",
    goal: "greet, ask names, say nice to meet you, say goodbye",
    vocabTopicId: "greetings",
    stage: 1,
  },
  {
    id: "self-intro",
    titleVi: "Giới thiệu bản thân",
    icon: "🙋",
    descVi: "Nói tên, tuổi, quê quán, công việc",
    aiRole: "a friendly Chinese teacher at a community class asking the learner to introduce themself",
    learnerRole: "a new student introducing themself",
    goal: "say name, nationality (Vietnamese), where they live, age if comfortable, job, hobbies",
    vocabTopicId: "self",
    stage: 1,
  },
  {
    id: "family",
    titleVi: "Gia đình",
    icon: "👨‍👩‍👧",
    descVi: "Kể về các thành viên trong gia đình",
    aiRole: "a Chinese friend curious about the learner's family",
    learnerRole: "themself, talking about their family",
    goal: "how many people in the family, who they are, children's ages/jobs",
    vocabTopicId: "family",
    stage: 2,
  },
  {
    id: "shopping",
    titleVi: "Mua sắm",
    icon: "🛍️",
    descVi: "Mua quần áo, hỏi giá, mặc cả",
    aiRole: "a shop assistant in a Chinese clothing store",
    learnerRole: "a customer buying clothes",
    goal: "say what they want, ask colour/size, ask price, bargain politely, pay",
    vocabTopicId: "shopping",
    stage: 2,
  },
  {
    id: "market",
    titleVi: "Đi chợ",
    icon: "🥬",
    descVi: "Mua rau, thịt, trái cây ở chợ",
    aiRole: "a vegetable and fruit seller at a Chinese wet market (卖菜的)",
    learnerRole: "a customer buying groceries (买菜)",
    goal: "ask for vegetables/fruit/meat, ask price per jin (斤), say quantity, pay",
    vocabTopicId: "market",
    stage: 2,
  },
  {
    id: "restaurant",
    titleVi: "Gọi món tại nhà hàng",
    icon: "🍜",
    descVi: "Gọi món, hỏi món ăn, thanh toán",
    aiRole: "a waiter in a Chinese restaurant",
    learnerRole: "a customer ordering food",
    goal: "say how many people, order dishes and drinks, ask about spicy, ask for the bill",
    vocabTopicId: "food",
    stage: 3,
  },
  {
    id: "directions",
    titleVi: "Hỏi đường",
    icon: "🧭",
    descVi: "Hỏi đường đến ngân hàng, bệnh viện, ga tàu",
    aiRole: "a helpful passer-by on a street in China",
    learnerRole: "a visitor asking for directions",
    goal: "ask where a place is, understand left/right/straight, far or near, how to get there",
    vocabTopicId: "travel",
    stage: 2,
  },
  {
    id: "travel",
    titleVi: "Đi du lịch",
    icon: "✈️",
    descVi: "Mua vé, hỏi giờ, đi tham quan",
    aiRole: "a ticket seller at a tourist attraction / a friendly local tour guide",
    learnerRole: "a Vietnamese tourist in China",
    goal: "buy tickets, ask opening times, ask about famous places, take photos",
    vocabTopicId: "travel",
    stage: 3,
  },
  {
    id: "hotel",
    titleVi: "Giao tiếp tại khách sạn",
    icon: "🏨",
    descVi: "Đặt phòng, nhận phòng, hỏi dịch vụ",
    aiRole: "a hotel front desk receptionist",
    learnerRole: "a guest checking in",
    goal: "say they have a reservation, how many nights, ask about breakfast and wifi, check out",
    vocabTopicId: "travel",
    stage: 3,
  },
  {
    id: "weather",
    titleVi: "Nói chuyện về thời tiết",
    icon: "⛅",
    descVi: "Hôm nay trời thế nào, nóng hay lạnh",
    aiRole: "a Chinese friend chatting about the weather",
    learnerRole: "themself",
    goal: "describe today's weather, hot/cold, rain, favourite season",
    vocabTopicId: "time",
    stage: 3,
  },
  {
    id: "health",
    titleVi: "Hỏi thăm sức khỏe",
    icon: "🩺",
    descVi: "Hỏi thăm, kể về sức khỏe, đi khám bệnh",
    aiRole: "a caring Chinese friend (or a clinic doctor if the learner prefers)",
    learnerRole: "themself",
    goal: "ask and answer how one feels, simple symptoms (headache, cold), rest and drink water",
    vocabTopicId: "health",
    stage: 3,
  },
  {
    id: "friends",
    titleVi: "Nói chuyện với bạn bè",
    icon: "☕",
    descVi: "Rủ đi uống trà, hẹn gặp, sở thích",
    aiRole: "a close Chinese friend inviting the learner to have tea",
    learnerRole: "themself",
    goal: "make plans, agree on time and place, talk about hobbies and weekend",
    vocabTopicId: "time",
    stage: 3,
  },
];

export const FREE_TALK = {
  id: "free",
  titleVi: "Trò chuyện tự do",
  aiRole: "a warm Chinese friend chatting with the learner about everyday life",
  learnerRole: "themself",
  goal: "natural everyday small talk that follows whatever the learner says",
};

export function getScenario(id: string | null | undefined): Scenario | undefined {
  return SCENARIOS.find((s) => s.id === id);
}
