/** Reads the text from either response shape that Workers AI models use. */
export function answerText(output: unknown): string {
  if (typeof output !== "object" || output === null) return "";
  if ("response" in output && typeof output.response === "string") return output.response;
  if ("choices" in output && Array.isArray(output.choices)) {
    const content: unknown = output.choices[0]?.message?.content;
    if (typeof content === "string") return content;
  }
  return "";
}
