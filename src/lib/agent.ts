import { z } from "zod";
import { research } from "./llm";
import { normalizeExtracted } from "./extract";
import type { ExtractedQuestion } from "./extract-types";
import type { Question } from "./types";

export interface PyqRequest {
  exam: string; // e.g. "SSC CGL", "UPSC Prelims", "IBPS PO", "RRB NTPC"
  year?: number;
  subject?: string;
  topic?: string;
  count: number;
}

export interface WebSource {
  title: string;
  url: string;
}

export type AgentEvent =
  | { type: "status"; message: string }
  | { type: "result"; questions: Omit<Question, "id" | "hash" | "createdAt">[]; sources: WebSource[]; notes: string };

const WebQuestion = z.object({
  question: z.string(),
  options: z.array(z.string()),
  answer_index: z.number(),
  explanation: z.string().default(""),
  subject: z.string().default(""),
  topic: z.string().default(""),
  difficulty: z.string().default("intermediate"),
  exam: z.string().default(""),
  year: z.number().default(0),
  source_label: z.string().default(""),
  source_url: z.string().default(""),
});
const WebResult = z.object({ questions: z.array(WebQuestion), notes: z.string().default("") });

const SYSTEM = `You are a research agent that finds REAL previous-year questions (PYQs) from Indian government exams (UPSC, SSC, Railway RRB, Banking IBPS/SBI/RBI, State PSC, Defence) on the public web, for a student's practice bank.

Process:
1. Search the web for the requested exam / year / subject. Prefer official or well-known sources (official exam bodies, Testbook, Adda247, BYJU'S Exam Prep, Jagran Josh, ClearIAS, Drishti IAS, GKToday, Oliveboard, etc.). Open several results and read the actual question text.
2. Only report a question if you actually saw its full text, all options, and the correct answer on a page you read. Never write questions from memory and never invent options, answers or years. If the correct answer is not shown on the page, skip the question.
3. Record exactly which exam, paper/shift and year each question appeared in (source_label, e.g. "SSC CGL 2022 Tier-1, 1 Dec 2022 Shift 2"). If the page does not state the year, set year to 0.
4. source_url must be the URL of the page where you read that question.
5. Write a short, accurate explanation (1-3 sentences). Classify subject (one of: History, Geography, Polity, Economy, General Science, Environment, Art & Culture, Current Affairs, Static GK, Quantitative Aptitude, Reasoning, English, Hindi, Computer, Banking Awareness, Comprehension, Other), a specific topic (1-4 words), and difficulty (basic, intermediate, advanced).
6. Strip option labels (A., (b)) from options. answer_index is 0-based.

When finished, reply with ONE JSON object in a \`\`\`json block and nothing after it:
{"questions":[{"question":"...","options":["...","...","...","..."],"answer_index":0,"explanation":"...","subject":"...","topic":"...","difficulty":"basic|intermediate|advanced","exam":"UPSC|SSC|Railway|Banking|State PSC|Defence|Other","year":2022,"source_label":"...","source_url":"https://..."}],"notes":"one or two sentences: what you found, what was missing, any caveats"}
If you could not find genuine questions, return an empty list and explain why in notes.`;

function extractJson(text: string): unknown {
  const fence = /```json\s*([\s\S]*?)```/i.exec(text);
  const candidate = fence ? fence[1] : text.slice(text.indexOf("{"), text.lastIndexOf("}") + 1);
  return JSON.parse(candidate);
}

export async function runPyqAgent(req: PyqRequest, emit: (e: AgentEvent) => void): Promise<void> {
  const target = [req.exam, req.year, req.subject && `subject: ${req.subject}`, req.topic && `topic: ${req.topic}`].filter(Boolean).join(" · ");
  emit({ type: "status", message: `Starting research: ${target}` });

  const { text: finalText, sources: found } = await research({
    system: SYSTEM,
    prompt: `Find up to ${req.count} genuine previous-year MCQs.\nExam: ${req.exam}\nYear: ${req.year ?? "any recent years (prefer the most recent available)"}\nSubject: ${req.subject ?? "any"}\nTopic: ${req.topic ?? "any"}\n\nOnly include questions you verified on a page you read.`,
    onStatus: (message) => emit({ type: "status", message }),
  });
  const sources = new Map<string, WebSource>(found.map((s) => [s.url, s]));

  emit({ type: "status", message: "Validating and classifying questions…" });
  let parsed: z.infer<typeof WebResult>;
  try {
    parsed = WebResult.parse(extractJson(finalText));
  } catch {
    throw new Error("The agent finished but did not return a readable list of questions. Try again with a narrower request (one exam + year).");
  }

  const known = new Set(sources.keys());
  const raw: ExtractedQuestion[] = parsed.questions.map((q) => ({
    question: q.question,
    options: q.options,
    answer_index: q.answer_index,
    answer_source: "document",
    explanation: q.explanation,
    subject: q.subject,
    topic: q.topic,
    difficulty: (["basic", "intermediate", "advanced"] as const).includes(q.difficulty as never) ? (q.difficulty as "basic") : "intermediate",
    exam: q.exam || req.exam,
    year: q.year,
    source_label: q.source_label,
  }));
  const questions = normalizeExtracted(
    raw,
    { exam: req.exam, subject: req.subject, year: req.year },
    { source: "web", docId: null, sourceName: `Web: ${req.exam}`, sourceUrl: null },
    (i) => {
      const u = parsed.questions[i]?.source_url;
      return u && known.has(u) ? u : u && /^https?:\/\//.test(u) ? u : null;
    },
  );

  emit({ type: "result", questions, sources: [...sources.values()].slice(0, 30), notes: parsed.notes });
}
