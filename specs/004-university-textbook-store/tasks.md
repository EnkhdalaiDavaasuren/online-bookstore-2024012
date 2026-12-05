# Tasks: University Textbook Store

## Setup and foundations

- [X] T001 Confirm the existing Core A schema and reserve migrations/0005_courses.sql after the Core B event migration.

## US1 — Find textbooks by course code

Independent check: A course lookup shows both assignment types and exactly matches a direct D1 JOIN. Verify a shared book, a known empty course and an unknown course.

- [X] T002 [US1] Add migrations/0005_courses.sql using data-model.md Course.course_id, Course.course_code, Course.title, CourseBook.course_id, CourseBook.book_id and CourseBook.requirement_type.
- [X] T003 [US1] Add synthetic course fixtures in sql/seed.sql for shared books, required and recommended books, a known empty course and an unrelated book in the same category.
- [X] T004 [US1] Implement course listing and exact course-code and course-ID lookups in src/courses.ts and src/index.ts using parameterized D1 queries.
- [X] T005 [US1] Implement the course-code lookup, course selection, requirement labels and detail navigation in client/ExtensionPanel.tsx and client/App.tsx. Include every assignment by default.
- [X] T006 [US1] Verify AC-COURSE-01–07 and the seeded fault regression in tests/integration/courses.test.ts and tests/ui/ExtensionPanel.test.tsx.

## Verification and handoff

- [X] T007 Compare browser and API results to the direct JOIN using quickstart.md. Record both query outputs and the relation constraints in the combined Session 3 report and evidence.

## Dependencies

Apply T001–T002 before seeding. API and UI work can proceed independently against the contract, with entry-point integration after both are ready. The single story is the MVP. After it passes, complete the combined evidence and review tasks in 003.
