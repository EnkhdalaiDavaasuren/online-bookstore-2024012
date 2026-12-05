# Verification quickstart

1. Apply local migrations and seed synthetic courses in the repository-local Wrangler database used for Core B.
2. Look up a course with required and recommended books by code. Compare the full browser list, API results and direct course_books JOIN output.
3. Verify a shared book across courses, a known empty course, and a 404 for an unknown course. Verify duplicate, orphan and invalid requirement writes fail in integration fixtures.
4. Run the seeded fault fixture with an unrelated book in the same category. Save the actual faulty query and JOIN outputs with the regression result and verified commit.
