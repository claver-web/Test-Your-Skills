import { z } from "zod";
import { DIFFICULTIES, SUBJECTS } from "./taxonomy";

export const ExtractedQuestionSchema = z.object({
  question: z.string(),
  options: z.array(z.string()),
  answer_index: z.number(),
  answer_source: z.enum(["document", "solved"]),
  explanation: z.string(),
  subject: z.enum(SUBJECTS),
  topic: z.string(),
  difficulty: z.enum(DIFFICULTIES),
  exam: z.string(),
  year: z.number(),
  source_label: z.string(),
});

export const ExtractionSchema = z.object({ questions: z.array(ExtractedQuestionSchema) });

/** Loose shape so the heuristic parser can leave subject/topic empty. */
export type ExtractedQuestion = Omit<z.infer<typeof ExtractedQuestionSchema>, "subject"> & { subject: string };
