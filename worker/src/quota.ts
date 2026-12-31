export interface Usage {
  day: string;
  count: number;
}

/** Counts one call against a daily limit (UTC). Returns null when the limit is used up. */
export function spend(usage: Usage | undefined, now: Date, limit: number): Usage | null {
  const day = now.toISOString().slice(0, 10);
  const count = usage?.day === day ? usage.count : 0;
  return count >= limit ? null : { day, count: count + 1 };
}
