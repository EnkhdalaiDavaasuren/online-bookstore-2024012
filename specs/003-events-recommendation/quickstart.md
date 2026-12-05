# Verification quickstart

1. Run npm run typecheck and npm run build. Run npx vitest run, npm run test:ui, and the Core A regression commands.
2. Use a dedicated repository-local Wrangler persistence directory. Apply local D1 migrations and seed synthetic data. Start Wrangler with local purchase writes enabled and test the installed scheduled-trigger endpoint.
3. Buy a book and verify the receipt, stock and protected status. Deliver the same event twice and compare processed_events and sales_daily to a direct orders/order_items JOIN. Simulate send and consumer failures and verify retries and an empty drain.
4. With approved Cloudflare bindings, index the synthetic D1 catalog, check 384-dimensional vectors and wait for index visibility. Compare actual keyword and semantic result IDs for the five PDF queries. Open a grounded recommendation, compare displayed facts with D1, and exercise missing hits and rate limiting.
5. Save sanitized SQL outputs, test status, browser evidence, and the verified revision for Review 4. Mark any live check without evidence as pending.

## Session 3 review commands

```powershell
npm run generate-types
npm run typecheck
npm run build
npm run test:integration
npm run test:ui
npx wrangler d1 migrations apply bookstore-db-3 --local --persist-to .wrangler/session3-review
npx wrangler d1 execute bookstore-db-3 --local --persist-to .wrangler/session3-review --file ./sql/seed.sql
npx wrangler dev --local --persist-to .wrangler/session3-review --test-scheduled --var WRITES_ENABLED:true --port 8793
```

In a second terminal, use the approved Cloudflare account and storefront test resources. If the index already has 14 current seed vectors, skip creation and indexing.

```powershell
npx wrangler vectorize create bookstore-books --dimensions 384 --metric cosine
# Supply CLOUDFLARE_ACCOUNT_ID and a Workers AI / Vectorize API token in the environment.
node scripts/index-books.mjs --catalog http://127.0.0.1:8793
npx wrangler vectorize info bookstore-books
npx wrangler dev --env live --persist-to .wrangler/session3-review --var WRITES_ENABLED:true --port 8794
```

The live environment uses remote Workers AI and Vectorize, plus local D1, Queue and rate limiting during development. The local scheduled test on port 8793 is `GET /__scheduled?cron=*/5+*+*+*+*`. For a later remote deployment, provision `bookstore-orders` and `bookstore-orders-dlq`, then verify live Queue and Cron behavior and rate-limit responses. Inspect and replay dead-letter messages with the original event ID after resolving consumer failures.
