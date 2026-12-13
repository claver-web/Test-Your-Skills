import { useColorScheme } from "react-native";

/** The same "answer sheet" palette as the website: paper, ink, ballpoint blue and OMR orange. */
const light = {
  bg: "#f3f5f9",
  surface: "#ffffff",
  surface2: "#e9edf5",
  border: "#d5dbe8",
  text: "#0f1b3d",
  muted: "#566180",
  brand: "#1e3fa8",
  brandSoft: "#e3e9f8",
  brandFg: "#ffffff",
  omr: "#e8542f",
  good: "#17804b",
  goodSoft: "#dcf1e5",
  bad: "#c23b3b",
  badSoft: "#fbe4e4",
  warn: "#9a6700",
  warnSoft: "#faefcf",
};
const dark: typeof light = {
  bg: "#0c1222",
  surface: "#131b30",
  surface2: "#1c2640",
  border: "#29365a",
  text: "#e8ecf6",
  muted: "#98a3c0",
  brand: "#8fa8ff",
  brandSoft: "#1f2c55",
  brandFg: "#0b1230",
  omr: "#ff7a55",
  good: "#4cc784",
  goodSoft: "#14301f",
  bad: "#ef7676",
  badSoft: "#3a1d22",
  warn: "#e3b04b",
  warnSoft: "#382c10",
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === "dark" ? dark : light);

/** Reading text (questions, news) is set in a serif like printed paper. */
export const SERIF = "serif";
