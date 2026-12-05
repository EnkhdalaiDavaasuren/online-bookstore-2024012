import { beforeAll, expect, it, vi } from "vitest";
import worker from "../../src/index";
import { database } from "../apply-migrations";
import { addBook, addCategory } from "../helpers/database";

beforeAll(async () => {
  await addCategory(1, "Computing");
  await addBook(1, 1, "Database Foundations", "Example", null, 1700, 6);
  await addBook(2, 1, "SQL Practice", "Example", null, 3600, 0);
});

it("embeds natural language, drops stale references, and hydrates current facts in rank order", async () => {
  const vector = Array(384).fill(0.1);
  const run = vi.fn().mockResolvedValue({ data: [vector] });
  const query = vi.fn().mockResolvedValue({ matches: [
    { id: "1", score: 0.71 }, { id: "2", score: 0.88 }, { id: "999", score: 0.95 },
  ] });
  const response = await worker.fetch(new Request("https://bookstore.test/api/books/semantic?q=How+to+organize+data"), {
    DB: database,
    AI: { run } as unknown as Ai,
    BOOK_VECTORS: { query } as unknown as VectorizeIndex,
    AI_RATE_LIMIT: { limit: async () => ({ success: true }) },
  });
  expect(response.status).toBe(200);
  expect(run).toHaveBeenCalledWith("@cf/baai/bge-small-en-v1.5", { text: ["How to organize data"], pooling: "mean" });
  expect(query).toHaveBeenCalledWith(vector, { topK: 20 });
  expect(await response.json()).toMatchObject([
    { book_id: 2, price_cents: 3600, stock: 0, score: 0.88 },
    { book_id: 1, price_cents: 1700, stock: 6, score: 0.71 },
  ]);
});
