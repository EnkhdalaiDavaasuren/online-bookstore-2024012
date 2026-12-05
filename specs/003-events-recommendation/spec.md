# Feature Specification: Events, Semantic Search, and Recommendations

**Created**: 2026-12-05
**Status**: Approved by student
**Input**: Session 3 assignment, pages 27–28, and the student's approval.

## User scenarios and acceptance criteria

### US1 — Track post-purchase processing (P1)

Customers can check whether daily sales processing has completed for their order. A committed purchase retains its receipt even when publication fails.

- **AC-EVT-01**: Every committed order event eventually reaches the queue with its stable D1 event ID. Duplicate delivery is allowed.
- **AC-EVT-02**: Delivering the same event twice changes the processed state and daily sales aggregate only once.
- **AC-EVT-03**: Publication and consumption failures can be retried without losing committed events.
- **AC-EVT-04**: A scheduled drain republishes unpublished events. An empty drain changes nothing.
- **AC-EVT-05**: Order status requires the matching request key. Missing or incorrect keys produce the same 404 as a missing order.

### US2 — Search by meaning (P2)

Customers can search with natural-language descriptions and see ranked books that exist in the catalog.

- **AC-SEM-01**: Natural-language queries return ranked, existing D1 book records.
- **AC-SEM-02**: Stale vector references are omitted. Prices and stock come from D1.
- **AC-UI-06**: The React app displays order status and semantic search results using their actual Worker APIs.

### US3 — Get grounded recommendations (P3)

Customers can ask a question, receive recommendations grounded in the catalog, and open a recommended book.

- **AC-RAG-01**: Recommended book IDs belong to the verified retrieval results.
- **AC-RAG-02**: Displayed prices and stock come from current D1 data.
- **AC-RAG-03**: No relevant verified books produces an explicit no-match response.
- **AC-UI-07**: React recommendation cards match D1 records, support book-detail navigation, and identify unavailable services.
- **AC-SEC-01**: Deployed AI endpoints are rate-limited. Excess requests return 429 before calling Workers AI.

## Requirements

- **FR-001**: Preserve Core A catalog, search, purchase, receipt, transaction rollback, and idempotency behavior.
- **FR-002**: Publish the committed outbox event, recover unpublished events on schedule, and atomically record inbox receipt, daily sales, and processing time.
- **FR-003**: Scope order event status to the purchase request key and keep the key out of URLs and evidence.
- **FR-004**: Index catalog text with Workers AI embeddings, retrieve ranked IDs from Vectorize, and hydrate book records from D1.
- **FR-005**: Ground generation in hydrated books and validate selected IDs before returning recommendation cards.
- **FR-006**: Expose loading, empty, error, and success states in React. Cancel or ignore obsolete requests.
- **FR-007**: Verify criteria with automated tests, local D1 evidence, and browser requests. Record live Cloudflare model and index checks separately from controlled test fixtures.

## Success criteria

- **SC-001**: After replay and recovery, daily totals equal the corresponding authoritative order-item aggregation.
- **SC-002**: Every search or recommendation card corresponds to a current D1 book.
- **SC-003**: The Review 4 evidence maps each criterion to an executed test or reproducible check and identifies anything pending.
