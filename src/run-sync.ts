// Try a run by hand: npm run sync
import { dump, openSource, openTarget } from "./databases.ts";
import { runIncremental } from "./incremental.ts";

const source = openSource();
const target = openTarget();
console.log("first run: ", runIncremental(source, target, { batchSize: 4 }));
source.exec(
  "UPDATE products SET price_cents = 2799, updated_at = '2026-03-03T12:30:00.000Z' WHERE id = 6",
);
console.log("second run:", runIncremental(source, target, { batchSize: 4 }));
console.table(dump(target, "products"));
console.table(dump(target, "load_state"));
