import Anthropic from "@anthropic-ai/sdk";
import { ApiError as GeminiApiError } from "@google/genai";

export type Provider = "anthropic" | "gemini";

export const MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-5-5";

export const geminiKey = () => process.env.GEMINI_API_KEY || process.env.GOOGLE_API_KEY || "";
export const anthropicKey = () => process.env.ANTHROPIC_API_KEY || "";

/**
 * Which AI provider is active. LLM_PROVIDER=gemini|anthropic forces one (when its key exists);
 * otherwise Claude is used if its key is set, else Gemini.
 */
export function activeProvider(): Provider | null {
  const pref = process.env.LLM_PROVIDER?.toLowerCase();
  if (pref === "gemini" && geminiKey()) return "gemini";
  if (pref === "anthropic" && anthropicKey()) return "anthropic";
  if (anthropicKey()) return "anthropic";
  if (geminiKey()) return "gemini";
  return null;
}

export const hasApiKey = () => activeProvider() !== null;
export const providerLabel = () => (activeProvider() === "gemini" ? "Gemini" : activeProvider() === "anthropic" ? "Claude" : "none");

export class NoApiKeyError extends Error {
  constructor() {
    super("No AI key found. Add GEMINI_API_KEY (or ANTHROPIC_API_KEY) to .env.local and restart the dev server to enable AI features.");
  }
}

let _client: Anthropic | null = null;
export function getClient(): Anthropic {
  if (!anthropicKey()) throw new NoApiKeyError();
  return (_client ??= new Anthropic({ apiKey: anthropicKey() }));
}

/** Turn any thrown value into a short, user-presentable message. */
export function friendlyError(err: unknown): string {
  if (err instanceof NoApiKeyError) return err.message;
  if (err instanceof Anthropic.AuthenticationError) return "The Anthropic API key was rejected. Check ANTHROPIC_API_KEY.";
  if (err instanceof Anthropic.RateLimitError) return "Rate limited by the AI service. Wait a minute and try again.";
  if (err instanceof Anthropic.BadRequestError) return `The AI service rejected the request: ${err.message}`;
  if (err instanceof Anthropic.APIConnectionError) return "Could not reach the AI service. Check your internet connection.";
  if (err instanceof Anthropic.APIError) return `AI service error (${err.status}): ${err.message}`;
  if (err instanceof GeminiApiError) {
    if (err.status === 400 && /API key/i.test(err.message)) return "The Gemini API key was rejected. Check GEMINI_API_KEY.";
    if (err.status === 401 || err.status === 403) return "The Gemini API key was rejected or lacks access. Check GEMINI_API_KEY.";
    if (err.status === 429) return "Gemini rate limit or quota reached. Wait a minute and try again, or check your quota.";
    return `Gemini error (${err.status}): ${err.message.slice(0, 300)}`;
  }
  if (err instanceof Error && (/^Prisma/.test(err.name) || /^(P\d{4}|E[A-Z]+)$/.test(String((err as { code?: unknown }).code)))) {
    console.error(err);
    return "Something went wrong on the server. Please try again.";
  }
  return err instanceof Error ? err.message : "Unexpected error";
}
