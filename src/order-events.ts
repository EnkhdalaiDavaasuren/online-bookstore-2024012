export type OrderMessage = { eventId: number };

export async function publishOrderEvent(db: D1Database, queue: Queue<OrderMessage>, eventId: number) {
  await queue.send({ eventId });
  await db.prepare(`
    UPDATE order_events SET published_at = ?
    WHERE order_event_id = ? AND published_at IS NULL
  `).bind(new Date().toISOString(), eventId).run();
}

export async function drainOutbox(db: D1Database, queue: Queue<OrderMessage>) {
  const { results } = await db.prepare(`
    SELECT order_event_id FROM order_events
    WHERE event_type = 'order.created' AND published_at IS NULL
    ORDER BY order_event_id LIMIT 50
  `).all<{ order_event_id: number }>();
  const outcomes = await Promise.allSettled(
    results.map(({ order_event_id }) => publishOrderEvent(db, queue, order_event_id)),
  );
  if (outcomes.some(result => result.status === "rejected")) {
    throw new Error("Outbox publication incomplete");
  }
}

export async function processOrderEvent(db: D1Database, eventId: number) {
  // The insert trigger projects sales and updates the event in the same SQLite statement.
  await db.prepare(`
    INSERT INTO processed_events(event_id, processed_at)
    SELECT order_event_id, ? FROM order_events
    WHERE order_event_id = ? AND event_type = 'order.created'
    ON CONFLICT(event_id) DO NOTHING
  `).bind(new Date().toISOString(), eventId).run();
}

export async function consumeOrders(db: D1Database, batch: MessageBatch<OrderMessage>) {
  for (const message of batch.messages) {
    try {
      const id = message.body?.eventId;
      if (Number.isSafeInteger(id) && id > 0) await processOrderEvent(db, id);
      message.ack();
    } catch {
      message.retry();
    }
  }
}

export async function orderStatus(request: Request, db: D1Database, id: string) {
  const headers = { "cache-control": "no-store" };
  const key = request.headers.get("X-Request-Key");
  const order = key && await db.prepare(`
    SELECT o.order_id AS orderId,
           CASE WHEN e.processed_at IS NULL THEN 'pending' ELSE 'processed' END AS status
    FROM orders o LEFT JOIN order_events e
      ON e.order_id = o.order_id AND e.event_type = 'order.created'
    WHERE o.order_id = ? AND o.request_key = ?
  `).bind(id, key).first();
  return order
    ? Response.json(order, { headers })
    : Response.json({ error: "Order not found" }, { status: 404, headers });
}
