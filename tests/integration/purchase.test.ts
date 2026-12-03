import { beforeAll, describe, expect, it } from "vitest";
import { database as db, enableTestWrites, fetchApi } from "../apply-migrations";

enableTestWrites();

beforeAll(async () => {
  await db.batch([
    db.prepare("INSERT INTO categories (category_id, name) VALUES (1, 'Demo')"),
    db.prepare("INSERT INTO customers VALUES (1, 'Demo', 'demo@example.invalid', '2026-12-03')"),
    ...[5, 0, 3].map((stock, index) =>
      db.prepare("INSERT INTO books (book_id,category_id,title,author,price_cents,stock) VALUES (?,1,'Title','Author',2999,?)")
        .bind(index + 1, stock)),
  ]);
});

function order(overrides: Record<string, unknown> = {}) {
  return fetchApi("/api/orders", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ customerId: 1, bookId: 1, qty: 1, requestKey: "fixture", ...overrides }),
  });
}

async function state(bookId: number) {
  return db.prepare(`SELECT stock,
    (SELECT count(*) FROM orders) AS orders,
    (SELECT count(*) FROM order_items) AS items,
    (SELECT count(*) FROM order_events) AS events
    FROM books WHERE book_id = ?`).bind(bookId).first();
}

async function expectError(result: Response, status: number, code: string) {
  expect(result.status).toBe(status);
  expect(await result.json()).toEqual({ error: { code, message: expect.any(String) } });
}

describe("purchase API", () => {
  it("commits stock, order, item and one outbox event, then replays the historical price", async () => {
    const response = await order();
    expect(response.status).toBe(201);
    const receipt = await response.json();
    expect(receipt).toEqual({ orderId: expect.any(Number), bookId: 1, qty: 1, unitPriceCents: 2999, totalCents: 2999 });
    expect(await state(1)).toEqual({ stock: 4, orders: 1, items: 1, events: 1 });
    expect(await db.prepare("SELECT event_type,published_at,processed_at FROM order_events").first())
      .toEqual({ event_type: "order.created", published_at: null, processed_at: null });

    await db.prepare("UPDATE books SET price_cents=3999 WHERE book_id=1").run();
    const replay = await order();
    expect(replay.status).toBe(200);
    expect(await replay.json()).toEqual(receipt);
    await expectError(await order({ qty: 2 }), 409, "IDEMPOTENCY_CONFLICT");
    expect(await state(1)).toEqual({ stock: 4, orders: 1, items: 1, events: 1 });
  });

  it("rejects sold-out, malformed, and missing-reference purchases without mutation", async () => {
    const before = await state(2);
    await expectError(await order({ bookId: 2, requestKey: "sold" }), 409, "INSUFFICIENT_STOCK");
    await expectError(await order({ qty: 0 }), 400, "INVALID_INPUT");
    await expectError(await order({ qty: 1.5 }), 400, "INVALID_INPUT");
    await expectError(await order({ bookId: 99, requestKey: "missing-book" }), 404, "BOOK_NOT_FOUND");
    await expectError(await order({ customerId: 99, requestKey: "missing-customer" }), 404, "CUSTOMER_NOT_FOUND");
    expect(await state(2)).toEqual(before);
  });

  it("rolls back all preceding writes when event insertion fails", async () => {
    const before = await state(3);
    await db.prepare(`CREATE TRIGGER fail_event BEFORE INSERT ON order_events
      BEGIN SELECT RAISE(ABORT, 'test outbox failure'); END`).run();
    try {
      await expectError(await order({ bookId: 3, requestKey: "fail" }), 500, "INTERNAL_ERROR");
      expect(await state(3)).toEqual(before);
    } finally {
      await db.prepare("DROP TRIGGER fail_event").run();
    }
  });
});
