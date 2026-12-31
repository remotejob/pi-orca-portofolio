import type { ReactNode } from "react";

const TOKEN = /([\p{L}\p{N}]+(?:[-–][\p{L}\p{N}]+)+)/u;
/** A longer token may have to wrap on a phone. */
const MAX_LENGTH = 24;

/**
 * Keeps short tokens such as "AI-агент" and "2–3" on one line. It uses markup
 * instead of special characters, so copied text and page metadata stay clean.
 */
export function unbroken(text: string): ReactNode {
  // split() with one group puts the tokens at the odd positions.
  return text.split(TOKEN).map((part, i) =>
    i % 2 && part.length <= MAX_LENGTH ? (
      <span key={i} className="whitespace-nowrap">
        {part}
      </span>
    ) : (
      part
    ),
  );
}
