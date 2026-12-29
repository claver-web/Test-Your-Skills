import { api } from "./api";

export interface StartInput {
  filters?: { subject?: string; subjects?: string[] };
  count?: number;
  mode?: "practice" | "test";
  durationMin?: number;
  negativeMarking?: number;
  pool?: "all" | "unattempted" | "wrong" | "weak";
  title?: string;
  questionIds?: string[];
}

/** Create a practice or test session on the server and return its id. Throws with a readable message (for example when no questions match). */
export async function startSession(input: StartInput): Promise<string> {
  const r = await api<{ id: string }>("/api/sessions", { body: { filters: {}, count: 10, mode: "practice", pool: "all", ...input } });
  return r.id;
}
