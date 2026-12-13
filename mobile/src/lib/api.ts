import { fetch } from "expo/fetch";
import { API_URL } from "./config";

/** The sign-in token. The auth provider sets it; every request sends it. */
let token: string | null = null;
let onSignedOut: (() => void) | null = null;

export const setToken = (t: string | null) => {
  token = t;
};
export const getToken = () => token;
export const setOnSignedOut = (fn: (() => void) | null) => {
  onSignedOut = fn;
};

export class ApiError extends Error {
  constructor(
    public status: number,
    message: string,
    public code?: string,
  ) {
    super(message);
  }
}

const headers = (extra?: Record<string, string>): Record<string, string> => ({
  ...(token ? { Authorization: `Bearer ${token}` } : {}),
  ...extra,
});

async function fail(res: Awaited<ReturnType<typeof fetch>>): Promise<never> {
  const j = (await res.json().catch(() => ({}))) as { error?: string; code?: string };
  if (res.status === 401 && token) onSignedOut?.();
  throw new ApiError(res.status, j.error || (res.status === 402 ? "You have used all your AI uses." : `Something went wrong (${res.status}).`), j.code);
}

/** JSON request to the backend. Throws ApiError with a message that is safe to show. */
export async function api<T>(path: string, init?: { method?: string; body?: unknown }): Promise<T> {
  let res;
  try {
    res = await fetch(API_URL + path, {
      method: init?.method ?? (init?.body !== undefined ? "POST" : "GET"),
      headers: headers(init?.body !== undefined ? { "Content-Type": "application/json" } : undefined),
      body: init?.body !== undefined ? JSON.stringify(init.body) : undefined,
    });
  } catch {
    throw new ApiError(0, `Cannot reach the server at ${API_URL}. Check your connection and the server address.`);
  }
  if (!res.ok) return fail(res);
  return (await res.json()) as T;
}

/**
 * A request whose answer streams back as one JSON object per line (Guru chat, news fetch).
 * `onEvent` is called as each line arrives.
 */
export async function streamNdjson<E>(path: string, body: unknown, onEvent: (e: E) => void, signal?: AbortSignal): Promise<void> {
  let res;
  try {
    res = await fetch(API_URL + path, { method: "POST", headers: headers({ "Content-Type": "application/json", Accept: "application/x-ndjson" }), body: JSON.stringify(body), signal });
  } catch (e) {
    if ((e as Error).name === "AbortError") return;
    throw new ApiError(0, `Cannot reach the server at ${API_URL}.`);
  }
  if (!res.ok) return fail(res);
  if (!res.body) throw new ApiError(0, "The server sent no data.");
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buf = "";
  const flush = (final: boolean) => {
    let i: number;
    while ((i = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, i).trim();
      buf = buf.slice(i + 1);
      if (line) onEvent(JSON.parse(line) as E);
    }
    if (final && buf.trim()) onEvent(JSON.parse(buf.trim()) as E);
  };
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += decoder.decode(value, { stream: true });
    flush(false);
  }
  buf += decoder.decode();
  flush(true);
}

export { API_URL, headers as authHeaders };
