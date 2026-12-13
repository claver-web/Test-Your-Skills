import { z } from "zod";

export const LessonSchema = z.object({
  /** A short, fun, real-life hook that makes the topic feel useful. */
  hook: z.string(),
  objectives: z.array(z.string()),
  concepts: z.array(
    z.object({
      title: z.string(),
      /** Markdown allowed (bold, lists, small tables). */
      explanation: z.string(),
      /** Key formula or rule; empty string when none. */
      formula: z.string(),
    }),
  ),
  tricks: z.array(z.string()),
  examples: z.array(
    z.object({
      question: z.string(),
      steps: z.array(z.string()),
      answer: z.string(),
    }),
  ),
  mistakes: z.array(z.string()),
  recap: z.array(z.string()),
  memory_aid: z.string(),
  quiz: z.array(
    z.object({
      question: z.string(),
      options: z.array(z.string()),
      answer_index: z.number(),
      explanation: z.string(),
      level: z.enum(["basic", "intermediate", "advanced"]),
    }),
  ),
});

export type Lesson = z.infer<typeof LessonSchema>;

export interface ChapterProgress {
  status: "started" | "completed";
  bestScore: number; // 0-100
  lastScore: number;
  attempts: number;
  lastAt: string;
  completedAt?: string;
}

export interface LearnState {
  progress: Record<string, ChapterProgress>;
  xp: number;
  /** yyyy-mm-dd days on which the student learned something */
  days: string[];
  /** cached lessons (AI generated or built-in) by chapter id */
  lessons: Record<string, Lesson & { source: "ai" | "builtin" }>;
  drillBest: Record<string, number>;
  drillPlays: number;
}

export const emptyLearn = (): LearnState => ({ progress: {}, xp: 0, days: [], lessons: {}, drillBest: {}, drillPlays: 0 });
