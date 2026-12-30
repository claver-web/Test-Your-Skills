/** One look, day and night: deep navy, bright blue for actions, gold for rewards. The website has the same palette in src/app/globals.css. */
const theme = {
  bg: "#030d2a",
  surface: "#0c1b45",
  surface2: "#182c63",
  border: "#294179",
  text: "#ffffff",
  muted: "#adbbe0",
  /** Blue for text, icons and outlines. For a filled shape use `fill`. */
  brand: "#6ba7ff",
  brandSoft: "#12306e",
  fill: "#1b66ff",
  brandFg: "#ffffff",
  ring: "#4274e8",
  hi: "#ffc53d",
  good: "#4be3a0",
  goodSoft: "#0a3a3b",
  goodFill: "#0f8f58",
  bad: "#ff9d95",
  badSoft: "#45193a",
  badFill: "#d93a3a",
  warn: "#ffd15c",
  warnSoft: "#362c25",
};

export type Theme = typeof theme;
export const useTheme = (): Theme => theme;

/** Text on gold. */
export const INK = "#0a1a3f";

/** Gradients, used with `bgImage`. */
export const GRAD = {
  page: "linear-gradient(180deg, #08205c 0%, #041238 38%, #020a20 100%)",
  card: "linear-gradient(160deg, #10255a 0%, #0a1a43 60%, #08153a 100%)",
  hero: "linear-gradient(125deg, #3a1fa8 0%, #122a72 45%, #1557cf 100%)",
  purple: "linear-gradient(120deg, #4c1fc4 0%, #24146b 55%, #150f4a 100%)",
  button: "linear-gradient(180deg, #3b82ff 0%, #1159f5 100%)",
  gold: "linear-gradient(180deg, #ffd75e 0%, #ffbd1f 100%)",
  blue: "linear-gradient(145deg, #45a1ff 0%, #1457ea 100%)",
  orange: "linear-gradient(145deg, #ffb52e 0%, #f4511e 100%)",
  violet: "linear-gradient(145deg, #a855f7 0%, #5b21d6 100%)",
  green: "linear-gradient(145deg, #34d987 0%, #0c8d55 100%)",
} as const;
export const bgImage = (g: string) => ({ experimental_backgroundImage: g });

/** Dots thrown out when an answer is right. */
export const CONFETTI = ["#45a1ff", "#ffc53d", "#34d987", "#a855f7"];

/** Mukta also covers Hindi (Devanagari). Loaded in app/_layout.tsx. */
export const HEAD = "Mukta";
export const BODY = "Mukta";
