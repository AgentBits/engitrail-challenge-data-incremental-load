// Applying one source row to the target.
import type { DatabaseSync } from "node:sqlite";
import type { SourceRow } from "./databases.ts";

export type Applied = "upserted" | "deleted" | "skipped";

/**
 * Applies one source row to the target's products table, following the README's rule: a row
 * only ever replaces an older version, and a tombstone removes the row.
 */
export function applyRow(target: DatabaseSync, row: SourceRow): Applied {
  throw new Error("applyRow isn't built yet");
}
