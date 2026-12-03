# Implementation Plan — Atomic Purchase and Full-Text Search

## Summary

Add a D1-backed purchase endpoint, opt-in FTS5, and a React purchase flow. Extend the existing project and run the required local database experiments.

## Technical context

- TypeScript Worker in `src/`, SQLite in Cloudflare D1, React in `client/`, and esbuild for the browser bundle.
- Vitest integration tests dispatch through the existing Miniflare Worker. React tests use Testing Library.
- The database uses `book_id`, `customer_id`, and `order_id`. Migration 0001 already enforces stock, price, foreign-key, and request-key constraints. Its event enum needs an additive migration path to accept `order.created`.
- Use the existing default-deny behavior through an optional Worker binding and enable writes explicitly in local runs. Add a synthetic customer to the existing seed process.

## Constitution check

Use bound parameters and a single D1 batch. Check replay after a failed batch so a concurrent duplicate returns the stored receipt. Store the unit price on the normalized order item. Verify the actual database after each success and failure case. Use synthetic local fixtures.

## Delivery

1. Build and test the atomic Worker purchase flow.
2. Add and test the FTS migration, opt-in route, and search selector.
3. Connect the purchase form, retry behavior, receipt, and stock refresh.
4. Run concurrency and negative-control experiments, SQL and browser checks, and convergence. Record verified local evidence before release review.

Design details are in [research.md](research.md), [data-model.md](data-model.md), and [the API contract](contracts/session-2-api.md). See [quickstart.md](quickstart.md) for verification.
