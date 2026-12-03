# Session 2 API Contract

## POST /api/orders

Send JSON with `customerId`, `bookId`, `qty`, and `requestKey`. IDs and quantity are positive safe integers. The key is a nonempty string. The client sends an explicit key with each logical purchase.

The receipt contains `orderId`, `bookId`, `qty`, `unitPriceCents`, and `totalCents`. New orders return 201 and matching replays return 200.

Errors use `{"error":{"code":"…","message":"…"}}`.

| Status | Codes |
| --- | --- |
| 400 | INVALID_INPUT |
| 403 | WRITES_DISABLED |
| 404 | BOOK_NOT_FOUND, CUSTOMER_NOT_FOUND |
| 405 | METHOD_NOT_ALLOWED |
| 409 | INSUFFICIENT_STOCK, IDEMPOTENCY_CONFLICT |
| 500 | INTERNAL_ERROR |

## GET /api/books/search

Use the existing `q` parameter. Omitted mode or `mode=like` uses the approved substring search. `mode=fts` uses full-token FTS5 matching with all input tokens required. Unsupported explicit modes return 400. Both modes return the existing book array shape.
