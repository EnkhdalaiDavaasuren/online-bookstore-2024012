import { beforeAll, expect, it, vi } from "vitest";
import worker from "../../src/index";
import { database } from "../apply-migrations";
import { addBook, addCategory } from "../helpers/database";

beforeAll(async () => {
  await addCategory(1, "Computing");
  await addBook(1, 1, "Practical SQL", "Example", null, 2350, 4);
});

function request() {
  return new Request("https://bookstore.test/api/recommendations", {
    method: "POST",
    body: JSON.stringify({ question: "Which book should I read to learn SQL?" }),
  });
}

function services(matches: { id: string; score: number }[], allowed = true) {
  const run = vi.fn().mockResolvedValueOnce({ data: [Array(384).fill(0.1)] }).mockResolvedValueOnce({
    response: JSON.stringify({ selections: [
      { book_id: 900, reason: "practice" }, { book_id: 1, reason: "practice", stock: 900, price_cents: 1 },
    ] }),
  });
  return {
    run,
    env: {
      DB: database,
      AI: { run } as unknown as Ai,
      BOOK_VECTORS: { query: async () => ({ matches }) } as unknown as VectorizeIndex,
      AI_RATE_LIMIT: { limit: async () => ({ success: allowed }) },
    },
  };
}

it("filters invented IDs and uses current D1 facts", async () => {
  const { env, run } = services([{ id: "1", score: 0.85 }]);
  const response = await worker.fetch(request(), env);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({ status: "ok", books: [
    { book_id: 1, title: "Practical SQL", price_cents: 2350, stock: 4 },
  ] });
  expect(run).toHaveBeenCalledTimes(2);
});

it("returns explicit no-match and skips generation when no verified books exist", async () => {
  const { env, run } = services([{ id: "999", score: 0.85 }, { id: "1", score: 0.3 }]);
  expect(await (await worker.fetch(request(), env)).json()).toMatchObject({
    status: "no_match", books: [],
  });
  expect(run).toHaveBeenCalledOnce();
});

it.each(["invalid JSON", "generation error"])("returns verified catalog matches after %s", async (failure) => {
  const { env, run } = services([{ id: "999", score: 0.95 }, { id: "1", score: 0.85 }]);
  run.mockReset().mockResolvedValueOnce({ data: [Array(384).fill(0.1)] });
  if (failure === "invalid JSON") run.mockResolvedValueOnce({ response: '{"selections": [' });
  else run.mockRejectedValueOnce(new Error("Generation unavailable"));

  const response = await worker.fetch(request(), env);
  expect(response.status).toBe(200);
  expect(await response.json()).toMatchObject({
    status: "ok",
    explanation: "AI recommendations are temporarily unavailable. Here are the closest catalog matches.",
    books: [{ book_id: 1, stock: 4, price_cents: 2350 }],
  });
  expect(run).toHaveBeenCalledTimes(2);
});

it("rate-limits both endpoints before invoking AI and identifies unavailable bindings", async () => {
  const { env, run } = services([], false);
  expect((await worker.fetch(request(), env)).status).toBe(429);
  expect((await worker.fetch(new Request("https://bookstore.test/api/books/semantic?q=SQL"), env)).status).toBe(429);
  expect(run).not.toHaveBeenCalled();
  expect((await worker.fetch(request(), { DB: database })).status).toBe(503);
});
