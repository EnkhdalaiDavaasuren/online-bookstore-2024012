# Tasks: Events, Semantic Search, and Recommendations

## Setup and foundations

- [X] T001 Repair the JSX flag and expose the existing integration suite via package.json.
- [X] T002 Configure local Queue/Cron and approved live AI, Vectorize and rate-limit bindings in wrangler.jsonc. Update binding types in worker-configuration.d.ts.

## US1 — Track post-purchase processing

Independent check: A real local purchase gets a receipt, a matching key reads status, and a repeated event contributes to daily sales once.

- [X] T003 [US1] Add migrations/0004_event_processing.sql implementing data-model.md fields ProcessedEvent.event_id, ProcessedEvent.processed_at, DailySale.day, DailySale.book_id, DailySale.qty_sold and OrderEvent.processed_at.
- [X] T004 [US1] Wire purchase publication in src/purchase.ts and src/index.ts. Implement the scheduled drain and consumer in src/order-events.ts using data-model.md fields OrderEvent.order_event_id and OrderEvent.published_at.
- [X] T005 [US1] Implement request-key-scoped status in src/order-events.ts and integrate polling and cleanup in client/OrderEventStatus.tsx and client/PurchaseForm.tsx.
- [X] T006 [US1] Verify AC-EVT-01–05 and the status portion of AC-UI-06 in tests/integration/order-events.test.ts and tests/ui/OrderEventStatus.test.tsx, including retries, empty drain and duplicate delivery against D1.

## US2 — Search by meaning

Independent check: A natural-language query renders ranked D1 books and filters stale vector IDs.

- [X] T007 [US2] Implement reusable embeddings and D1 hydration in src/semantic.ts plus a bounded catalog indexing operation and instructions in scripts/index-books.mjs and quickstart.md, following data-model.md BookVector.id and BookVector.values.
- [X] T008 [US2] Add rate limiting and semantic routing in src/index.ts and src/semantic.ts. Integrate cancellable React search in client/SemanticSearch.tsx and client/App.tsx.
- [X] T009 [US2] Verify AC-SEM-01–02 and the search portion of AC-UI-06 in tests/integration/semantic.test.ts and tests/ui/SemanticSearch.test.tsx. Check rank, stale IDs and current D1 facts.

## US3 — Get grounded recommendations

Independent check: An answer includes only verified books, opens current book details, and shows no-match or unavailable status when appropriate.

- [X] T010 [US3] Implement grounded recommendation generation and ID validation in src/recommendations.ts and route it through the shared rate limiter in src/index.ts.
- [X] T011 [US3] Implement client/RecommendationPanel.tsx and connect it to the book detail flow in client/App.tsx.
- [X] T012 [US3] Verify AC-RAG-01–03, AC-UI-07 and AC-SEC-01 in tests/integration/recommendations.test.ts and tests/ui/RecommendationPanel.test.tsx, including zero AI calls on a rate-limited request.

## Verification and handoff

- [X] T013 After feature 004, run Core A and B checks and record SQL, test output, browser evidence, and the five search comparisons under evidence/. Record live service checks only after approved provisioning.
- [X] T014 Run Spec Kit convergence across both feature folders, then record traceability, browser results, the labeled fault exercise and Review 4 demo notes in docs/session3-report.md. Update the wiki index, log, design and evidence pages under docs/llm-wiki/wiki/ following WIKI-RULES.md.
- [X] T015 Stage Session 3 changes on an assignment branch and prepare the GitHub review handoff. Record the implementation SHA and link evidence in docs/session3-report.md and the PR.

## Dependencies

T001–T002 establish the app and bindings. US1 and US2 can be verified independently after setup. US3 depends on US2 retrieval and rate limiting. For parallel work, US1 migration work and US2 retrieval work can proceed independently after setup. Integrate shared entry points sequentially. The first demonstrable increment is US1. The combined verification follows 004.

## Convergence

- [ ] T016 When the student deploys the Worker, verify the deployed Queue, Cron and HTTP 429 behavior from wrangler.jsonc and add results to docs/session3-report.md. Session 3 used local Queue, Cron, D1 and rate limiting with live Workers AI and Vectorize.
