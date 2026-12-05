# Session 3 API

| Route | Input | Response |
| --- | --- | --- |
| GET /api/orders/:id/status | X-Request-Key header | 200 with orderId and pending or processed status. Missing order and missing or incorrect key share a 404 response. Use no-store. |
| GET /api/books/semantic | Nonempty q, trimmed, maximum 500 characters | Ranked results with D1 book fields and similarity scores, or an empty list. |
| POST /api/recommendations | JSON question, trimmed, 1–500 characters | Verified book records and an explanation, or explicit no-match with an empty list. |

AI routes use 400 for invalid input, 429 for rate limiting, and 503 for unavailable dependencies. The existing purchase response shape stays compatible. Queue messages carry only a positive integer eventId. Requests are cancellable in the React client.
