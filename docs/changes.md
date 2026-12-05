# Online Bookstore Change Log

## CHG-009 — Session 3 course lookup clarification

- Approved December 5, 2026. An unknown course returns HTTP 404. A known course without assignments returns an empty list.
- The default shows all assigned textbooks with their required or recommended labels. The student approved this default for both the API and React view.
- The lookup preserves the approved many-to-many model. The rules are recorded in `specs/004-university-textbook-store/spec.md` as AC-COURSE-06–07. Evidence appears in `docs/session3-report.md`.

## CHG-008 — Lab 0 health check and Lab 1 browser catalog

- Status approved through T016–T021 on 2026-11-27.
- The minimal Worker starter needed a D1 health check, a React shell, and a browser catalog to meet the Lab 0 and Lab 1 handouts.
- The browser uses the existing catalog, search, and detail API. The health route checks the configured D1 binding. The approved schema and University Textbook Store design remain the references for database work.
- Acceptance criteria are recorded in `specs/001-catalog-search/spec.md`. Verification is mapped in `docs/traceability.md`.

This log records approved specification changes and their rationale and impact.

## CHG-001 — Trim search-query boundary whitespace

- **Status**: Approved 2026-11-20.
- **Observed problem**: Against local D1 `bookstore-db-3`, `GET /api/books/search?q=database` returned HTTP 200 with the first 10 matching books, while `GET /api/books/search?q=%20%20database%20%20` returned HTTP 200 with `[]`. The existing implementation matched the supplied spaces literally.
- **Decision**: Trim leading and trailing whitespace from `q` before matching. Preserve ASCII case-insensitive title/author substring matching, ascending `book_id` order, and the 10-result maximum. If trimming produces an empty value, return HTTP 400 with the existing JSON error response.
- **Rationale**: Prevent incidental boundary whitespace from changing an otherwise identical search, while retaining explicit validation and all other approved search semantics.
- **Specification change**: Add FR-SEARCH-06 and AC-SEARCH-06 requiring boundary trimming and identical ordered results for `database` and `%20%20database%20%20`; whitespace-only input remains invalid.
- **Test requirement**: Add regression coverage comparing both query responses for exact ordered equality, plus a whitespace-only query asserting HTTP 400 and the existing JSON error object.
- **Impact**: Update the feature spec, API contract, search API tests, and search handler validation/normalization. No database schema or migration change.

## CHG-002 — Search endpoint path

- **Status**: Approved 2026-11-19.
- **Decision**: Expose book search through GET /api/books/search with query parameter q.
- **Rationale**: Keep search distinct from the unfiltered GET /api/books list and the dynamic book-by-ID route.
- **Impact**: Updates the feature specification and API contract; implementation must match the static search route before GET /api/books/:id.

## CHG-003 — ASCII case-insensitive matching

- **Status**: Approved 2026-11-19.
- **Decision**: Initial title/author substring matching is ASCII case-insensitive; Unicode case-folding is out of scope.
- **Rationale**: Bound initial Lab 1 behavior to the approved examples and implementation scope.
- **Impact**: Updates FR-006 and the search contract; tests cover ASCII case differences, not Unicode case-folding.

## CHG-004 — Missing and empty search query

- **Status**: Approved 2026-11-19.
- **Decision**: Both an omitted q parameter and an empty q= value return HTTP 400 with a JSON error response.
- **Rationale**: Reject absent and empty search terms consistently.
- **Impact**: Updates AC-SEARCH-05, FR-009, edge cases, API validation, and automated search tests. No exact JSON body is mandated for this search error.

## CHG-005 — Book response fields and not-found body

- **Status**: Approved 2026-11-19.
- **Decision**: Every book JSON record from list, search, or detail includes book_id, category_id, title, author, isbn, price_cents, and stock; isbn remains present as null when absent. An unknown book ID returns HTTP 404 with exactly {"error":"Book not found"}.
- **Rationale**: Provide a stable, explicit catalog response contract.
- **Impact**: Updates book acceptance criteria and FR-004/FR-011; constrains serializers and tests for all three book endpoints.

## CHG-006 — USD integer-cents convention

- **Status**: Approved 2026-11-19.
- **Decision**: USD is the initial catalog currency, and monetary values are stored as integer cents.
- **Rationale**: Establish one initial currency and avoid floating-point monetary storage.
- **Impact**: Updates FR-012 and the feature assumptions; constrains catalog price representation, order-item price storage, seed fixtures, and related tests. No real payment processing or payment information is introduced.

## CHG-007 — Category listing API

- **Status**: Approved 2026-11-19.
- **Decision**: Add GET /api/categories. It returns all category records in ascending category_id order, without pagination or a result limit; records include category_id, name, and description; an empty category table returns [].
- **Rationale**: Satisfy the Lab 1 category-list requirement with deterministic, testable behavior.
- **Impact**: Adds a category-list user story, acceptance criteria, API route/contract, implementation task, and Vitest coverage.
