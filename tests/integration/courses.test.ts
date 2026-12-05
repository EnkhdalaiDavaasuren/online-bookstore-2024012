import { beforeAll, expect, it } from "vitest";
import { database } from "../apply-migrations";
import { addBook, addCategory, fetchApi } from "../helpers/database";

beforeAll(async () => {
  await addCategory(1, "Databases");
  await addBook(1, 1, "Foundations", "Example", null, 2100, 3);
  await addBook(2, 1, "Practice", "Example", null, 3100, 4);
  await addBook(3, 1, "Unrelated", "Example", null, 4100, 5);
  await database.prepare("INSERT INTO courses VALUES (1, 'DT301', 'Databases'), (2, 'CS205', 'SQL'), (3, 'CS300', 'Independent Study')").run();
  await database.prepare("INSERT INTO course_books VALUES (1, 1, 'required'), (1, 2, 'recommended'), (2, 1, 'recommended')").run();
});

it("returns exactly the assigned books and both assignment types by default", async () => {
  const result = await fetchApi("/api/courses/textbooks?code=DT301");
  const body = await result.json<{ books: { book_id: number; requirement_type: string }[] }>();
  const assignment = body.books.map(({ book_id, requirement_type }) => ({ book_id, requirement_type }));
  const joined = await database.prepare(`
    SELECT b.book_id, cb.requirement_type FROM course_books cb
    JOIN books b ON b.book_id = cb.book_id WHERE cb.course_id = ? ORDER BY b.title
  `).bind(1).all();
  const seededFault = await database.prepare("SELECT book_id FROM books WHERE category_id = ? ORDER BY book_id").bind(1).all();
  expect(assignment).toEqual(joined.results);
  expect(assignment).toEqual([{ book_id: 1, requirement_type: "required" }, { book_id: 2, requirement_type: "recommended" }]);
  expect(seededFault.results).toEqual([{ book_id: 1 }, { book_id: 2 }, { book_id: 3 }]);
  expect(await (await fetchApi("/api/courses/2/books")).json()).toMatchObject({
    books: [{ book_id: 1, requirement_type: "recommended" }],
  });
  expect(await (await fetchApi("/api/courses/3/books")).json()).toMatchObject({ books: [] });
  expect((await fetchApi("/api/courses/textbooks?code=unknown")).status).toBe(404);
});

it("rejects duplicate, orphan and invalid assignments", async () => {
  const insert = (courseId: number, bookId: number, type: string) =>
    database.prepare("INSERT INTO course_books VALUES (?, ?, ?)").bind(courseId, bookId, type).run();
  await expect(insert(1, 1, "recommended")).rejects.toThrow(/UNIQUE/i);
  await expect(insert(99, 1, "required")).rejects.toThrow(/FOREIGN KEY/i);
  await expect(insert(1, 99, "required")).rejects.toThrow(/FOREIGN KEY/i);
  await expect(insert(1, 3, "optional")).rejects.toThrow(/CHECK/i);
});
