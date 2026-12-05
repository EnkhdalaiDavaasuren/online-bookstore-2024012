# Lab 3 events, search, and textbooks

## Design decisions

- The purchase commits an outbox event with the order. The Queue carries that event's stable ID. The scheduled Worker recovers committed unpublished events. Sources: `src/purchase.ts`, `src/order-events.ts`, and `specs/003-events-recommendation/spec.md` (AC-EVT-01–04).
- The unique inbox insert fires the D1 sales projection trigger. The same statement commits the inbox row, aggregate and processed timestamp. Derived sales can be rebuilt from order items. Source: `migrations/0004_event_processing.sql` (AC-EVT-02–03).
- Vectorize ranks identifiers. The Worker re-reads books from D1 and uses verified IDs and response fields in the recommendation. Sources: `src/semantic.ts` and `src/recommendations.ts` (AC-SEM-01–02, AC-RAG-01–03).
- `course_books` maintains the many-to-many relationship with a composite key and an assignment type. The default includes required and recommended books. Sources: `migrations/0005_courses.sql`, `src/courses.ts`, and `specs/004-university-textbook-store/spec.md` (AC-COURSE-01–07).

## Test results and lessons

The verified implementation is `4ae12537672e239fef67a6e42d100b07f5f01a88`. 42 integration and 10 React tests passed. Chrome verified order processing and course results with local D1. Live Workers AI and Vectorize returned semantic results and grounded recommendations through the local Worker. The assignment's seeded SQL fault demonstrated the difference between a category filter and a course JOIN. Sources: [Session 3 report](../../session3-report.md), `evidence/tests/`, `evidence/browser/` and `evidence/sql/`.

Remote Queue, Cron and deployment-level rate limiting are **Not verified**. Source: `docs/session3-report.md`.
