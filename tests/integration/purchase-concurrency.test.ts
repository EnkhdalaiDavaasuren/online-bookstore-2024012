import { beforeAll, expect, it } from "vitest";
import { database as db, enableTestWrites, fetchApi } from "../apply-migrations";

enableTestWrites();

beforeAll(async () => {
  await db.batch([
    db.prepare("INSERT INTO categories (category_id,name) VALUES (1,'Demo')"),
    db.prepare("INSERT INTO customers VALUES (1,'Buyer One','one@example.invalid','2026-12-03')"),
    db.prepare("INSERT INTO customers VALUES (2,'Buyer Two','two@example.invalid','2026-12-03')"),
  ]);
});

function buy(bookId: number, customerId: number, key = `purchase-${bookId}-${customerId}`) {
  return fetchApi("/api/orders", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ bookId, customerId, qty: 1, requestKey: key }),
  });
}

it("protects the last copy in 20 independent trials with CHECK and batch", async () => {
  for (let bookId = 1; bookId <= 20; bookId++) {
    await db.prepare("INSERT INTO books VALUES (?,1,'Title','Author',NULL,2999,1)").bind(bookId).run();
    const responses = await Promise.all([buy(bookId, 1), buy(bookId, 2)]);
    expect(responses.map(response => response.status).sort()).toEqual([201, 409]);
    expect(await db.prepare("SELECT stock FROM books WHERE book_id=?").bind(bookId).first("stock")).toBe(0);
    for (const table of ["orders", "order_items", "order_events"]) {
      expect(await db.prepare(`SELECT count(*) FROM ${table}`).first("count(*)")).toBe(bookId);
    }
  }
  console.info("CHECK + batch: 20/20 correct, 0 oversold, 0 partial");
}, 30000);

it("commits only one order when two requests race with the same key", async () => {
  await db.prepare("INSERT INTO books VALUES (100,1,'Title','Author',NULL,2999,2)").run();
  const responses = await Promise.all([buy(100, 1), buy(100, 1)]);
  expect(responses.map(response => response.status).sort()).toEqual([200, 201]);
  expect(await responses[0].json()).toEqual(await responses[1].json());
  expect(await db.prepare("SELECT stock FROM books WHERE book_id=100").first("stock")).toBe(1);
});

it.each([false, true])("reproduces unsafe purchases without a batch (CHECK=%s)", async check => {
  const books = check ? "checked_stock" : "unchecked_stock";
  const orders = check ? "checked_orders" : "unchecked_orders";
  const items = check ? "checked_items" : "unchecked_items";
  const events = check ? "checked_events" : "unchecked_events";
  await db.batch([
    db.prepare(`CREATE TABLE ${books} (id INTEGER PRIMARY KEY, stock INTEGER NOT NULL ${check ? "CHECK(stock >= 0)" : ""})`),
    db.prepare(`CREATE TABLE ${orders} (trial INTEGER, buyer INTEGER)`),
    db.prepare(`CREATE TABLE ${items} (trial INTEGER, buyer INTEGER)`),
    db.prepare(`CREATE TABLE ${events} (trial INTEGER, buyer INTEGER)`),
  ]);
  let oversold = 0;
  let partial = 0;
  let correct = 0;
  for (let trial = 1; trial <= 20; trial++) {
    await db.prepare(`INSERT INTO ${books} VALUES (?,1)`).bind(trial).run();
    // Finish both stock reads before allowing either buyer to write.
    const readStock = () => db.prepare(`SELECT stock FROM ${books} WHERE id=?`).bind(trial).first("stock");
    expect(await Promise.all([readStock(), readStock()])).toEqual([1, 1]);
    const statuses = await Promise.all([1, 2].map(async buyer => {
      await db.prepare(`INSERT INTO ${orders} VALUES (?,?)`).bind(trial, buyer).run();
      try {
        await db.prepare(`UPDATE ${books} SET stock=stock-1 WHERE id=?`).bind(trial).run();
      } catch (error) {
        expect(String(error)).toContain("CHECK constraint failed");
        return 409;
      }
      await db.prepare(`INSERT INTO ${items} VALUES (?,?)`).bind(trial, buyer).run();
      await db.prepare(`INSERT INTO ${events} VALUES (?,?)`).bind(trial, buyer).run();
      return 201;
    }));
    const count = (table: string) =>
      db.prepare(`SELECT count(*) AS total FROM ${table} WHERE trial=?`).bind(trial).first<number>("total");
    const [orderCount, itemCount, eventCount] = await Promise.all([count(orders), count(items), count(events)]);
    const stock = await readStock() as number;
    expect(statuses.sort()).toEqual(check ? [201, 409] : [201, 201]);
    expect([stock, orderCount, itemCount, eventCount]).toEqual(check ? [0, 2, 1, 1] : [-1, 2, 2, 2]);
    if (stock < 0) oversold++;
    if (orderCount !== itemCount || orderCount !== eventCount) partial++;
    if (stock === 0 && orderCount === 1 && itemCount === 1 && eventCount === 1) correct++;
  }
  expect({ oversold, partial, correct }).toEqual({ oversold: check ? 0 : 20, partial: check ? 20 : 0, correct: 0 });
  console.info(`CHECK=${check}, no batch: ${correct}/20 correct, ${oversold} oversold, ${partial} partial`);
}, 30000);
