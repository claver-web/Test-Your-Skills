/** The line icons used across the site. */
const PATHS = {
  home: "M3 12l9-9 9 9M5 10v10h5v-6h4v6h5V10",
  practice: "M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z",
  tests: "M4 6h16v15H4V6zm0 5h16M8 3v5m8-5v5M8 15h2m4 0h2",
  news: "M4 5h13a2 2 0 012 2v12H6a2 2 0 01-2-2V5zm15 4h2v8a2 2 0 01-2 2M8 9h7M8 13h7",
  learn: "M12 3L2 8l10 5 10-5-10-5zM6 10.5V16c0 1.5 3 3 6 3s6-1.5 6-3v-5.5",
  questions: "M4 5a2 2 0 012-2h12a2 2 0 012 2v14a2 2 0 01-2 2H6a2 2 0 01-2-2V5zm4 4h8M8 13h8",
  person: "M12 12a4 4 0 100-8 4 4 0 000 8zM4 21a8 8 0 0116 0",
  admin: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4zm-3 9l2 2 4-4",
  clock: "M12 7v5l3 2M12 21a9 9 0 100-18 9 9 0 000 18z",
  next: "M5 12h14m-6-6l6 6-6 6",
  list: "M4 7l1.5 1.5L8 6m-4 9l1.5 1.5L8 14m4-6h8m-8 8h8",
  paper: "M6 3h8l4 4v14H6V3zm8 0v4h4M9 12h6m-6 4h6",
  warn: "M12 4L2.5 20h19L12 4zm0 6v4m0 3v.01",
  chart: "M5 20v-7m7 7V4m7 16v-10",
  flame: "M12 3c1 4 5 5.5 5 10a5 5 0 01-10 0c0-2 1-3 2-4 .5 1.500 1.500 2 2 2 .5-3-1-5 1-8z",
  trophy: "M8 4h8v6a4 4 0 01-8 0V4zM8 6H4c0 3 1.500 5 4 5m8-5h4c0 3-1.500 5-4 5m-4 3v4m-4 3h8",
  upload: "M12 16V4m-5 5l5-5 5 5M4 16v4h16v-4",
  star: "M12 3l2.800 5.700 6.200.900-4.500 4.400 1.100 6.200L12 17.300 6.400 20.200l1.100-6.200L3 9.600l6.200-.900L12 3z",
  signOut: "M14 4H5v16h9M10 12h11m-4-4l4 4-4 4",
  target: "M12 21a9 9 0 100-18 9 9 0 000 18zm0-4a5 5 0 100-10 5 5 0 000 10zm0-4a1 1 0 100-2 1 1 0 000 2z",
  chat: "M4 5h16v11H9l-5 4V5zm4 4h8m-8 3h5",
};
export type IconName = keyof typeof PATHS;

export function Icon({ name, size = 22, className }: { name: IconName; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className ?? "shrink-0"} aria-hidden>
      <path d={PATHS[name]} />
    </svg>
  );
}
