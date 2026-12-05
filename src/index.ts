import { getBookById, listBooks, listCategories, searchBooks, searchBooksFts, type Env as CatalogEnv } from "./books";
import { handleOrders } from "./purchase";
import { consumeOrders, drainOutbox, orderStatus, publishOrderEvent, type OrderMessage } from "./order-events";
import { courseTextbooks, listCourses } from "./courses";
import { queryText, retrieveBooks } from "./semantic";
import { recommendBooks } from "./recommendations";

interface Env extends CatalogEnv {
  ORDER_QUEUE?: Queue<OrderMessage>;
  AI?: Ai;
  BOOK_VECTORS?: VectorizeIndex;
  AI_RATE_LIMIT?: RateLimit;
}

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "content-type": "application/json; charset=utf-8" },
  });
}

export default {
  async scheduled(_controller: ScheduledController, env: Env) {
    if (env.ORDER_QUEUE) await drainOutbox(env.DB, env.ORDER_QUEUE);
  },
  async queue(batch: MessageBatch<OrderMessage>, env: Env) {
    await consumeOrders(env.DB, batch);
  },
  async fetch(request: Request, env: Env, ctx?: ExecutionContext): Promise<Response> {
    const url = new URL(request.url);
    const path = url.pathname;
    if (path === "/api/orders") {
      const queue = env.ORDER_QUEUE;
      return handleOrders(request, env.DB, env.WRITES_ENABLED, queue && ctx && (orderId => {
        ctx.waitUntil((async () => {
          const event = await env.DB.prepare(`
            SELECT order_event_id FROM order_events
            WHERE order_id = ? AND event_type = 'order.created' AND published_at IS NULL
          `).bind(orderId).first<{ order_event_id: number }>();
          if (event) await publishOrderEvent(env.DB, queue, event.order_event_id);
        })().catch(() => console.warn("Order event left for scheduled publication")));
      }));
    }

    if (path === "/api/books/semantic" || path === "/api/recommendations") {
      const semantic = path === "/api/books/semantic";
      if (request.method !== (semantic ? "GET" : "POST")) return json({ error: "Method not allowed" }, 405);
      const body = semantic ? null : await request.json<{ question?: unknown }>().catch(() => null);
      const query = queryText(semantic ? url.searchParams.get("q") : body?.question);
      if (!query) return json({ error: "Enter between 1 and 500 characters" }, 400);
      const { AI, BOOK_VECTORS, AI_RATE_LIMIT } = env;
      if (!AI || !BOOK_VECTORS || !AI_RATE_LIMIT) return json({ error: "AI service unavailable" }, 503);
      try {
        const limit = await AI_RATE_LIMIT.limit({ key: request.headers.get("CF-Connecting-IP") ?? "unknown" });
        if (!limit.success) return json({ error: "Too many AI requests. Try again shortly." }, 429);
        return json(semantic
          ? await retrieveBooks(env.DB, AI, BOOK_VECTORS, query)
          : await recommendBooks(env.DB, AI, BOOK_VECTORS, query));
      } catch {
        return json({ error: "AI service unavailable" }, 503);
      }
    }

    if (request.method !== "GET") {
      return json({ error: "Method not allowed" }, 405);
    }

    const order = /^\/api\/orders\/([1-9]\d*)\/status$/.exec(path);
    if (order) return orderStatus(request, env.DB, order[1]);

    if (path === "/api/courses") return listCourses(env.DB);
    if (path === "/api/courses/textbooks") {
      const code = url.searchParams.get("code")?.trim();
      return code ? courseTextbooks(env.DB, { code }) : json({ error: "Course code is required" }, 400);
    }
    const course = /^\/api\/courses\/([^/]+)\/books$/.exec(path);
    if (course) {
      const id = Number(course[1]);
      return /^[1-9]\d*$/.test(course[1]) && Number.isSafeInteger(id)
        ? courseTextbooks(env.DB, { id })
        : json({ error: "Invalid course ID" }, 400);
    }

    if (path === "/api/health") {
      try {
        const database = await env.DB.prepare("SELECT 1 AS ok").first<{ ok: number }>();
        if (database?.ok === 1) {
          return json({ status: "ok", database });
        }
      } catch {
        return json({ error: "Database unavailable" }, 503);
      }
      return json({ error: "Database unavailable" }, 503);
    }

    // Keep this exact static route before the dynamic /api/books/:id path.
    if (path === "/api/books/search") {
      const query = url.searchParams.get("q");
      const normalizedQuery = query?.trim();
      if (!normalizedQuery) {
        return json({ error: "Search query is required" }, 400);
      }
      const mode = url.searchParams.get("mode") ?? "like";
      if (mode === "fts") return json(await searchBooksFts(env.DB, normalizedQuery));
      if (mode !== "like") return json({ error: "Unsupported search mode" }, 400);
      return json(await searchBooks(env.DB, normalizedQuery));
    }

    if (path === "/api/books") {
      return json(await listBooks(env.DB));
    }

    if (path === "/api/categories") {
      return json(await listCategories(env.DB));
    }

    const bookPathPrefix = "/api/books/";
    if (path.startsWith(bookPathPrefix)) {
      const id = path.slice(bookPathPrefix.length);
      if (id.length > 0 && !id.includes("/")) {
        const book = await getBookById(env.DB, id);
        return book === null ? json({ error: "Book not found" }, 404) : json(book);
      }
    }

    return json({ error: "Not found" }, 404);
  },
};
