/** Sends one question to the API. Always resolves; failures carry a message for the visitor. */
export async function ask(prompt: string): Promise<{ answer: string } | { error: string }> {
  try {
    const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL ?? ""}/api/ai-demo`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ prompt }),
      signal: AbortSignal.timeout(60_000),
    });
    const body: { response?: string; error?: string } = await response.json();
    if (response.ok && body.response) return { answer: body.response };
    return { error: body.error ?? "The demo did not answer. Try again in a moment." };
  } catch {
    return { error: "Could not reach the demo. Check your connection and try again." };
  }
}
