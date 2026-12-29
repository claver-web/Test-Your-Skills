import { useColorScheme } from "react-native";

/** The website's palette (src/app/globals.css): navy ink, one clear blue, cool paper. Amber is for rewards only. */
const light = {
  bg: "#f4f7fb",
  surface: "#ffffff",
  surface2: "#e8eef6",
  border: "#cfdae8",
  text: "#10233f",
  muted: "#52647d",
  brand: "#1458c8",
  brandDeep: "#0d3f94",
  brandSoft: "#e2ecfb",
  brandFg: "#ffffff",
  ring: "#8197b1",
  panel: "#103a72",
  hi: "#ffc53d",
  good: "#0b7a47",
  goodSoft: "#d9f3e5",
  goodFill: "#0e8a52",
  bad: "#c62a1c",
  badSoft: "#fde5e1",
  badFill: "#d9372a",
  warn: "#8a5a00",
  warnSoft: "#fff2cc",
};
const dark: typeof light = {
  bg: "#0e1a2b",
  surface: "#17263b",
  surface2: "#203349",
  border: "#35495f",
  text: "#eef4fb",
  muted: "#a7b8cc",
  brand: "#7db1ff",
  brandDeep: "#4b82d6",
  brandSoft: "#1d3a61",
  brandFg: "#0e1a2b",
  ring: "#6f88a5",
  panel: "#133d76",
  hi: "#ffc53d",
  good: "#63dba0",
  goodSoft: "#143f36",
  goodFill: "#0e8a52",
  bad: "#ff9a8c",
  badSoft: "#4a2529",
  badFill: "#d9372a",
  warn: "#ffd76a",
  warnSoft: "#40371f",
};

export type Theme = typeof light;
export const useTheme = (): Theme => (useColorScheme() === "dark" ? dark : light);

/** Ink for text on amber, in both themes. */
export const INK = "#10233f";

/** The A B C D characters. */
export const CAST: Record<string, { fill: string; letter: string }> = {
  A: { fill: "#2f80ed", letter: "#ffffff" },
  B: { fill: "#e8553d", letter: "#ffffff" },
  C: { fill: "#ffb020", letter: INK },
  D: { fill: "#1f9d6b", letter: "#ffffff" },
};

/** Same families as the website. Both include Hindi (Devanagari). Loaded in app/_layout.tsx. */
export const HEAD = "Baloo2";
export const BODY = "Mukta";
