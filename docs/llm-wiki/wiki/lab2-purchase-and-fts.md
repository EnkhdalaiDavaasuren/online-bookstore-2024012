# Lab 2 — Atomic Purchase and Full-Text Search

[Approved specification](../../../specs/002-purchase/spec.md) · [Local verification](../../../specs/002-purchase/quickstart.md) · [[design-decisions]] · [[test-results-and-lessons]]

## Design

One D1 batch inserts the order, decrements stock, records the purchase-time price, and inserts the outbox event. The stock CHECK rejects a negative result and D1 rolls back the batch. The unique request key prevents duplicate writes, and replays read the original order item. The outbox stores one `order.created` event with delivery timestamps initially null. [Purchase service](../../../src/purchase.ts) · [Initial schema](../../../migrations/0001_initial.sql) · [Outbox migration](../../../migrations/0003_order_outbox.sql)

The default SQL search scans for substrings. The opt-in FTS5 query uses an external-content index and joins the actual book row for price and stock. The migration triggers maintain indexed text and backfill from the books table. The data model describes reconstruction and export considerations. [Search implementation](../../../src/books.ts) · [FTS migration](../../../migrations/0002_fts.sql) · [Data model](../../../specs/002-purchase/data-model.md)

The purchase form holds the request key with the original payload after an uncertain response. A receipt or stock conflict refreshes the catalog and selected book. [Purchase form](../../../client/PurchaseForm.tsx) · [React application](../../../client/App.tsx)

## Convergence

| Result | Criteria | Verification |
| --- | --- | --- |
| PASS | AC-ORDER-01, 02 | Success returned 201, stock moved from 5 to 4, and a sold-out purchase returned 409 without mutation. [Purchase tests](../../../tests/integration/purchase.test.ts) |
| PASS | AC-ORDER-03 | All 20 isolated trials returned one 201 and one 409, with zero stock and one order, item and event per trial. [Concurrency tests](../../../tests/integration/purchase-concurrency.test.ts) |
| PASS | AC-ORDER-04 | Same-key retry returned the historical receipt. Changed quantity returned a conflict. Concurrent same-key requests created one order. [Purchase tests](../../../tests/integration/purchase.test.ts) · [Concurrency tests](../../../tests/integration/purchase-concurrency.test.ts) |
| PASS | AC-ORDER-05, 06 | One outbox event per order. An injected failure on event insertion rolled back the entire batch. [Purchase tests](../../../tests/integration/purchase.test.ts) · [Local D1 evidence](evidence/lab2-d1.json) |
| PASS | AC-ORDER-07, 08, 09 | Rejected invalid and missing-reference requests. Disabled writes returned 403. Errors used the purchase envelope. [Purchase tests](../../../tests/integration/purchase.test.ts) · [Write guard test](../../../tests/integration/purchase-disabled.test.ts) |
| PASS | AC-FTS-01, 02, 03 | Tested both modes, the result cap, backfill, synchronization, and live stock. D1 showed a table scan for LIKE and a virtual-table index for MATCH. [FTS tests](../../../tests/integration/fts-search.test.ts) · [Local D1 evidence](evidence/lab2-d1.json) |
| PASS | AC-UI-04, 05 | Chrome displayed order 1 for one copy at $44.99 and refreshed to sold out. React tests covered lost-response retry, sold-out error and refresh, and key conflict. [Browser receipt](evidence/browser/lab2-receipt.png) · [React tests](../../../tests/ui/Purchase.test.tsx) |

## Negative controls

Each configuration used 20 independent local D1 trials. The two unsafe configurations synchronized the initial stock reads before writes began. [Experiment implementation and assertions](../../../tests/integration/purchase-concurrency.test.ts)

| Configuration | Oversold | Partial orders | Correct |
| --- | ---: | ---: | ---: |
| No CHECK, separate statements | 20 | 0 | 0 |
| CHECK, separate statements | 0 | 20 | 0 |
| CHECK and atomic batch | 0 | 0 | 20 |

## Evidence and review

- [FTS in Chrome](evidence/browser/lab2-fts-search.png), [purchase form](evidence/browser/lab2-purchase.png), and [receipt with refreshed stock](evidence/browser/lab2-receipt.png).
- [Local D1 evidence](evidence/lab2-d1.json) shows book 10 at stock 0 with one confirmed order, one item at 4499 cents, one unpublished and unprocessed event, and an empty foreign-key check.
- The instructor-approved Codex workflow covered baseline verification, student approval of the specification, student approval of the implementation tasks, implementation, and local verification. The pull request and Core A tag are pending release review. The pre-implementation baseline was `959575c`.


- Final verification passed with 35 Worker/D1 tests and 6 React tests. Typecheck, bundle, local migrations, seeding, wiki link checks, and git diff --check also passed.
