import { getDB } from "./db";
import { scoreSession } from "./sessions";
import { computeStats } from "./stats";

/** The figures on the Analytics page, for one exam and stretch of time. */
export const RANGES = { "7": "Last 7 days", "30": "Last 30 days", all: "All time" } as const;
export type Range = keyof typeof RANGES;
export interface Point {
  label: string;
  value: number;
  note: string;
}

const DAY = 86400_000;
/** A day in India, as YYYY-MM-DD. */
const dayOf = (iso: string) => new Date(Date.parse(iso) + 5.5 * 3600_000).toISOString().slice(0, 10);
const short = (iso: string) => new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", timeZone: "Asia/Kolkata" });
const pct = (right: number, all: number) => (all ? Math.round((right / all) * 1000) / 10 : 0);

export function analytics({ exam, range, view }: { exam?: string; range: Range; view: "tests" | "days" }) {
  const db = getDB();
  const byId = new Map(db.questions.map((q) => [q.id, q]));
  const since = range === "all" ? 0 : Date.now() - Number(range) * DAY;
  const fits = (id: string) => !exam || byId.get(id)?.exam === exam;
  const attempts = db.attempts.filter((a) => Date.parse(a.at) >= since && fits(a.questionId));
  // A test belongs to an exam when most of its questions do.
  const sessions = db.sessions.filter((s) => Date.parse(s.createdAt) >= since && (!exam || s.questionIds.filter(fits).length * 2 > s.questionIds.length));
  const stats = computeStats({ ...db, attempts, sessions });
  const overall = computeStats(db);

  // Accuracy this week against the week before, when both have enough answers to compare.
  const answered = db.attempts.filter((a) => a.selected !== null && byId.has(a.questionId));
  const week = (from: number, to: number) => answered.filter((a) => Date.parse(a.at) >= Date.now() - from * DAY && Date.parse(a.at) < Date.now() - to * DAY);
  const [now, before] = [week(7, 0), week(14, 7)];
  const right = (l: typeof answered) => pct(l.filter((a) => a.correct).length, l.length);
  const change = now.length >= 5 && before.length >= 5 ? Math.round((right(now) - right(before)) * 10) / 10 : null;

  const days = [...new Set(answered.map((a) => dayOf(a.at)))].sort();
  let longest = 0;
  for (let i = 0, run = 0; i < days.length; i++) {
    run = i && Date.parse(days[i]) - Date.parse(days[i - 1]) === DAY ? run + 1 : 1;
    longest = Math.max(longest, run);
  }

  const tests = sessions.filter((s) => s.mode === "test" && s.finishedAt).sort((a, b) => a.finishedAt!.localeCompare(b.finishedAt!));
  let points: Point[];
  if (view === "tests") {
    points = tests.slice(-12).map((s) => {
      const r = scoreSession(s, byId);
      return { label: short(s.finishedAt!), value: Math.max(0, pct(r.score, r.total)), note: `${s.title}: ${r.score} of ${r.total}` };
    });
  } else {
    const perDay = new Map<string, { n: number; c: number }>();
    for (const a of attempts) {
      if (a.selected === null || !byId.has(a.questionId)) continue;
      const d = perDay.get(dayOf(a.at)) ?? { n: 0, c: 0 };
      d.n++;
      if (a.correct) d.c++;
      perDay.set(dayOf(a.at), d);
    }
    points = [...perDay].sort((a, b) => a[0].localeCompare(b[0])).slice(-14).map(([d, x]) => ({ label: short(d), value: pct(x.c, x.n), note: `${x.c} of ${x.n} right` }));
  }

  return {
    stats,
    change,
    longest: Math.max(longest, overall.streakDays),
    streak: overall.streakDays,
    everAttempted: overall.attempted,
    testsThisWeek: db.sessions.filter((s) => s.mode === "test" && s.finishedAt && Date.parse(s.finishedAt) >= Date.now() - 7 * DAY).length,
    mocks: tests.filter((s) => s.exam).length,
    tests: tests.length,
    points,
    exams: [...new Set(db.attempts.map((a) => byId.get(a.questionId)?.exam).filter((x): x is string => !!x))].sort(),
  };
}
