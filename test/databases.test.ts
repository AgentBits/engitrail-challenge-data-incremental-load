import { expect, it } from "vitest";
import { dump, openSource, openTarget } from "../src/databases";

it("the sample source has 10 products, one of them a tombstone, with UTC timestamps", () => {
  const rows = dump(openSource(), "products");
  expect(rows).toHaveLength(10);
  expect(rows.filter((r) => r.deleted === 1).map((r) => r.id)).toEqual([7]);
  for (const r of rows)
    expect(r.updated_at).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
});

it("opens an empty source on request and an empty target", () => {
  expect(dump(openSource(false), "products")).toEqual([]);
  const target = openTarget();
  expect(dump(target, "products")).toEqual([]);
  expect(dump(target, "load_state")).toEqual([]);
});
