# Session 4 acceptance traceability

Local regression run on December 9, 2026 against application commit `247589ff75ec623161ff3e5914f26791432d0d4d`. The React build, TypeScript typecheck, 42 Worker/D1 tests and 10 React tests passed. The purchase concurrency suite exercised 20 independent last-copy races. See [Session 3 verification](session3-report.md) for archived browser, Queue recovery and D1 evidence.

SQL names below refer to files in `migrations/`. Worker and React names refer to `src/*.ts` and `client/*.tsx`. Test names refer to `tests/**/*.test.ts` and `tests/**/*.test.tsx`. The result describes the evidence available for each criterion.

| Acceptance criterion | Spec | SQL | Worker | React | Automated test | Result |
| --- | --- | --- | --- | --- | --- | --- |
| AC-SEARCH-01 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/search | PASS |
| AC-SEARCH-02 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/search | PASS |
| AC-SEARCH-03 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/search | PASS |
| AC-SEARCH-04 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/search | PASS |
| AC-SEARCH-05 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/search | PASS |
| AC-SEARCH-06 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/search | PASS |
| AC-BOOK-01 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/books-list, integration/book-details, integration/search | PASS |
| AC-BOOK-02 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | integration/books-list, integration/book-details, integration/search | PASS |
| AC-CATEGORY-01 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | — | integration/categories | PASS |
| AC-CATEGORY-02 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | — | integration/categories | PASS |
| AC-HEALTH-01 | [001](../specs/001-catalog-search/spec.md) | SELECT 1 | index | App | integration/health, ui/App | PASS |
| AC-UI-01 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | ui/App and React build | PASS |
| AC-UI-02 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | ui/App | Partial — full browser and request-state coverage pending |
| AC-UI-03 | [001](../specs/001-catalog-search/spec.md) | 0001_initial | books | App | ui/App | Partial — full browser and request-state coverage pending |
| AC-ORDER-01 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-02 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-03 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-04 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-05 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-06 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-07 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-08 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-ORDER-09 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | integration/purchase, integration/purchase-concurrency, integration/purchase-disabled | PASS (local) |
| AC-FTS-01 | [002](../specs/002-purchase/spec.md) | 0002_fts | books | App | integration/fts-search, integration/search, ui/App | PASS |
| AC-FTS-02 | [002](../specs/002-purchase/spec.md) | 0002_fts | books | App | integration/fts-search, integration/search, ui/App | PASS |
| AC-FTS-03 | [002](../specs/002-purchase/spec.md) | 0002_fts | books | App | integration/fts-search, integration/search, ui/App | PASS |
| AC-UI-04 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | ui/Purchase | Partial — receipt and retry covered. Stock refresh and sold-out/conflict browser scenarios pending |
| AC-UI-05 | [002](../specs/002-purchase/spec.md) | 0001_initial, 0003_order_outbox | purchase | PurchaseForm | ui/Purchase | Partial — receipt and retry covered. Stock refresh and sold-out/conflict browser scenarios pending |
| AC-EVT-01 | [003](../specs/003-events-recommendation/spec.md) | 0003_order_outbox, 0004_event_processing | order-events | OrderEventStatus | integration/order-events | PASS (local) |
| AC-EVT-02 | [003](../specs/003-events-recommendation/spec.md) | 0003_order_outbox, 0004_event_processing | order-events | OrderEventStatus | integration/order-events | PASS (local) |
| AC-EVT-03 | [003](../specs/003-events-recommendation/spec.md) | 0003_order_outbox, 0004_event_processing | order-events | OrderEventStatus | integration/order-events | PASS (local) |
| AC-EVT-04 | [003](../specs/003-events-recommendation/spec.md) | 0003_order_outbox, 0004_event_processing | order-events | OrderEventStatus | integration/order-events | PASS (local) |
| AC-EVT-05 | [003](../specs/003-events-recommendation/spec.md) | 0003_order_outbox, 0004_event_processing | order-events | OrderEventStatus | integration/order-events | PASS (local) |
| AC-SEM-01 | [003](../specs/003-events-recommendation/spec.md) | 0001_initial | semantic | SemanticSearch | integration/semantic | PASS (mock AI and Vectorize bindings) |
| AC-SEM-02 | [003](../specs/003-events-recommendation/spec.md) | 0001_initial | semantic | SemanticSearch | integration/semantic | PASS (mock AI and Vectorize bindings) |
| AC-UI-06 | [003](../specs/003-events-recommendation/spec.md) | 0001_initial, 0004_event_processing | semantic, order-events | SemanticSearch, OrderEventStatus | ui/SemanticSearch, ui/OrderEventStatus | Partial — prior browser evidence in Session 3 report |
| AC-RAG-01 | [003](../specs/003-events-recommendation/spec.md) | 0001_initial | recommendations | RecommendationPanel | integration/recommendations | PASS (mock AI and Vectorize bindings) |
| AC-RAG-02 | [003](../specs/003-events-recommendation/spec.md) | 0001_initial | recommendations | RecommendationPanel | integration/recommendations | PASS (mock AI and Vectorize bindings) |
| AC-RAG-03 | [003](../specs/003-events-recommendation/spec.md) | 0001_initial | recommendations | RecommendationPanel | integration/recommendations | PASS (mock AI and Vectorize bindings) |
| AC-UI-07 | [003](../specs/003-events-recommendation/spec.md) | 0001_initial | recommendations | RecommendationPanel | ui/RecommendationPanel | Partial — prior browser evidence in Session 3 report |
| AC-SEC-01 | [003](../specs/003-events-recommendation/spec.md) | — | index | SemanticSearch, RecommendationPanel | integration/recommendations | Local 429 verified. See deployment report for remote results |
| AC-COURSE-01 | [004](../specs/004-university-textbook-store/spec.md) | 0005_courses | courses | ExtensionPanel | integration/courses, ui/ExtensionPanel | PASS |
| AC-COURSE-02 | [004](../specs/004-university-textbook-store/spec.md) | 0005_courses | courses | ExtensionPanel | integration/courses, ui/ExtensionPanel | PASS |
| AC-COURSE-03 | [004](../specs/004-university-textbook-store/spec.md) | 0005_courses | courses | ExtensionPanel | integration/courses, ui/ExtensionPanel | PASS |
| AC-COURSE-04 | [004](../specs/004-university-textbook-store/spec.md) | 0005_courses | courses | ExtensionPanel | integration/courses, ui/ExtensionPanel | PASS |
| AC-COURSE-05 | [004](../specs/004-university-textbook-store/spec.md) | 0005_courses | courses | ExtensionPanel | integration/courses, ui/ExtensionPanel | PASS |
| AC-COURSE-06 | [004](../specs/004-university-textbook-store/spec.md) | 0005_courses | courses | ExtensionPanel | integration/courses, ui/ExtensionPanel | PASS |
| AC-COURSE-07 | [004](../specs/004-university-textbook-store/spec.md) | 0005_courses | courses | ExtensionPanel | integration/courses, ui/ExtensionPanel | PASS |

Browser evidence is available in [Lab 0 screenshot](llm-wiki/wiki/evidence/lab0-browser.png), [Lab 1 screenshot](llm-wiki/wiki/evidence/lab1-search.png), and [captured API requests](llm-wiki/wiki/evidence/lab1-browser-network.json).
