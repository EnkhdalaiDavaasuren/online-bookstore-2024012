# Feature Specification — Atomic Purchase and Full-Text Search

**Branch** `feature/002-purchase`
**Status** Approved by the student on December 3, 2026

## User scenarios and acceptance criteria

### US1 — Buy a book through the purchase API (P1)

| ID | Observable outcome |
| --- | --- |
| AC-ORDER-01 | With stock 5, buying one copy returns 201, creates one order and one item, and leaves stock 4. The receipt uses the D1 purchase-time price. |
| AC-ORDER-02 | Buying a sold-out book returns 409 INSUFFICIENT_STOCK and creates no order. |
| AC-ORDER-03 | In each of 20 independent last-copy trials with two concurrent buyers, exactly one succeeds. Stock ends at 0 with one order, item, and event. |
| AC-ORDER-04 | The same key and payload return 200 and the original receipt without additional writes. A changed payload returns 409 IDEMPOTENCY_CONFLICT. |
| AC-ORDER-05 | Each new order commits exactly one order.created outbox event. |
| AC-ORDER-06 | A rejected transaction leaves stock and order, item, and event rows unchanged, including when an error occurs after stock is decremented. |
| AC-ORDER-07 | Invalid inputs return 400. Unknown customer or book IDs return 404. These requests leave the database unchanged. |
| AC-ORDER-08 | The endpoint returns 403 without mutation unless WRITES_ENABLED is exactly "true". |
| AC-ORDER-09 | Every non-2xx purchase response has an error object containing code and message. |

### US2 — Choose SQL or full-text search (P2)

- AC-FTS-01. The default SQL search satisfies all approved Session 1 criteria. The React mode selector can opt in to FTS through `mode=fts`.
- AC-FTS-02. FTS searches title and author tokens, ranks by relevance with ascending book ID as a tie-breaker, and returns up to 10 books with current catalog prices and stock. Punctuation-only FTS input returns an empty list.
- AC-FTS-03. Books present before migration are searchable. Inserts, title or author edits, and deletes are reflected in the index. Inventory changes appear in search results.

### US3 — Buy a book from React (P2)

- AC-UI-04. A successful purchase displays the actual receipt and reloads stock.
- AC-UI-05. The UI shows sold-out errors and reloads stock, reuses the original key and payload after an uncertain request, and distinguishes key conflicts.

## Requirements and entities

- The purchase endpoint accepts one book type per order, positive integer quantities, synthetic customers, and a request key. Purchases are simulated.
- D1 owns inventory and pricing. The database enforces nonnegative stock, unique request keys, valid relationships, and atomicity across the order, stock, item, and event.
- Receipts use the stored quantity and unit price. A request key identifies a logical purchase and is compared with the original customer, book, and quantity.
- The FTS index is derived from book titles and authors. The original book row supplies the catalog fields.
- Queue processing is outside Session 2 scope.

## Success criteria

- Verify each named criterion with automated tests, direct D1 assertions, or an actual browser run as applicable.
- Run 20 independent trials per negative-control configuration and record overselling, partial writes, and correct trials. Use isolated test fixtures.
- Record implementation and evidence links in the convergence review.
