-- The supplier's product catalogue, as it stands this morning. Made-up products.
-- updated_at is always UTC in exactly this shape: YYYY-MM-DDTHH:MM:SS.sssZ
INSERT INTO products (id, name, price_cents, updated_at, deleted) VALUES
  (1, 'Oak desk', 24900, '2026-03-01T08:00:00.000Z', 0),
  (2, 'Desk lamp', 3499, '2026-03-01T08:00:00.000Z', 0),
  (3, 'Office chair', 15900, '2026-03-01T08:05:00.000Z', 0),
  (4, 'Monitor arm', 7900, '2026-03-01T09:30:00.000Z', 0),
  (5, 'Cable tray', 1999, '2026-03-02T10:00:00.000Z', 0),
  (6, 'Footrest', 2999, '2026-03-02T10:00:00.000Z', 0),
  (7, 'Paper tray', 899, '2026-03-02T11:15:00.000Z', 1),
  (8, 'Whiteboard', 6500, '2026-03-03T07:45:30.250Z', 0),
  (9, 'Desk mat', 1599, '2026-03-03T07:45:30.250Z', 0),
  (10, 'Bookshelf', 12900, '2026-03-03T12:00:00.000Z', 0);
