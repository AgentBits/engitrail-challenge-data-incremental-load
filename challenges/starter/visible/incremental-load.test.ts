import { expect, it } from "vitest";
import { dump, openSource, openTarget } from "../../../src/databases";
import { runIncremental } from "../../../src/incremental";

it("the first run copies the nine live products and saves the watermark", () => {
  const target = openTarget();
  expect(runIncremental(openSource(), target)).toEqual({
    read: 10,
    upserted: 9,
    deleted: 0,
    skipped: 1,
    batches: 1,
    watermark: { updated_at: "2026-03-03T12:00:00.000Z", id: 10 },
  });
  expect(dump(target, "products").map((r) => r.id)).toEqual([1, 2, 3, 4, 5, 6, 8, 9, 10]);
  expect(dump(target, "load_state")).toEqual([
    { job: "products", updated_at: "2026-03-03T12:00:00.000Z", id: 10 },
  ]);
});

it("the next run reads only the lookback window and what changed", () => {
  const source = openSource();
  const target = openTarget();
  runIncremental(source, target);
  source.exec(`UPDATE products SET price_cents = 2799, updated_at = '2026-03-03T12:30:00.000Z'
               WHERE id = 6`);
  source.exec(`INSERT INTO products VALUES (11, 'Plant pot', 1299, '2026-03-03T12:20:00.000Z', 0)`);
  const stats = runIncremental(source, target);
  expect(stats).toMatchObject({ read: 3, upserted: 2, deleted: 0, skipped: 1 });
  expect(dump(target, "products").find((r) => r.id === 6)?.price_cents).toBe(2799);
});

it("a tombstone deletes the row from the target", () => {
  const source = openSource();
  const target = openTarget();
  runIncremental(source, target);
  source.exec(
    `UPDATE products SET deleted = 1, updated_at = '2026-03-03T13:00:00.000Z' WHERE id = 3`,
  );
  expect(runIncremental(source, target)).toMatchObject({ deleted: 1 });
  expect(dump(target, "products").map((r) => r.id)).not.toContain(3);
});
