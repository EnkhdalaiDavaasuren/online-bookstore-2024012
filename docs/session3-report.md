# Session 3 verification and Review 4

Verified implementation: 4ae12537672e239fef67a6e42d100b07f5f01a88. Baseline: `core-a` at `afc9dd2`. Review date: December 8, 2026. Codex performed the assignment workflow. The student reviews and merges the branch.

## Verification results

| Check | Actual outcome |
| --- | --- |
| `npm run generate-types`, `npm run typecheck`, `npm run build` | Passed. The JSX build script was repaired. |
| `npx vitest run --reporter=verbose` | 14 files, 42 tests passed. [Integration output](../evidence/tests/session3-integration.txt) |
| `npm run test:ui` | 6 files, 10 tests passed. [UI output](../evidence/tests/session3-ui.txt) |
| Local D1 migrations and seed | All five migrations applied, followed by the synthetic seed. |
| Chrome with local Worker, Queue and D1 | Purchase returned 201, order 2 reached processed, stock for book 13 fell from 9 to 8, and course DT301 displayed both assignment types. [Requests](../evidence/browser/session3-network.json) · [Purchase](../evidence/browser/session3-order.png) · [Courses](../evidence/browser/session3-textbooks.png) |
| Chrome with live Workers AI and Vectorize | The 384-dimensional cosine index contained 14 vectors. Five natural-language comparisons returned HTTP 200. The recommendation returned books 2 and 13. Opening book 2 showed the same title, $31.99 price and stock of 5 from D1. [Requests](../evidence/browser/session3-live-network.json) · [Recommendation and detail response](../evidence/browser/session3-live-recommendation.json) · [Detail](../evidence/browser/session3-recommendation-detail.png) |
| Local scheduled trigger | Invoking Wrangler's scheduled endpoint published and processed a committed unpublished event. The second, empty drain left quantity sold at one. [SQL evidence](../evidence/sql/session3-scheduled-recovery.json) |

The browser database was repository-local and used synthetic data. The first purchase in that database came from a browser attempt whose stock assertion matched both the visible detail and hidden catalog. The second run scoped the assertion to the visible detail. Both purchases committed and were counted. [Inbox and outbox](../evidence/sql/session3-processed-events.json) · [Projection and authoritative totals](../evidence/sql/session3-sales-daily.json)

Core A preserved the purchase transaction, historical price, request-key replay and FTS synchronization. In 20 concurrency trials, the real purchase path had zero oversold and zero partial outcomes. Without the atomic batch, the negative controls yielded 20 oversold trials with the CHECK disabled and 20 partial trials with the CHECK enabled. [Recorded trial output](../evidence/tests/session3-integration.txt)

## Acceptance traceability

| Criteria | Implementation and actual evidence |
| --- | --- |
| AC-EVT-01–04 | `src/order-events.ts`, `src/purchase.ts`, migration 0004. D1 integration verifies stable IDs, duplicate delivery, send and consumer retries, recovery and empty drain. Chrome verified local Queue consumption and Wrangler verified scheduled recovery. |
| AC-EVT-05 | `orderStatus` binds order ID and request key. The missing key, incorrect key and missing order tests return identical HTTP 404 bodies. |
| AC-SEM-01–02 | `src/semantic.ts` restores Vectorize ranking after D1 lookup. Integration tests exercise stale IDs and current price and stock. Live comparisons verify rankings against the seeded catalog. |
| AC-RAG-01–03 | `src/recommendations.ts` validates generated IDs against hydrated books and uses fixed text for allowed reason codes. Integration tests verify filtering and current D1 values. Chrome opened a live recommendation and compared it with the D1 detail response. A live out-of-domain question also returned the [explicit no-match response](../evidence/browser/session3-live-no-match.json). |
| AC-UI-06–07 | The purchase receipt polls protected status. The React semantic and recommendation panels call real routes. Tests verify cancellation and an unavailable service. Chrome verified both success and HTTP 503 handling with the corresponding binding configuration. |
| AC-SEC-01 | The `live` environment configures 10 requests per 60 seconds. Worker integration tests exercise both HTTP 429 cases with zero Workers AI calls. The live cloud run used the local Worker and rate-limit binding. Deployment-level enforcement remains unverified. |
| AC-COURSE-01–07 | Migration 0005 and `src/courses.ts` preserve the composite key, FK and requirement constraint, linked results, empty result and unknown-code 404. D1 and React tests verify both assignment types by default. [Direct D1 comparison](../evidence/sql/session3-course-join.json) |

## Search comparison

| Query | SQL IDs | FTS IDs | Semantic IDs |
| --- | --- | --- | --- |
| database | 1–10 | 1, 2, 3, 4, 5, 7, 8, 9, 10, 11 | 7, 2, 3, 8, 1 |
| SQL | 13 | 13 | 13, 7, 8, 3, 2 |
| Beginner books for learning databases | Empty | Empty | 2, 7, 4, 8, 3 |
| How to organize data | Empty | Empty | 7, 2, 1, 6, 8 |
| Books about financial reporting | Empty | Empty | Empty |

The 0.60 semantic score cutoff was calibrated on this synthetic catalog. The full recorded scores are in the [search comparison](../evidence/browser/session3-search-comparison.json).

## Instructor-seeded fault exercise

**Fault.** `SELECT book_id FROM books WHERE category_id = 1 ORDER BY book_id` returned 12 books in the review database, including ten unassigned titles. The category relationship describes catalog classification. Course assignment uses the separate many-to-many junction.

**Correction.** Bind the course identity and join the junction to the catalog. The API implements the following result scope.

```sql
SELECT b.book_id, b.title, cb.requirement_type
FROM course_books cb
JOIN books b ON b.book_id = cb.book_id
WHERE cb.course_id = ?
ORDER BY b.title, b.book_id;
```

For DT301, the verified rows were book 1 (required) and book 4 (recommended). `tests/integration/courses.test.ts` proves the category predicate includes an unrelated book, then compares the API's assignments against the corrected query. The student's approved default displays all linked textbooks. [Executed SQL and output](../evidence/sql/session3-course-join.json)

## Review 4 walkthrough

1. Open the processed purchase screenshot and show the two inbox rows and matching sales totals. Use the duplicate and failed-publish test results to explain the inbox and scheduled recovery.
2. Search “Beginner books for learning databases.” Compare the semantic IDs with the empty SQL and FTS results and explain D1 hydration.
3. Ask “Which book should I read first to learn SQL?” Open a recommended book and compare the price and stock against its D1 details.
4. Select DT301. Compare both browser textbook cards with the direct JOIN and explain the composite key and the seeded category-query fault.
5. Show the traceability table and test logs. The Worker remained local for the review. Remote Queue/Cron and deployment-level rate limiting are pending deployment.

Use the [verification quickstart](../specs/003-events-recommendation/quickstart.md) to reproduce the local and live-binding checks.
