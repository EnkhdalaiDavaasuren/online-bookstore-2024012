# Research decisions

- Use a normalized junction with an attribute for its requirement type. A category predicate cannot represent course assignments.
- Use a bound, trimmed course code for lookup with exact case matching. Use exact bound course IDs for the course-selection route shown in the assignment.
- Include both assignment types by default per the student's direction. Use the assignment's category query as a labeled seeded fault exercise and prove the JOIN with a fixture containing an unrelated book in the same category.
