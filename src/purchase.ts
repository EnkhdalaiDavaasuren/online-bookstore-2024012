type Purchase = {
  customerId: number;
  bookId: number;
  qty: number;
  requestKey: string;
};

export type Receipt = {
  orderId: number;
  bookId: number;
  qty: number;
  unitPriceCents: number;
  totalCents: number;
};

type StoredOrder = Omit<Receipt, "totalCents"> & { customerId: number };

function error(status: number, code: string, message: string): Response {
  return Response.json({ error: { code, message } }, { status });
}

function isId(value: unknown): value is number {
  return typeof value === "number" && Number.isSafeInteger(value) && value > 0;
}

function parsePurchase(value: unknown): Purchase | undefined {
  if (!value || typeof value !== "object") return;
  const { customerId, bookId, qty, requestKey } = value as Record<string, unknown>;
  if (isId(customerId) && isId(bookId) && isId(qty) &&
      typeof requestKey === "string" && requestKey.trim()) {
    return { customerId, bookId, qty, requestKey };
  }
}

function findOrder(db: D1Database, key: string) {
  return db.prepare(`
    SELECT o.order_id AS orderId, o.customer_id AS customerId,
           i.book_id AS bookId, i.quantity AS qty, i.unit_price_cents AS unitPriceCents
    FROM orders o JOIN order_items i ON i.order_id = o.order_id
    WHERE o.request_key = ?
  `).bind(key).first<StoredOrder>();
}

function receipt({ orderId, bookId, qty, unitPriceCents }: StoredOrder, status: number) {
  return Response.json({ orderId, bookId, qty, unitPriceCents, totalCents: qty * unitPriceCents }, { status });
}

function replay(order: StoredOrder, input: Purchase) {
  if (order.customerId !== input.customerId || order.bookId !== input.bookId || order.qty !== input.qty) {
    return error(409, "IDEMPOTENCY_CONFLICT", "This request key belongs to a different purchase.");
  }
  return receipt(order, 200);
}

async function purchase(db: D1Database, input: Purchase, committed?: (orderId: number) => void): Promise<Response> {
  const { customerId, bookId, qty, requestKey } = input;
  const existing = await findOrder(db, requestKey);
  if (existing) return replay(existing, input);

  const now = new Date().toISOString();
  try {
    await db.batch([
      db.prepare("INSERT INTO orders (customer_id, request_key, status, created_at) VALUES (?, ?, 'confirmed', ?)")
        .bind(customerId, requestKey, now),
      db.prepare("UPDATE books SET stock = stock - ? WHERE book_id = ?").bind(qty, bookId),
      db.prepare(`
        INSERT INTO order_items (order_id, book_id, quantity, unit_price_cents)
        VALUES ((SELECT order_id FROM orders WHERE request_key = ?), ?, ?,
                (SELECT price_cents FROM books WHERE book_id = ?))
      `).bind(requestKey, bookId, qty, bookId),
      db.prepare(`
        INSERT INTO order_events (order_id, event_type, occurred_at)
        SELECT order_id, 'order.created', ? FROM orders WHERE request_key = ?
      `).bind(now, requestKey),
    ]);
  } catch {
    const committed = await findOrder(db, requestKey);
    if (committed) return replay(committed, input);
    const book = await db.prepare("SELECT stock FROM books WHERE book_id = ?").bind(bookId).first<{ stock: number }>();
    if (!book) return error(404, "BOOK_NOT_FOUND", "Book not found.");
    const customer = await db.prepare("SELECT customer_id FROM customers WHERE customer_id = ?").bind(customerId).first();
    if (!customer) return error(404, "CUSTOMER_NOT_FOUND", "Customer not found.");
    if (book.stock < qty) return error(409, "INSUFFICIENT_STOCK", `Available copies: ${book.stock}.`);
    throw new Error("Purchase batch failed");
  }

  const order = await findOrder(db, requestKey);
  if (!order) throw new Error("Receipt unavailable");
  committed?.(order.orderId);
  return receipt(order, 201);
}

export async function handleOrders(request: Request, db: D1Database, writesEnabled?: string,
  committed?: (orderId: number) => void) {
  if (request.method !== "POST") return error(405, "METHOD_NOT_ALLOWED", "Use POST to purchase a book.");
  if (writesEnabled !== "true") return error(403, "WRITES_DISABLED", "Purchases are disabled.");
  const input = parsePurchase(await request.json().catch(() => undefined));
  if (!input) return error(400, "INVALID_INPUT", "Provide a customer, book, positive quantity, and request key.");
  try {
    return await purchase(db, input, committed);
  } catch {
    return error(500, "INTERNAL_ERROR", "Purchase could not be completed. Retry with the same request key.");
  }
}
