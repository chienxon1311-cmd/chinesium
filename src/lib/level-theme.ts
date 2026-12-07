// Màu từng cấp HSK theo bộ nhận diện (thẻ "Lộ trình HSK")
export interface LevelTheme {
  main: string;
  dark: string;
  soft: string;
}

export const LEVEL_THEME: Record<number, LevelTheme> = {
  1: { main: "#d8383b", dark: "#a92629", soft: "#fde3e1" },
  2: { main: "#f39c12", dark: "#c97a00", soft: "#fef0d3" },
  3: { main: "#2e9e6a", dark: "#1f7a4f", soft: "#ddf3e6" },
  4: { main: "#3b7dd8", dark: "#285ca8", soft: "#dde9fa" },
  5: { main: "#8a5cc2", dark: "#673f99", soft: "#ece3fa" },
  6: { main: "#d9487a", dark: "#a9305a", soft: "#fce1e6" },
};

export const NAVY_THEME: LevelTheme = { main: "#1d2b4a", dark: "#0b1529", soft: "#e7e9ee" };

export function levelTheme(level: number): LevelTheme {
  return LEVEL_THEME[level] ?? LEVEL_THEME[1];
}
