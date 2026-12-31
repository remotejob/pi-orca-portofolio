import type { Dictionary } from "@/lib/i18n";

type Errors = Dictionary["ask"]["errors"];

/** Sends one question to the API. Always resolves; failures carry a message in the visitor's language. */
export async function ask(prompt: string, errors: Errors): Promise<{ answer: string } | { error: string }> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/ai-demo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: AbortSignal.timeout(60_000),
    });
    if (!response.ok) return { error: failure(response, errors) };
    const body: { response?: string } = await response.json();
    return body.response ? { answer: body.response } : { error: errors.noAnswer };
  } catch {
    return { error: errors.network };
  }
}

/** The API explains failures in English only, so the page chooses its own message by status. */
function failure(response: Response, errors: Errors): string {
  switch (response.status) {
    case 400:
      return errors.invalid;
    case 429:
      // The Worker's limit per minute sends Retry-After; the API's daily limit does not.
      return response.headers.has("retry-after") ? errors.tooMany : errors.dailyLimit;
    case 503:
      return errors.unavailable;
    default:
      return errors.noAnswer;
  }
}
