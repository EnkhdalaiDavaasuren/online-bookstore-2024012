# Local Verification

After implementation, use PowerShell from the repository root.

```powershell
npm.cmd run db:migrate:local
npm.cmd run db:seed:local
npm.cmd run typecheck
npm.cmd run build
npm.cmd test
npm.cmd run dev -- --var 'WRITES_ENABLED:true'
```

Open http://localhost:8787. Verify SQL and FTS search, open an in-stock book, purchase one copy, and compare the receipt and refreshed stock with D1. Exercise the sold-out flow using a local book with one copy left. Restart Wrangler without the write override to verify the 403 guard.

Inspect `books`, `orders`, `order_items`, and `order_events` with `npm.cmd exec -- wrangler d1 execute bookstore-db-3 --local --command "<read-only query>"`. Record counts and selected fields without request keys. Compare SQL and FTS query plans and capture local UI evidence. Automated suites exercise repeated requests, rollback, FTS synchronization, and the isolated 20-trial comparisons.
