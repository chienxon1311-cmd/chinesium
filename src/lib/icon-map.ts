// Gán icon trong bộ icon v2 cho chủ đề từ vựng, tình huống hội thoại, chế độ luyện nói và dạng bài đặt câu.
import type { BrandIconName } from "@/components/Brand";

const TOPIC: Record<string, BrandIconName> = {
  greetings: "speak",
  greeting: "speak",
  self: "t-family",
  "self-intro": "t-family",
  numbers: "test",
  time: "t-time",
  weather: "t-weather",
  family: "t-family",
  friends: "t-family",
  colors: "write",
  food: "t-food",
  restaurant: "t-food",
  market: "t-shopping",
  shopping: "t-shopping",
  home: "home",
  hotel: "home",
  jobs: "t-study",
  health: "t-life",
  travel: "t-travel",
  directions: "t-travel",
  free: "speak",
};

const MODE: Record<string, BrandIconName> = { free: "speak", scenario: "t-life", guided: "course", reflex: "u-bolt" };

const EXERCISE: Record<string, BrandIconName> = {
  reorder: "test",
  fill: "lesson",
  structure: "grammar",
  translate: "t-study",
  make: "write",
  speak: "speak",
};

export const topicIcon = (id: string): BrandIconName => TOPIC[id] ?? "lesson";
export const modeIcon = (id: string): BrandIconName => MODE[id] ?? "speak";
export const exerciseIcon = (id: string): BrandIconName => EXERCISE[id] ?? "write";
