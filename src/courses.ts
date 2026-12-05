import type { BookRecord } from "./books";

export type Course = { course_id: number; course_code: string; title: string };
export type Textbook = BookRecord & { requirement_type: "required" | "recommended" };
export type CourseTextbooks = { course: Course; books: Textbook[] };

export async function listCourses(db: D1Database) {
  const { results } = await db.prepare(
    "SELECT course_id, course_code, title FROM courses ORDER BY course_code",
  ).all<Course>();
  return Response.json(results);
}

export async function courseTextbooks(db: D1Database, lookup: { id: number } | { code: string }) {
  const statement = "id" in lookup
    ? db.prepare("SELECT course_id, course_code, title FROM courses WHERE course_id = ?").bind(lookup.id)
    : db.prepare("SELECT course_id, course_code, title FROM courses WHERE course_code = ?").bind(lookup.code);
  const course = await statement.first<Course>();
  if (!course) return Response.json({ error: "Course not found" }, { status: 404 });
  const { results } = await db.prepare(`
    SELECT b.book_id, b.category_id, b.title, b.author, b.isbn, b.price_cents, b.stock,
           cb.requirement_type
    FROM course_books cb JOIN books b ON b.book_id = cb.book_id
    WHERE cb.course_id = ? ORDER BY b.title, b.book_id
  `).bind(course.course_id).all<Textbook>();
  return Response.json({ course, books: results } satisfies CourseTextbooks);
}
