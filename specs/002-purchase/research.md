# Design Decisions

- **Purchase transaction.** Insert the order, decrement stock under the existing CHECK, insert the item with the current D1 price, and insert the event. The item write must fail if the book is missing. A separate read followed by independent writes can oversell or leave partial data.
- **Replay.** Compare customer, book, and quantity with the committed order and item before attempting a new batch and again after a failed batch. The UNIQUE key protects concurrent retries.
- **Outbox migration.** Use a new migration to adapt the event type constraint and add nullable delivery timestamps. Preserve historical rows and enforce one `order.created` event per order.
- **Search.** Use an external-content FTS5 index keyed by the existing book primary key. Bind an expression assembled from quoted letter and digit tokens. Use BM25 and the book ID to order results. Join the live books table.
- **Client.** Keep the pending payload and generated UUID together across retryable failures. Refresh visible inventory after a success or stock conflict.
- **Experiments.** Use isolated fixtures and a test-only synchronization barrier for the unsafe read-then-write cases. Compare no CHECK or batch, CHECK alone, and CHECK with batch, with 20 fresh trials per case.
