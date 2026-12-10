# EngiTrail data challenge: Copy only what changed

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

An office-furniture shop copies its supplier's product catalogue into its own warehouse every 15
minutes. The catalogue has 2 million rows, so copying all of it each time is far too slow. The first
attempt kept "the newest `updated_at` we've seen" and read rows newer than that. It went wrong three
ways: rows that shared the newest timestamp were skipped, rows the supplier saved late (with a
timestamp from a few minutes earlier) never arrived, and when the job crashed halfway the next run
either skipped rows or wrote them twice. Deleted products also stayed on sale for weeks.

Build an incremental copy that gets all of this right. The supplier's table and your warehouse are
two SQLite databases (`src/databases.ts`). In the source, every change sets `updated_at` (UTC,
always exactly `YYYY-MM-DDTHH:MM:SS.sssZ`, so text order is time order), and a delete arrives as a
**tombstone**: the row stays, with `deleted = 1` and a new `updated_at`.

| File                 | What you build                                                                                     |
| -------------------- | -------------------------------------------------------------------------------------------------- |
| `src/watermark.ts`   | `compareCursors`, `readWatermark`, `saveWatermark` and `startCursor`.                              |
| `src/apply.ts`       | `applyRow(target, row)`: apply one source row, returning `"upserted"`, `"deleted"` or `"skipped"`. |
| `src/incremental.ts` | `runIncremental(source, target, options)`: one run, batch by batch, returning its stats.           |

`npm run sync` runs the sample twice and prints the target.

### The cursor and the watermark

A **cursor** is a pair `(updated_at, id)`. Rows are ordered by `updated_at`, then by `id`, so many
rows can share a timestamp and still each have their own place. The **watermark** is the cursor of
the last row the copy has committed, saved in the target's `load_state` table under the job name
`products`. It never moves back: saving a cursor that isn't after the saved one keeps the saved one.

### One run

1. Read the watermark. There's none before the first run: read the whole source.
2. **Lookback.** Rows can be saved late with an older timestamp, so each run starts reading a little
   before the watermark. The start cursor is `(watermark.updated_at − lookbackMs, watermark.id)`;
   `lookbackMs` defaults to 10 minutes. The run reads the rows **strictly after** the start cursor:
   `updated_at > start.updated_at`, or the same `updated_at` and `id > start.id`.
   - With `lookbackMs: 0` that's exactly "after the watermark": a new row with the watermark's
     timestamp and a higher id is read; one with the same timestamp and a lower id isn't.
   - A row saved later than the lookback window can cover isn't picked up by incremental runs. That's
     the known limit of this design (a periodic full reload covers it, and isn't part of this job).
3. **Batches.** Read in order, `batchSize` rows at a time (default 100). Each next batch continues
   strictly after the last row of the previous one, so ties at a batch edge are neither skipped nor
   read twice.
4. **One transaction per batch,** on the target: apply each row, then save the watermark (the last
   row's cursor, unless the saved one is already later), then commit. If anything fails, roll back
   that batch and throw the error. Batches committed before it stay, so the next run carries on from
   there: no row is lost and none is applied twice.

### Applying a row

Compare the source row with the target row that has the same `id`:

| Source row                | Target row                                 | Result                                                |
| ------------------------- | ------------------------------------------ | ----------------------------------------------------- |
| live (`deleted = 0`)      | missing, or its `updated_at` is older      | write `name`, `price_cents`, `updated_at`: `upserted` |
| live                      | `updated_at` the same or newer             | leave it: `skipped`                                   |
| tombstone (`deleted = 1`) | there, with an older `updated_at`          | delete the target row: `deleted`                      |
| tombstone                 | missing, or the same or newer `updated_at` | leave it: `skipped`                                   |

Because a row is only written when it is newer, reading it again (in the lookback window, or after a
crash) changes nothing. A product that is deleted and later comes back (a newer live row) is inserted
again.

### Stats

`runIncremental` returns `{ read, upserted, deleted, skipped, batches, watermark }`: `read` is the
number of source rows read (always `upserted + deleted + skipped`), `batches` the number of batches
read (an empty read isn't one), and `watermark` the saved watermark at the end (`null` if there is
none).

## Constraints

- Work in `src/watermark.ts`, `src/apply.ts` and `src/incremental.ts`. Don't change
  `src/databases.ts`, the schemas or the exported names and types.
- Read the source incrementally: never read the whole source on a run that has a watermark.
- No real clock and no sleeps: the rules depend only on the data and the options.
- Use plain TypeScript and Node's built-in `node:sqlite`: no extra packages.
- Don't write answers in for particular values: EngiTrail checks the rules with other data.

## Done means

- The first run copies every live row; later runs read only the lookback window and what's after it.
- Rows sharing a timestamp are never skipped, at the watermark or at a batch edge.
- Late rows inside the lookback window are copied, and reading a row again never changes or repeats it.
- Tombstones delete the target row; the watermark never moves back.
- A failure partway through a run keeps the batches committed before it, and the next run finishes the
  copy without losing or repeating a row.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the copy
npm run typecheck
npm run sync        # run the sample twice and print the target
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
