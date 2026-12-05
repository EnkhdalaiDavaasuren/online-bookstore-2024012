# Implementation Plan: University Textbook Store

## Summary and technical context
Add D1 courses and course_books, Worker endpoints and a course code lookup in the existing React app. Reuse the existing detail navigation. The default shows all linked textbooks with their requirement type.

## Constitution check
Use a composite primary key, required foreign keys, a checked relationship type, parameterized joins and synthetic fixtures. Preserve existing book data and prove the result with real local D1 and UI checks.

## Phase 0 and Phase 1
See [research.md](research.md), [data-model.md](data-model.md), [API contracts](contracts/api.md), and [quickstart.md](quickstart.md).

## Post-design check
Course metadata and assignment metadata each belong to their own normalized relation. Current book attributes remain sourced from books. Verify unknown and empty courses independently.
