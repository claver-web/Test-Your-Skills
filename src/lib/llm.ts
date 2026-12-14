import Anthropic from "@anthropic-ai/sdk";
import { zodOutputFormat } from "@anthropic-ai/sdk/helpers/zod";
import { GoogleGenAI } from "@google/genai";
import { z } from "zod";
import type { Buffer } from "node:buffer";
import { activeProvider, geminiKey, getClient, MODEL, NoApiKeyError } from "./ai";

/* ───────────────────────── Gemini client + model discovery ───────────────────────── */

let _gemini: GoogleGenAI | null = null;
export function gemini(): GoogleGenAI {
  if (!geminiKey()) throw new NoApiKeyError();
  // v1beta is required for function calling, Google Search grounding and JSON schemas
  return (_gemini ??= new GoogleGenAI({ apiKey: geminiKey(), apiVersion: "v1beta" }));
}

let modelsPromise: Promise<string[]> | null = null;
let goodModel: { name: string; until: number } | null = null;

/** Stable "gemini-X-flash" models this key can use, newest first. GEMINI_MODEL, if set, is the only candidate. */
export function geminiModels(): Promise<string[]> {
  if (process.env.GEMINI_MODEL) return Promise.resolve([process.env.GEMINI_MODEL]);
  return (modelsPromise ??= (async () => {
    const found: { name: string; v: number; lite: boolean; preview: boolean }[] = [];
    try {
      const pager = await gemini().models.list({ config: { pageSize: 100 } });
      for await (const m of pager) {
        const name = (m.name ?? "").replace(/^models\//, "");
        const hit = /^gemini-(\d+(?:\.\d+)?)-flash(-lite)?(-preview(?:-\d{2}-\d{2,4})?)?$/.exec(name); // previews only; never -tts, -image, -live or other special models
        if (!hit || (m.supportedActions && !m.supportedActions.includes("generateContent"))) continue;
        found.push({ name, v: parseFloat(hit[1]), lite: !!hit[2], preview: !!hit[3] });
      }
    } catch {
      /* fall through to the defaults */
    }
    // Stable Flash first (newest first), then Flash-Lite, then previews. Each model has its own quota, so any one
    // that still has room will do when the others are busy or used up.
    const list = found
      .sort((a, b) => Number(a.preview) - Number(b.preview) || Number(a.lite) - Number(b.lite) || b.v - a.v)
      .map((f) => f.name);
    for (const d of ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-flash-latest", "gemini-flash-lite-latest"]) if (!list.includes(d)) list.push(d);
    return list;
  })());
}

/** The model is retired or closed to this key (404). Another model will do. */
const isGone = (e: unknown) => (e as { status?: number })?.status === 404 || /no longer available|is not found for API version|NOT_FOUND/i.test(e instanceof Error ? e.message : "");

/** Errors where trying a different model can help. */
const isBusy = (e: unknown) => {
  const status = (e as { status?: number })?.status;
  const msg = e instanceof Error ? e.message : "";
  return status === 503 || status === 429 || status === 500 || status === 504 || isGone(e) || /overload|high demand|UNAVAILABLE|RESOURCE_EXHAUSTED/i.test(msg);
};

/**
 * Run a Gemini call, moving to the next-best model when one is overloaded or rate limited.
 * The model that worked is remembered for 10 minutes.
 */
/** Probe candidates in parallel with a 1-token request and take the first that answers. */
async function probeModels(all: string[]): Promise<string> {
  if (all.length === 1 && process.env.GEMINI_MODEL) return all[0];
  const ai = gemini();
  const attempt = async (model: string) => {
    await ai.models.generateContent({ model, contents: "ok", config: { maxOutputTokens: 8, httpOptions: { timeout: 20_000 } } });
    return model;
  };
  // Ask 8 models at once and take the first that answers. If none of them can, try the next 8, and so on,
  // so a model with room left is found however far down the list it is.
  const errors: unknown[] = [];
  for (let i = 0; i < all.length; i += 8) {
    try {
      return await Promise.any(
        all.slice(i, i + 8).map((m) =>
          attempt(m).catch((e) => {
            if (isBusy(e)) resting.set(m, Date.now() + (restFor(e)));
            throw e;
          }),
        ),
      );
    } catch (e) {
      errors.push(...((e as AggregateError).errors ?? [e]));
    }
  }
  // If every model failed for a non-capacity reason (bad key, bad request) surface that error.
  throw errors.find((x) => !isBusy(x)) ?? errors[0];
}

/** Models that just ran out of quota or were overloaded, and until when they are skipped. */
const resting = new Map<string, number>();
/** How long to skip a model after this error: a retired model for a day, used-up quota for 30 minutes, an overload for a minute. */
const restFor = (e: unknown): number => (isGone(e) ? 24 * 3600_000 : isQuota(e) ? 30 * 60_000 : 60_000);
const isQuota = (e: unknown) => (e as { status?: number })?.status === 429 || /RESOURCE_EXHAUSTED|quota/i.test(e instanceof Error ? e.message : "");

export async function withGemini<T>(fn: (model: string) => Promise<T>): Promise<T> {
  const all = await geminiModels();
  const tried = new Set<string>();
  let lastErr: unknown;
  const maxTries = Math.min(all.length, 8);
  for (let round = 0; round < maxTries; round++) {
    const now = Date.now();
    let candidates = all.filter((m) => !tried.has(m) && (resting.get(m) ?? 0) < now);
    if (!candidates.length) candidates = all.filter((m) => !tried.has(m)); // all were resting: quota may be back, so try anyway
    if (!candidates.length) break;
    let model: string;
    if (goodModel && goodModel.until > now && candidates.includes(goodModel.name)) model = goodModel.name;
    else {
      model = await probeModels(candidates);
      goodModel = { name: model, until: now + 10 * 60_000 };
    }
    try {
      return await fn(model);
    } catch (e) {
      if (!isBusy(e)) throw e;
      lastErr = e;
      tried.add(model);
      // Used-up quota takes a long time to come back; an overloaded model usually recovers within a minute.
      resting.set(model, Date.now() + (restFor(e)));
      goodModel = null;
    }
  }
  throw lastErr;
}

/* ───────────────────────── Structured JSON generation ───────────────────────── */

export type StructuredStatus = "ok" | "refused" | "truncated" | "invalid";

export async function generateStructured<T>(opts: {
  system: string;
  prompt: string;
  schema: z.ZodType<T>;
  /** Optional PDF (base64) attached before the prompt, for scanned documents. */
  pdfBase64?: string;
  /** A PDF already uploaded to Gemini's Files API (no size limit worries). Gemini only. */
  pdfUri?: string;
  maxTokens?: number;
}): Promise<{ data: T | null; status: StructuredStatus }> {
  const provider = activeProvider();
  if (!provider) throw new NoApiKeyError();

  if (provider === "anthropic") {
    const client = getClient();
    const content: Anthropic.ContentBlockParam[] = [
      ...(opts.pdfBase64
        ? [{ type: "document" as const, source: { type: "base64" as const, media_type: "application/pdf" as const, data: opts.pdfBase64 }, cache_control: { type: "ephemeral" as const } }]
        : []),
      { type: "text", text: opts.prompt },
    ];
    const res = await client.messages.parse({
      model: MODEL,
      max_tokens: opts.maxTokens ?? 16000,
      system: opts.system,
      messages: [{ role: "user", content }],
      output_config: { format: zodOutputFormat(opts.schema as never) },
    });
    if (res.stop_reason === "refusal") return { data: null, status: "refused" };
    if (res.stop_reason === "max_tokens") return { data: null, status: "truncated" };
    return res.parsed_output ? { data: res.parsed_output as T, status: "ok" } : { data: null, status: "invalid" };
  }

  // Gemini
  const { $schema: _s, ...jsonSchema } = z.toJSONSchema(opts.schema) as Record<string, unknown>;
  const res = await withGemini((model) =>
    gemini().models.generateContent({
      model,
      contents: [
        {
          role: "user",
          parts: [...(opts.pdfUri ? [{ fileData: { mimeType: "application/pdf", fileUri: opts.pdfUri } }] : opts.pdfBase64 ? [{ inlineData: { mimeType: "application/pdf", data: opts.pdfBase64 } }] : []), { text: opts.prompt }],
        },
      ],
      config: {
        systemInstruction: opts.system,
        responseMimeType: "application/json",
        responseJsonSchema: jsonSchema,
        maxOutputTokens: Math.max(opts.maxTokens ?? 16000, 32000),
      },
    }),
  );
  const finish = res.candidates?.[0]?.finishReason as string | undefined;
  if (res.promptFeedback?.blockReason || finish === "SAFETY" || finish === "PROHIBITED_CONTENT" || finish === "BLOCKLIST") return { data: null, status: "refused" };
  if (finish === "MAX_TOKENS") return { data: null, status: "truncated" };
  try {
    const parsed = opts.schema.safeParse(JSON.parse(res.text ?? ""));
    return parsed.success ? { data: parsed.data, status: "ok" } : { data: null, status: "invalid" };
  } catch {
    return { data: null, status: "invalid" };
  }
}

/* ───────────────────────── Web research ───────────────────────── */

export interface ResearchResult {
  text: string;
  sources: { title: string; url: string }[];
}

export async function research(opts: { system: string; prompt: string; onStatus: (m: string) => void }): Promise<ResearchResult> {
  const provider = activeProvider();
  if (!provider) throw new NoApiKeyError();
  return provider === "anthropic" ? researchAnthropic(opts) : researchGemini(opts);
}

async function researchAnthropic({ system, prompt, onStatus }: { system: string; prompt: string; onStatus: (m: string) => void }): Promise<ResearchResult> {
  const client = getClient();
  const messages: Anthropic.MessageParam[] = [{ role: "user", content: prompt }];
  const sources = new Map<string, { title: string; url: string }>();
  let text = "";

  for (let turn = 0; turn < 6; turn++) {
    const stream = client.messages.stream({
      model: MODEL,
      max_tokens: 32000,
      system,
      thinking: { type: "adaptive" },
      tools: [{ type: "web_search_20260209", name: "web_search", max_uses: 10 }],
      messages,
    });
    for await (const ev of stream) {
      if (ev.type === "content_block_start" && ev.content_block.type === "server_tool_use") onStatus("Searching the web…");
    }
    const msg = await stream.finalMessage();

    for (const block of msg.content) {
      if (block.type === "server_tool_use") {
        const input = block.input as { query?: string } | undefined;
        if (input?.query) onStatus(`Searched: ${input.query}`);
      } else if (block.type === "web_search_tool_result" && Array.isArray(block.content)) {
        for (const r of block.content) if (r.type === "web_search_result") sources.set(r.url, { title: r.title ?? r.url, url: r.url });
        onStatus(`Reading ${sources.size} source${sources.size === 1 ? "" : "s"}…`);
      }
    }
    if (msg.stop_reason === "refusal") throw new Error("The AI declined this research request.");
    if (msg.stop_reason === "pause_turn") {
      messages.push({ role: "assistant", content: msg.content });
      continue;
    }
    text = msg.content.filter((b): b is Anthropic.TextBlock => b.type === "text").map((b) => b.text).join("\n");
    if (msg.stop_reason === "max_tokens") onStatus("Response was long; using what was completed.");
    break;
  }
  return { text, sources: [...sources.values()].slice(0, 30) };
}

async function researchGemini({ system, prompt, onStatus }: { system: string; prompt: string; onStatus: (m: string) => void }): Promise<ResearchResult> {
  onStatus("Searching the web with Google…");
  const res = await withGemini((model) =>
    gemini().models.generateContent({
      model,
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      config: { systemInstruction: system, tools: [{ googleSearch: {} }], maxOutputTokens: 32000 },
    }),
  );
  if (res.promptFeedback?.blockReason) throw new Error("The AI declined this research request.");
  const gm = res.candidates?.[0]?.groundingMetadata;
  gm?.webSearchQueries?.forEach((q) => onStatus(`Searched: ${q}`));
  const sources = new Map<string, { title: string; url: string }>();
  for (const c of gm?.groundingChunks ?? []) if (c.web?.uri) sources.set(c.web.uri, { title: c.web.title ?? c.web.uri, url: c.web.uri });
  onStatus(`Read ${sources.size} source${sources.size === 1 ? "" : "s"}…`);
  return { text: res.text ?? "", sources: [...sources.values()].slice(0, 30) };
}

/** One-shot grounded lookup, used by Guru on Gemini (search can't be mixed with function calling there). */
export async function webLookup(query: string): Promise<string> {
  if (activeProvider() === "gemini") {
    const res = await withGemini((model) =>
      gemini().models.generateContent({
        model,
        contents: [{ role: "user", parts: [{ text: `Answer concisely with facts for an Indian government-exam student: ${query}` }] }],
        config: { tools: [{ googleSearch: {} }], maxOutputTokens: 2000 },
      }),
    );
    const srcs = (res.candidates?.[0]?.groundingMetadata?.groundingChunks ?? []).map((c) => c.web?.uri).filter(Boolean).slice(0, 4);
    return `${res.text ?? ""}${srcs.length ? `\nSources: ${srcs.join(", ")}` : ""}`;
  }
  return "Web lookup is only available as a separate tool on Gemini.";
}

/* ───────────────────────── Gemini Files API (large PDFs) ───────────────────────── */

export interface GeminiFile {
  name: string;
  uri: string;
}

/** Upload PDF bytes so Gemini can read its pages as images. Waits until the file is ready. */
export async function uploadPdfToGemini(pdf: Buffer, displayName: string): Promise<GeminiFile> {
  const ai = gemini();
  let f = await ai.files.upload({
    file: new Blob([new Uint8Array(pdf)], { type: "application/pdf" }),
    config: { mimeType: "application/pdf", displayName: displayName.slice(0, 100) },
  });
  for (let i = 0; i < 90 && f.state === "PROCESSING" && f.name; i++) {
    await new Promise((r) => setTimeout(r, 2000));
    f = await ai.files.get({ name: f.name });
  }
  if (f.state !== "ACTIVE" || !f.name || !f.uri) throw new Error("Gemini could not process this PDF for visual reading.");
  return { name: f.name, uri: f.uri };
}

export async function deleteGeminiFile(name: string): Promise<void> {
  try {
    await gemini().files.delete({ name });
  } catch {
    // Uploaded files expire by themselves after 48 hours.
  }
}
