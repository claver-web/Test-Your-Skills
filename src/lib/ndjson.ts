/** Helper for streaming newline-delimited JSON events from route handlers. */
export function ndjson(
  run: (send: (event: unknown) => void) => Promise<void>,
  afterRun?: () => Promise<void>,
): Response {
  const enc = new TextEncoder();
  const stream = new ReadableStream({
    async start(controller) {
      const send = (event: unknown) => {
        try {
          controller.enqueue(enc.encode(JSON.stringify(event) + "\n"));
        } catch {
          /* client went away */
        }
      };
      try {
        await run(send);
      } catch (e) {
        send({ type: "error", message: e instanceof Error ? e.message : "Unexpected error" });
      } finally {
        try {
          await afterRun?.();
        } catch {
          send({ type: "error", message: "Could not persist the latest changes. Please retry." });
        }
        try {
          controller.close();
        } catch {
          /* already closed */
        }
      }
    },
  });
  return new Response(stream, {
    headers: { "Content-Type": "application/x-ndjson; charset=utf-8", "Cache-Control": "no-store", "X-Accel-Buffering": "no" },
  });
}

/** Client-side reader: calls onEvent for every parsed line. */
export async function readNdjson(res: Response, onEvent: (e: any) => void) {
  if (!res.body) throw new Error("No response body");
  const reader = res.body.getReader();
  const dec = new TextDecoder();
  let buf = "";
  for (;;) {
    const { value, done } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    let nl: number;
    while ((nl = buf.indexOf("\n")) >= 0) {
      const line = buf.slice(0, nl).trim();
      buf = buf.slice(nl + 1);
      if (line) {
        try {
          onEvent(JSON.parse(line));
        } catch {
          /* ignore malformed line */
        }
      }
    }
  }
}
