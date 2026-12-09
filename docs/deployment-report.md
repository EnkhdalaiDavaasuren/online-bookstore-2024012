# Session 4 Cloudflare deployment

Deployed December 9, 2026. Active Cloudflare version `07b2fc7e-5e39-4901-a9d8-f7182c8aa0b9` uses the Worker and dedicated Vectorize configuration from release commit `27d70231f87b0fd53bceb626ef3e4a68a3528455`. The `live` environment binds D1 `bookstore-db-3`, Vectorize `bookstore-books-demo`, Workers AI and a limit of 10 AI requests per 60 seconds. The Worker produces to and consumes from `bookstore-orders` with `bookstore-orders-dlq` configured for failed deliveries. Cloudflare registered the five-minute scheduled trigger. [Public bookstore](https://online-bookstore-2024012-live.js123456.workers.dev)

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

Cloudflare initially reported zero queryable vectors after accepting the 14 embeddings. The previous release temporarily served the public site while the index populated. Once Cloudflare reported all 14 vectors, the dedicated release was reactivated. All five semantic rankings matched the baseline, recommendations matched current D1 records, and purchases returned HTTP 403. [Final demo smoke results](../evidence/deployments/session4-demo-smoke.json)

## Remote Queue and scheduled recovery

On December 9, 2026, a private Cloudflare verification Worker used the production scheduled handler and Queue consumer from merge `37652fa4da1a0667b5a411226864ba4976a42a74`, with its own Queue and D1 database. Worker version `913ac27a-c5b2-4d00-95c9-ea2505c3130a` had no public HTTP route. The database used synthetic fixtures and the repository's five migrations.

| Case | Observed Cloudflare result |
| --- | --- |
| Duplicate delivery | Event 101, for two copies, arrived twice through the Queue. D1 recorded one inbox row for it. |
| Scheduled recovery | Event 102, for three copies, started with null publication and processing timestamps. The first Cron invocation saw one unpublished event, published it, and the Queue consumer processed it. |
| Empty drain | The next Cron invocation saw zero unpublished events. The two inbox rows and projected quantity of five matched the two orders' authoritative line-item total. |

The wrapper recorded delivery IDs and each Cron invocation's initial unpublished count. After collecting the evidence, the verification schedule was removed and Cloudflare reported zero registered schedules for the test Worker. The public demo remained read-only during the check. Retry paths with injected publication and consumer failures were exercised in the local integration suite. [Remote D1 evidence](../evidence/deployments/session4-remote-queue.json) · [Snapshot query](../evidence/deployments/session4-remote-queue-query.sql)
