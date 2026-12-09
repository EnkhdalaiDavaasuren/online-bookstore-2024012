# Session 4 Cloudflare deployment

Deployed December 9, 2026 from release commit `dacfc6681515775bb2ec1514af34115f6d332431`. Cloudflare version `6d2a7926-e4e3-4bc2-bad4-78ef83c18186`. The `live` environment binds D1 `bookstore-db-3`, Vectorize `bookstore-books`, Workers AI and a limit of 10 AI requests per 60 seconds. The Worker produces to and consumes from `bookstore-orders` with `bookstore-orders-dlq` configured for failed deliveries. Cloudflare registered the five-minute scheduled trigger. [Public bookstore](https://online-bookstore-2024012-live.js123456.workers.dev)

D1 had no bookstore tables before deployment. The pre-migration Time Travel bookmark was `00000001-00000000-0000513c-74ded8cb83197c90b32257c18df42536`. With reviewer approval, all five migrations ran and the repository's synthetic seed loaded 14 books, three courses and zero orders. The post-seed bookmark was `00000001-00000014-0000513c-4c29d45b2622039da48bb6cc7d217e7d`. When a restore is needed, the pre-migration bookmark restores the state before schema installation and the post-seed bookmark preserves the demo baseline.

| Check | Actual result |
| --- | --- |
| Home, bundle, D1 health, catalog and detail | HTTP 200, 14 catalog books, and `database.ok = 1` |
| Unknown book | HTTP 404 |
| DT301 course textbook lookup | HTTP 200 with required and recommended assignments |
| Public purchase | HTTP 403. Remote D1 still had zero orders, line items, outbox events and processed events, and 10 copies of book 13 |
| AI quota | HTTP 429 observed after the search comparison |
| Semantic search | HTTP 200 on all ten comparison requests. Four queries returned ranked books and one returned an empty list |
| Recommendation grounding | Chrome rendered books 2 and 13. Each returned title, price and stock matched its deployed D1 detail response |

[HTTP smoke evidence](../evidence/deployments/session4-smoke.json) · [Remote purchase guard SQL](../evidence/sql/session4-remote-purchase.json) · [Search evaluation](search-evaluation.md) · [Recommendation output](../evidence/deployments/session4-ai-browser.json)

Cloudflare accepted 14 synthetic catalog embeddings into the separate `bookstore-books-demo` index, but reported zero queryable vectors during verification. The release was restored to version `6d2a7926-e4e3-4bc2-bad4-78ef83c18186` with the working synthetic `bookstore-books` index. Activation of the dedicated index remains open. The public write guard blocks the normal purchase path, so purchase and Queue processing were verified in the isolated local environment. [Post-restore smoke results](../evidence/deployments/session4-active-version.json)
