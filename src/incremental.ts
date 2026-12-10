// One incremental run: read what changed since the watermark, batch by batch.
import type { DatabaseSync } from "node:sqlite";
import { applyRow } from "./apply.ts";
import type { Cursor } from "./databases.ts";
import { readWatermark, saveWatermark, startCursor } from "./watermark.ts";

export type Options = {
  /** Rows per batch (and per target transaction). Default 100. */
  batchSize?: number;
  /** How far before the watermark each run starts reading again. Default 10 minutes. */
  lookbackMs?: number;
};

export type RunStats = {
  /** Source rows read; always upserted + deleted + skipped. */
  read: number;
  upserted: number;
  deleted: number;
  skipped: number;
  /** Batches read (an empty read isn't a batch). */
  batches: number;
  /** The watermark saved at the end of the run (null if there still isn't one). */
  watermark: Cursor | null;
};

/** Copies what changed from source to target. Throws if a batch fails; earlier batches stay. */
export function runIncremental(
  source: DatabaseSync,
  target: DatabaseSync,
  options: Options = {},
): RunStats {
  // Hint: a keyset query reads one batch after a cursor:
  //   SELECT ... FROM products WHERE updated_at > ? OR (updated_at = ? AND id > ?)
  //   ORDER BY updated_at, id LIMIT ?
  // Each batch: BEGIN on the target, applyRow for every row, saveWatermark, COMMIT. On an error,
  // ROLLBACK and throw it again.
  void applyRow;
  void readWatermark;
  void saveWatermark;
  void startCursor;
  throw new Error("runIncremental isn't built yet");
}
