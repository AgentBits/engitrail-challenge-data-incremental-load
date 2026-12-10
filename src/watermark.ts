// The watermark: how far the copy has got, saved in the target's load_state table.
import type { DatabaseSync } from "node:sqlite";
import type { Cursor } from "./databases.ts";

/** -1, 0 or 1: is a before, equal to, or after b? Compare updated_at first, then id. */
export function compareCursors(a: Cursor, b: Cursor): number {
  throw new Error("compareCursors isn't built yet");
}

/** The saved watermark for JOB, or null before the first run. */
export function readWatermark(target: DatabaseSync): Cursor | null {
  throw new Error("readWatermark isn't built yet");
}

/** Saves the watermark for JOB, but never moves it back: the larger cursor is kept. */
export function saveWatermark(target: DatabaseSync, cursor: Cursor): void {
  throw new Error("saveWatermark isn't built yet");
}

/**
 * Where a run starts reading: the watermark's updated_at minus lookbackMs, with the watermark's
 * id. The run reads rows strictly after it. No watermark yet: null (read from the start).
 */
export function startCursor(watermark: Cursor | null, lookbackMs: number): Cursor | null {
  // Hint: Date.parse(updated_at) gives milliseconds; new Date(ms).toISOString() turns it back
  // into the same YYYY-MM-DDTHH:MM:SS.sssZ shape.
  throw new Error("startCursor isn't built yet");
}
