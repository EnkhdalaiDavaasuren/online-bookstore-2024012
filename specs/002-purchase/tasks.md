# Tasks — Atomic Purchase and Full-Text Search

## Phase 1 — Setup

- [x] T001 Confirm the clean Session 1 build and test baseline and inspect local D1 constraints in `migrations/0001_initial.sql` and `tests/integration/database.test.ts`.

## Phase 2 — Shared fixtures

- [x] T002 Add synthetic demo customer to `sql/seed.sql` and extend `tests/apply-migrations.ts` to submit JSON requests and configure isolated write-enabled and disabled test bindings. See `data-model.md` Customer.customer_id. Covers AC-ORDER-07–08.

## Phase 3 — US1 / Worker purchase

Independent test — Send a purchase at stock 5 and verify the receipt, stock 4, and all three related rows. Repeat with the same key.

- [x] T003 [US1] Write API integration tests in `tests/integration/purchase.test.ts` for successful purchase, historical pricing, stock conflict, replay and changed payload, event persistence, late rollback, invalid input, missing references, disabled writes, and the error envelope. Covers AC-ORDER-01–02 and AC-ORDER-04–09.
- [x] T004 [US1] Add the event migration in `migrations/0003_order_outbox.sql`, preserving historical rows. See `data-model.md` OrderEvent.order_id, OrderEvent.event_type, OrderEvent.occurred_at, OrderEvent.published_at, and OrderEvent.processed_at. Covers AC-ORDER-05–06.
- [x] T005 [US1] Implement the four-write D1 batch and replay lookup in `src/purchase.ts`. See `data-model.md` Book.book_id, Book.stock, Book.price_cents, Order.customer_id, Order.request_key, Order.status, Order.created_at, OrderItem.order_id, OrderItem.book_id, OrderItem.quantity, and OrderItem.unit_price_cents. Covers AC-ORDER-01–07.
- [x] T006 [US1] Add purchase routing, write guard, input validation and structured errors in `src/index.ts` and `src/purchase.ts`. Covers AC-ORDER-07–09.
- [x] T007 [US1] Run twenty last-copy trials and three twenty-trial negative-control configurations with direct D1 assertions in `tests/integration/purchase-concurrency.test.ts`. Covers AC-ORDER-03 and AC-ORDER-06.

## Phase 4 — US2 / SQL and full-text search

Independent test — Search for a whole token and a substring with each mode. Check migration backfill and synchronization after changing fixture books.

- [x] T008 [US2] Add tests for mode behavior, ordering, result cap, live stock, and FTS backfill and synchronization in `tests/integration/fts-search.test.ts`. Covers AC-FTS-01–03.
- [x] T009 [US2] Add the FTS virtual table, synchronization triggers, and backfill in `migrations/0002_fts.sql`. See `data-model.md` Book.book_id, Book.title, and Book.author. Covers AC-FTS-03.
- [x] T010 [US2] Add opt-in FTS matching in `src/books.ts` and route it in `src/index.ts`. See `data-model.md` Book.stock and Book.price_cents. Covers AC-FTS-01–03.
- [x] T011 [US2] Add the mode selector and UI request coverage in `client/App.tsx` and `tests/ui/App.test.tsx`. Covers AC-FTS-01.

## Phase 5 — US3 / React purchase

Independent test — Use book detail to buy a book and compare the displayed receipt and stock with the Worker response.

- [x] T012 [US3] Cover receipt, loading, stock refresh, sold-out, uncertain retry, and key conflict in `tests/ui/Purchase.test.tsx`. Covers AC-UI-04–05.
- [x] T013 [US3] Implement the form and receipt, pending UUID and payload, and inventory refresh through `client/App.tsx` and `client/PurchaseForm.tsx`. Covers AC-UI-04–05.

## Phase 6 — Verification and review

- [x] T014 Run typecheck, build, all suites, local SQL checks, browser demo, and `git diff --check` using `specs/002-purchase/quickstart.md`. Capture actual outputs and browser evidence.
- [x] T015 Run convergence against `specs/002-purchase/spec.md`, record criterion-level traceability and review evidence, and update `docs/llm-wiki/wiki/` under the wiki rules. Record the Codex workflow in place of the OpenClaw prompt log.
- [ ] T016 Prepare the local implementation commit and GitHub review after verification and student review. Create the Core A tag after the reviewed changes are merged and the final verification succeeds.

## Dependencies and delivery

Run T001 then T002. Deliver US1 as the first independently testable increment. US2 can begin from the same baseline, but Worker route edits must be coordinated. Its FTS migration must be present before the final ordered migration run. US3 depends on the purchase API contract and can develop its isolated React tests alongside the Worker work. Phase 6 follows all three stories.
