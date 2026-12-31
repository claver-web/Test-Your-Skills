import { SymbolView, type SymbolViewProps } from "expo-symbols";

type Pair = Extract<SymbolViewProps["name"], object>;
/** Apple's symbol on iPhone, Google's Material symbol on Android. */
const ICONS = {
  home: { ios: "house", android: "home" },
  practice: { ios: "checkmark.circle", android: "task_alt" },
  tests: { ios: "calendar", android: "calendar_month" },
  news: { ios: "newspaper", android: "newspaper" },
  person: { ios: "person", android: "person" },
  back: { ios: "arrow.left", android: "arrow_back" },
  next: { ios: "arrow.right", android: "arrow_forward" },
  right: { ios: "chevron.right", android: "chevron_right" },
  down: { ios: "chevron.down", android: "keyboard_arrow_down" },
  plus: { ios: "plus", android: "add" },
  minus: { ios: "minus", android: "remove" },
  close: { ios: "xmark", android: "close" },
  book: { ios: "book", android: "menu_book" },
  help: { ios: "questionmark.circle", android: "help" },
  palette: { ios: "paintpalette", android: "palette" },
  school: { ios: "graduationcap", android: "school" },
  timer: { ios: "timer", android: "timer" },
  clock: { ios: "clock", android: "schedule" },
  bolt: { ios: "bolt", android: "bolt" },
  clipboard: { ios: "checklist", android: "assignment_turned_in" },
  info: { ios: "info.circle", android: "info" },
  bulb: { ios: "lightbulb", android: "lightbulb" },
  list: { ios: "list.bullet", android: "checklist" },
  paper: { ios: "doc.text", android: "description" },
  warn: { ios: "exclamationmark.triangle", android: "warning" },
  chart: { ios: "chart.bar", android: "bar_chart" },
  trend: { ios: "chart.line.uptrend.xyaxis", android: "trending_up" },
  trophy: { ios: "trophy", android: "trophy" },
  chat: { ios: "bubble.left.and.bubble.right", android: "forum" },
  upload: { ios: "square.and.arrow.up", android: "upload_file" },
  signOut: { ios: "rectangle.portrait.and.arrow.right", android: "logout" },
  star: { ios: "star", android: "star" },
  route: { ios: "map", android: "route" },
  send: { ios: "paperplane", android: "send" },
  globe: { ios: "globe", android: "public" },
  flag: { ios: "flag", android: "flag" },
  bookmark: { ios: "bookmark", android: "bookmark_add" },
  bookmarkOn: { ios: "bookmark.fill", android: "bookmark_added" },
  history: { ios: "clock.arrow.circlepath", android: "history" },
  check: { ios: "checkmark", android: "check" },
  play: { ios: "play", android: "play_arrow" },
  quiz: { ios: "questionmark.bubble", android: "quiz" },
} satisfies Record<string, Pair>;
export type IconName = keyof typeof ICONS;

export function Icon({ name, size = 24, color = "#ffffff" }: { name: IconName; size?: number; color?: string }) {
  const n: Pair = ICONS[name];
  return <SymbolView name={{ ...n, web: n.android }} size={size} tintColor={color} />;
}
