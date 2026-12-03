import { readD1Migrations } from "@cloudflare/vitest-plugin";
import { expect, it } from "vitest";
import { database as db, fetchApi } from "../apply-migrations";

async function search(query: string, mode = "") {
  const result = await fetchApi("/api/books/search?q=" + encodeURIComponent(query) + mode);
  expect(result.status).toBe(200);
  return result.json() as Promise<{ book_id: number; stock: number }[]>;
}

it("backfills existing books and synchronizes changes while preserving substring search", async () => {
  await db.batch([
    db.prepare("DROP TRIGGER books_fts_insert"),
    db.prepare("DROP TRIGGER books_fts_delete"),
    db.prepare("DROP TRIGGER books_fts_update"),
    db.prepare("DROP TABLE books_fts"),
    db.prepare("INSERT INTO categories (category_id,name) VALUES (1,'Demo')"),
    db.prepare("INSERT INTO books VALUES (1,1,'Quantum Database','Demo Writer',NULL,2999,5)"),
  ]);
  const migration = (await readD1Migrations("migrations")).find(entry => entry.name === "0002_fts.sql")!;
  await db.batch(migration.queries.map(query => db.prepare(query)));

  expect(await search("quantum", "&mode=fts")).toMatchObject([{ book_id: 1, stock: 5 }]);
  expect(await search("base")).toMatchObject([{ book_id: 1 }]);
  expect(await search("base", "&mode=fts")).toEqual([]);
  expect(await search("!!!", "&mode=fts")).toEqual([]);

  await db.batch([
    db.prepare("INSERT INTO books VALUES (2,1,'Quantum Systems','Second Author',NULL,2999,7)"),
    db.prepare("UPDATE books SET title='Distributed Database', author='Example Author', stock=4 WHERE book_id=1"),
  ]);
  expect(await search("quantum", "&mode=fts")).toMatchObject([{ book_id: 2 }]);
  expect(await search("example distributed", "&mode=fts")).toMatchObject([{ book_id: 1, stock: 4 }]);

  await db.prepare("DELETE FROM books WHERE book_id=2").run();
  expect(await search("quantum", "&mode=fts")).toEqual([]);

  await db.batch(Array.from({ length: 12 }, (_, index) =>
    db.prepare("INSERT INTO books VALUES (?,1,'Systems','Writer',NULL,2999,1)").bind(index + 3)));
  expect((await search("systems", "&mode=fts")).map(book => book.book_id))
    .toEqual([3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
});
