# Capstone reflection draft

## 1. Project overview

I built a bookstore that lets users browse a catalog, find books by keyword or meaning, and look up assigned textbooks by course. The purchase path records the order, updates stock and lets the buyer check processing status. The public demo serves catalog and AI features with purchases disabled.

## 2. Database concepts

The normalized schema separates categories, books, customers, orders, order items and events. Primary keys identify records, foreign keys protect references, and composite keys model relationships such as order items and course assignments. I used integer cents for prices and a stock constraint to guard against invalid values. The query plans showed a table scan for literal substring search and a virtual-table index, primary-key lookup and sort for FTS5.

The last-copy test made the inventory rule concrete. Two requests can observe the same book, but only one can complete the purchase. The D1 batch ties the stock change to the order, line item and outbox event. The 20 independent last-copy races gave me a way to demonstrate that guarantee, and the forced outbox insertion failure showed that the earlier writes roll back together. [Acceptance traceability](traceability.md)

Queue delivery introduced a different kind of concurrency. If the same order event arrives twice, the event's stable ID makes it possible to recognize the replay. The unique inbox record and the projection trigger keep the daily sales total consistent with the order items. The persisted outbox gives scheduled recovery a durable list of events that still need publication. [Session 3 verification](session3-report.md)

## 3. Full-stack development

React calls the Worker API to render catalog results, receipts, processing status and textbook assignments. The Worker validates requests and runs parameterized D1 queries. For semantic search and recommendations, Workers AI and Vectorize find candidates, and the Worker hydrates the books from D1 to obtain current prices and stock.

## 4. Individual innovation

The University Textbook Store adds courses and a `course_books` junction. Books can be assigned to several courses, and each assignment can be required or recommended. The junction lets the same book be required in DT301 and recommended in CS205. The foreign keys and composite primary key enforce valid, unique assignments. [Browser and D1 verification](browser-test-report.md)

## 5. AI contribution

Codex helped inspect the implementation, run regression tests, compare search modes and prepare release evidence. I approved the default course view, authorized the synthetic demo deployment and merged the release PR. Those review decisions determined what the system shipped and which claims the evidence could support.

## 6. Error analysis

In the instructor-seeded fault exercise, a category filter returned unrelated database books because catalog classification and course assignment represent different relationships. Joining through `course_books` returned the exact assignments. The course integration test compared the API result with the direct JOIN. [Course design and evidence](session3-report.md)

## 7. Verification evidence

The build, typecheck, 42 Worker/D1 tests and 10 React tests passed. Chrome exercised the local purchase path and the deployed catalog. The remote smoke test confirmed HTTP 403 for purchases and observed HTTP 429 from the AI rate limit. In the isolated Cloudflare Queue test, duplicate delivery created one inbox row for the repeated event and scheduled recovery processed a second event. The next Cron invocation found an empty outbox, and projected sales matched the five ordered copies. The search experiment recorded result IDs, latency and Precision@5 for five queries on the same synthetic catalog. [Session 4 evidence](session4-evidence.md)

I would keep one trace from each requirement to a test or observed result. During browser verification, a text assertion failed after the purchase had already committed. Reading D1 exposed that distinction and helped explain why the retry produced a second order. An assertion failure describes what the test failed to observe. Database state identifies what the application actually committed. [Browser verification](browser-test-report.md)

## 8. Living specification

CHG-001 added boundary whitespace trimming after padded and plain search queries returned different results. CHG-009 clarified course lookup behavior for unknown and empty courses and established the default of showing both assignment types. The approved changes have corresponding acceptance criteria and regression checks. [Change log](changes.md)

## 9. Project wiki

The wiki records relational design decisions, transaction and Queue lessons, search behavior, and links to raw execution evidence. The Session 4 entry connects those notes to the acceptance matrix, CI run and deployment report. [Lab 4 wiki entry](llm-wiki/wiki/lab4-verification-and-release.md)

## 10. Limitations and future work

The search evaluation used 14 synthetic books and two timed requests per query and mode. I would add a larger relevance dataset and more timing samples before making a claim about production performance. The public deployment uses a read-only purchase guard, and production-style failure and retry behavior belongs in a controlled test environment. [Search evaluation](search-evaluation.md)
