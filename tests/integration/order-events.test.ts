import { beforeAll, expect, it, vi } from "vitest";
import worker from "../../src/index";
import { consumeOrders, drainOutbox, processOrderEvent } from "../../src/order-events";
import { database, enableTestWrites } from "../apply-migrations";
import { addBook, addCategory, addCustomer, fetchApi } from "../helpers/database";

enableTestWrites();

beforeAll(async () => {
  await addCategory(1, "Databases");
  await addBook(1, 1, "SQL", "Example", null, 1200, 3);
  await addCustomer(1);
});

it("recovers a failed post-commit publication and projects duplicate deliveries once", async () => {
  const key = "synthetic-event-test";
  const send = vi.fn().mockRejectedValueOnce(new Error("queue unavailable")).mockResolvedValue(undefined);
  const queue = { send } as unknown as Queue<{ eventId: number }>;
  const pending: Promise<unknown>[] = [];
  const ctx = { waitUntil: (promise: Promise<unknown>) => pending.push(promise) } as unknown as ExecutionContext;
  const purchase = await worker.fetch(new Request("https://bookstore.test/api/orders", {
    method: "POST",
    body: JSON.stringify({ bookId: 1, customerId: 1, qty: 2, requestKey: key }),
  }), { DB: database, ORDER_QUEUE: queue, WRITES_ENABLED: "true" }, ctx);
  expect(purchase.status).toBe(201);
  await Promise.all(pending);
  expect(send).toHaveBeenCalledOnce();

  const { orderId } = await purchase.json<{ orderId: number }>();
  const path = `/api/orders/${orderId}/status`;
  const status = () => fetchApi(path, { headers: { "X-Request-Key": key } });
  const missing = await fetchApi("/api/orders/900/status", { headers: { "X-Request-Key": key } });
  for (const headers of [{}, { "X-Request-Key": "wrong" }]) {
    const rejected = await fetchApi(path, { headers });
    expect(rejected.status).toBe(404);
    expect(await rejected.text()).toBe(await missing.clone().text());
  }
  expect(await (await status()).json()).toEqual({ orderId, status: "pending" });
  expect(await database.prepare("SELECT published_at FROM order_events").first("published_at")).toBeNull();

  await worker.scheduled({} as ScheduledController, { DB: database, ORDER_QUEUE: queue });
  const [{ eventId }] = send.mock.calls[1];
  expect(send.mock.calls[0][0]).toEqual({ eventId });
  expect(await database.prepare("SELECT published_at FROM order_events").first("published_at")).toBeTruthy();
  await drainOutbox(database, queue);
  expect(send).toHaveBeenCalledTimes(2);

  const message = { body: { eventId }, ack: vi.fn(), retry: vi.fn() };
  const batch = { messages: [message] } as unknown as MessageBatch<{ eventId: number }>;
  await consumeOrders({ prepare: () => { throw new Error("transient database failure"); } } as unknown as D1Database, batch);
  expect(message.retry).toHaveBeenCalledOnce();
  expect(message.ack).not.toHaveBeenCalled();
  await Promise.all([consumeOrders(database, batch), processOrderEvent(database, eventId)]);
  expect(message.ack).toHaveBeenCalledOnce();
  expect(await database.prepare("SELECT count(*) AS n FROM processed_events").first("n")).toBe(1);
  expect(await database.prepare("SELECT qty_sold FROM sales_daily").first("qty_sold")).toBe(2);
  expect(await (await status()).json()).toEqual({ orderId, status: "processed" });
});
