import type { Dictionary } from "@/lib/i18n";

class RequestError extends Error {
  constructor(
    /** HTTP status, or 0 when the server could not be reached. */
    readonly status: number,
    /** True for the limit per minute, false for the daily one. */
    readonly shortLimit = false,
  ) {
    super(`request failed: ${status}`);
  }
}

/** Posts JSON and passes each server-sent event to onEvent. Resolves only after a "done" event. */
export async function postForEvents(
  path: string,
  body: unknown,
  signal: AbortSignal,
  onEvent: (name: string, data: unknown) => void,
): Promise<void> {
  let response: Response;
  try {
    response = await fetch(path, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(body),
      signal,
    });
  } catch (error) {
    if (signal.aborted) throw error;
    throw new RequestError(0);
  }
  if (!response.ok || !response.body) throw new RequestError(response.status, response.headers.has("retry-after"));

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = "";
  try {
    for (;;) {
      const { done, value } = await reader.read();
      if (done) break;
      buffer += value;
      const blocks = buffer.split("\n\n");
      buffer = blocks.pop()!;
      for (const block of blocks) {
        const name = /^event: (.*)$/m.exec(block)?.[1];
        const json = /^data: (.*)$/m.exec(block)?.[1];
        if (!name || !json) continue;
        const data: unknown = JSON.parse(json);
        if (name === "error") throw new RequestError((data as { status: number }).status);
        onEvent(name, data);
        if (name === "done") return;
      }
    }
  } catch (error) {
    if (signal.aborted || error instanceof RequestError) throw error;
    throw new RequestError(0);
  } finally {
    void reader.cancel().catch(() => {});
  }
  throw new RequestError(502);
}

/** The API explains failures in English only, so the page chooses its own message by status. */
export function errorText(error: unknown, text: Dictionary["errors"], invalid: string): string {
  if (!(error instanceof RequestError)) return text.noAnswer;
  switch (error.status) {
    case 0:
      return text.network;
    case 400:
      return invalid;
    case 422:
      return text.notVacancy;
    case 429:
      return error.shortLimit ? text.tooMany : text.dailyLimit;
    case 503:
      return text.unavailable;
    default:
      return text.noAnswer;
  }
}
