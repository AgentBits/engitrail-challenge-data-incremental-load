// The supplier's source database and your warehouse (the target). You don't need to change this
// file. Both live in memory (node:sqlite), so every test starts fresh.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

/** One source row. A delete arrives as a tombstone: the row stays, with deleted = 1. */
export type SourceRow = {
  id: number;
  name: string;
  price_cents: number;
  /** UTC, always exactly YYYY-MM-DDTHH:MM:SS.sssZ, so text order is time order. */
  updated_at: string;
  deleted: 0 | 1;
};

/** A position in the source: rows are ordered by updated_at, then id. */
export type Cursor = { updated_at: string; id: number };

/** The job's name in load_state. */
export const JOB = "products";

export const SOURCE_SCHEMA = `
CREATE TABLE products (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  updated_at  TEXT NOT NULL,
  deleted     INTEGER NOT NULL DEFAULT 0 CHECK (deleted IN (0, 1))
) STRICT;
CREATE INDEX products_by_cursor ON products (updated_at, id);
`;

export const TARGET_SCHEMA = `
CREATE TABLE products (
  id          INTEGER PRIMARY KEY,
  name        TEXT NOT NULL,
  price_cents INTEGER NOT NULL,
  updated_at  TEXT NOT NULL
) STRICT;
CREATE TABLE load_state (
  job        TEXT PRIMARY KEY,
  updated_at TEXT NOT NULL,
  id         INTEGER NOT NULL
) STRICT;
`;

/** The source in memory, with the sample rows from data/products.sql unless seed is false. */
export function openSource(seed = true): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(SOURCE_SCHEMA);
  if (seed) db.exec(readFileSync(new URL("../data/products.sql", import.meta.url), "utf8"));
  return db;
}

/** An empty warehouse in memory: the products copy and the load_state table. */
export function openTarget(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(TARGET_SCHEMA);
  return db;
}

export type Row = Record<string, string | number | null>;

/** Every row of a table as plain objects, ordered by its first column. Handy in tests. */
export function dump(db: DatabaseSync, table: string): Row[] {
  return db
    .prepare(`SELECT * FROM ${table} ORDER BY 1`)
    .all()
    .map((row) => ({ ...row }) as Row);
}
