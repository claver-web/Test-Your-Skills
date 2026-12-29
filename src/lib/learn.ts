import { charged } from "./accounts";
import { generateStructured } from "./llm";
import { ALL_CHAPTERS, TRACKS, getChapter, getTrack, type Chapter } from "./curriculum";
import { getDB, mutate } from "./db";
import { LessonSchema, type Lesson } from "./learn-types";
import { SEED_LESSONS } from "./seed-lessons";

/* ───────────────────────── Lesson content ───────────────────────── */

const TEACHER = `You are a warm, brilliant school-and-coaching teacher who has trained thousands of students to clear UPSC, SSC (CGL/CHSL/MTS), Railway (RRB NTPC/Group D) and Banking (IBPS/SBI) exams. You teach from absolute zero and you make learning fun.

Write one complete lesson for the chapter you are given.

Teaching style:
- Plain, friendly language an adult beginner can follow. Short sentences. Indian everyday examples (₹, trains, cricket, chai, shops). A touch of humour is welcome; never childish.
- hook: 2-3 lively sentences that show why this topic matters in real life or in the exam.
- objectives: 3-4 "by the end you can…" points.
- concepts: 3-5 concepts ordered from the very basic to the more advanced. Each explained from scratch, with a tiny example inside the explanation. Use markdown (bold, bullet lists, small tables). formula = the rule in one line, or "" if none.
- tricks: 3-5 genuine exam shortcuts or mnemonics (only ones that are correct).
- examples: 3-4 fully worked examples that go from easy to exam-level. Each has numbered, tiny steps: one idea per step, show every calculation, then the answer.
- mistakes: 3-4 common traps students fall into in real exams.
- recap: 4-6 one-line takeaways.
- memory_aid: one catchy mnemonic or rhyme.
- quiz: exactly 8 MCQs, 4 options each, answer_index 0-based: 3 basic, 3 intermediate, 2 advanced, in the style of SSC/UPSC/Bank/Railway papers. Spread the correct answer across positions. Give each a short explanation.

Accuracy is critical:
- Recompute every calculation yourself before writing it. Every worked example and every quiz answer must be correct, and exactly one option must be correct.
- For factual subjects (history, polity, geography, economy, science, environment) include only well-established facts: no guessed dates, numbers or article numbers. If you are unsure of a detail, leave it out.
- Stay within what is examined in Indian competitive exams for this chapter.`;

export async function ensureLesson(id: string): Promise<Lesson & { source: "ai" | "builtin" }> {
  const db = getDB();
  const cached = db.learn.lessons[id];
  if (cached) return cached;

  const ch = getChapter(id);
  if (!ch) throw new Error("Unknown chapter");

  const seed = SEED_LESSONS[id];
  if (seed) {
    const l = { ...seed, source: "builtin" as const };
    mutate((d) => {
      d.learn.lessons[id] = l;
    });
    return l;
  }

  const lesson = await generateLesson(ch);
  const stored = { ...lesson, source: "ai" as const };
  mutate((d) => {
    d.learn.lessons[id] = stored;
  });
  return stored;
}

async function generateLesson(ch: Chapter): Promise<Lesson> {
  const track = getTrack(ch.track)!;
  const level = ch.level === 1 ? "BASIC (assume the student is a beginner)" : ch.level === 2 ? "INTERMEDIATE (core exam question types)" : "ADVANCED (tricky, multi-step, topper level)";
  const res = await charged(() =>
    generateStructured({
    system: TEACHER,
    prompt: `Subject: ${track.title}\nChapter: ${ch.title}\nWhat it covers: ${ch.blurb}\nLevel: ${level}\n\nWrite the full lesson now.`,
    schema: LessonSchema,
    maxTokens: 16000,
    }),
  );
  if (res.status === "refused") throw new Error("The AI declined to write this lesson.");
  const lesson = res.data;
  if (!lesson) throw new Error("The lesson came back incomplete. Please try again.");
  // validate quiz integrity; drop any malformed question rather than teach something broken
  lesson.quiz = lesson.quiz.filter((q) => q.options.length >= 2 && Number.isInteger(q.answer_index) && q.answer_index >= 0 && q.answer_index < q.options.length);
  if (lesson.quiz.length < 3) throw new Error("The lesson quiz was incomplete. Please try again.");
  return lesson;
}

export function deleteLesson(id: string) {
  mutate((d) => {
    delete d.learn.lessons[id];
  });
}

/* ───────────────────────── XP, levels, streaks, badges ───────────────────────── */

export const LEVEL_TITLES = ["Beginner", "Aspirant", "Learner", "Scholar", "Strategist", "Achiever", "Topper", "Officer", "Legend"];
export const levelOf = (xp: number) => Math.floor(Math.sqrt(xp / 40)) + 1;
export const xpForLevel = (lvl: number) => 40 * (lvl - 1) ** 2;
export const levelTitle = (lvl: number) => LEVEL_TITLES[Math.min(LEVEL_TITLES.length - 1, lvl - 1)];

const dayKey = (d = new Date()) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

export function learnStreak(days: string[]): number {
  const set = new Set(days);
  const cur = new Date();
  if (!set.has(dayKey(cur))) cur.setDate(cur.getDate() - 1);
  let n = 0;
  while (set.has(dayKey(cur))) {
    n++;
    cur.setDate(cur.getDate() - 1);
  }
  return n;
}

export interface Badge {
  id: string;
  name: string;
  emoji: string;
  desc: string;
}

export const BADGES: (Badge & { test: (s: ReturnType<typeof snapshot>) => boolean })[] = [
  { id: "first", name: "First Step", emoji: "👣", desc: "Complete your first chapter", test: (s) => s.completed >= 1 },
  { id: "five", name: "On a Roll", emoji: "🔥", desc: "Complete 5 chapters", test: (s) => s.completed >= 5 },
  { id: "twenty", name: "Scholar", emoji: "🎓", desc: "Complete 20 chapters", test: (s) => s.completed >= 20 },
  { id: "perfect", name: "Perfectionist", emoji: "💎", desc: "Score 100% in a chapter quiz", test: (s) => s.perfect >= 1 },
  { id: "streak3", name: "3-Day Streak", emoji: "📅", desc: "Learn 3 days in a row", test: (s) => s.streak >= 3 },
  { id: "streak7", name: "Week Warrior", emoji: "⚔️", desc: "Learn 7 days in a row", test: (s) => s.streak >= 7 },
  { id: "speed", name: "Speed Demon", emoji: "⚡", desc: "Score 15+ in a speed drill", test: (s) => s.bestDrill >= 15 },
  { id: "xp500", name: "XP Hunter", emoji: "🏹", desc: "Earn 500 XP", test: (s) => s.xp >= 500 },
  { id: "trackmaster", name: "Track Master", emoji: "🏆", desc: "Finish every chapter in a subject", test: (s) => s.trackMastered >= 1 },
];

function snapshot() {
  const l = getDB().learn;
  const prog = Object.entries(l.progress);
  const done = new Set(prog.filter(([, p]) => p.status === "completed").map(([id]) => id));
  return {
    completed: done.size,
    perfect: prog.filter(([, p]) => p.bestScore >= 100).length,
    streak: learnStreak(l.days),
    bestDrill: Math.max(0, ...Object.values(l.drillBest)),
    xp: l.xp,
    trackMastered: (ALL_CHAPTERS.length ? [...new Set(ALL_CHAPTERS.map((c) => c.track))] : []).filter((t) => getTrack(t)!.chapters.every((c) => done.has(c.id))).length,
  };
}

export const earnedBadges = () => {
  const s = snapshot();
  return BADGES.filter((b) => b.test(s)).map(({ test: _t, ...b }) => b);
};

export const PASS_MARK = 60;

function touchDay(d: { learn: { days: string[] } }) {
  const k = dayKey();
  if (!d.learn.days.includes(k)) d.learn.days.push(k);
  d.learn.days = d.learn.days.slice(-400);
}

export function markStarted(chapterId: string) {
  mutate((d) => {
    const p = d.learn.progress[chapterId];
    if (!p) d.learn.progress[chapterId] = { status: "started", bestScore: 0, lastScore: 0, attempts: 0, lastAt: new Date().toISOString() };
    touchDay(d);
  });
}

export interface QuizResult {
  chapterId: string;
  correct: number;
  total: number;
}

export function submitQuiz(kind: "chapter" | "revision", results: QuizResult[]) {
  const before = new Set(earnedBadges().map((b) => b.id));
  const lvlBefore = levelOf(getDB().learn.xp);
  let gained = 0;
  const outcome: { chapterId: string; score: number; completedNow: boolean }[] = [];

  mutate((d) => {
    for (const r of results) {
      if (!getChapter(r.chapterId) || r.total <= 0) continue;
      const correct = Math.max(0, Math.min(r.total, Math.floor(r.correct)));
      const score = Math.round((correct / r.total) * 100);
      const prev = d.learn.progress[r.chapterId];
      const wasDone = prev?.status === "completed";
      const p = prev ?? { status: "started" as const, bestScore: 0, lastScore: 0, attempts: 0, lastAt: "" };
      p.attempts++;
      p.lastScore = score;
      p.lastAt = new Date().toISOString();
      p.bestScore = Math.max(p.bestScore, score);
      gained += correct * 10;
      let completedNow = false;
      if (kind === "chapter" && score >= PASS_MARK && !wasDone) {
        p.status = "completed";
        p.completedAt = p.lastAt;
        completedNow = true;
        gained += 50;
        if (score === 100) gained += 25;
      }
      d.learn.progress[r.chapterId] = p;
      outcome.push({ chapterId: r.chapterId, score, completedNow });
    }
    d.learn.xp += gained;
    touchDay(d);
  });

  const after = getDB().learn.xp;
  return {
    xpGained: gained,
    xp: after,
    level: levelOf(after),
    leveledUp: levelOf(after) > lvlBefore,
    title: levelTitle(levelOf(after)),
    outcome,
    newBadges: earnedBadges().filter((b) => !before.has(b.id)),
  };
}

export function submitDrill(kind: string, correct: number, total: number) {
  const before = new Set(earnedBadges().map((b) => b.id));
  const c = Math.max(0, Math.min(200, Math.floor(correct)));
  const t = Math.max(c, Math.min(200, Math.floor(total)));
  let gained = c * 2 + (t >= 10 && c / t >= 0.9 ? 20 : 0);
  mutate((d) => {
    d.learn.xp += gained;
    d.learn.drillPlays++;
    d.learn.drillBest[kind] = Math.max(d.learn.drillBest[kind] ?? 0, c);
    touchDay(d);
  });
  const xp = getDB().learn.xp;
  return { xpGained: gained, xp, level: levelOf(xp), title: levelTitle(levelOf(xp)), best: getDB().learn.drillBest[kind], newBadges: earnedBadges().filter((b) => !before.has(b.id)) };
}

/** Per-track learning performance. */
export function trackSummary(trackId: string) {
  const t = getTrack(trackId)!;
  const prog = getDB().learn.progress;
  const done = t.chapters.filter((c) => prog[c.id]?.status === "completed");
  const attempted = t.chapters.filter((c) => (prog[c.id]?.attempts ?? 0) > 0);
  const avg = attempted.length ? Math.round(attempted.reduce((n, c) => n + prog[c.id].bestScore, 0) / attempted.length) : 0;
  const weak = attempted.filter((c) => prog[c.id].bestScore < 70).sort((a, b) => prog[a.id].bestScore - prog[b.id].bestScore);
  const next = t.chapters.find((c) => prog[c.id]?.status !== "completed");
  return { track: t, total: t.chapters.length, done: done.length, avg, weak, next, started: t.chapters.filter((c) => prog[c.id]).length };
}

/** The most recently opened unfinished chapter, if any. */
export function resumeChapter(): Chapter | undefined {
  const recent = Object.entries(getDB().learn.progress)
    .filter(([, p]) => p.status === "started")
    .sort((a, b) => b[1].lastAt.localeCompare(a[1].lastAt))[0];
  return recent ? getChapter(recent[0]) : undefined;
}

/** What to study next: the unfinished chapter, else the first one not completed yet. */
export function nextChapter(): Chapter {
  const prog = getDB().learn.progress;
  return resumeChapter() ?? TRACKS[0].chapters.find((c) => prog[c.id]?.status !== "completed") ?? TRACKS[0].chapters[0];
}
