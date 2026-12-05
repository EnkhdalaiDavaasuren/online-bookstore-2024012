# Data model

| Field | Definition |
| --- | --- |
| OrderEvent.order_event_id | Existing integer PK and stable queue ID. |
| OrderEvent.published_at | Existing nullable timestamp written after queue send. |
| OrderEvent.processed_at | Existing nullable timestamp written atomically with the sales projection. |
| ProcessedEvent.event_id | Integer PK and FK to order_events.order_event_id. |
| ProcessedEvent.processed_at | Required UTC timestamp. |
| DailySale.day | Required UTC date from orders.created_at, part of the composite PK. |
| DailySale.book_id | Required FK to books.book_id, part of the composite PK. |
| DailySale.qty_sold | Required positive integer summed from order_items.quantity. |
| BookVector.id | Canonical string form of a positive D1 book ID. |
| BookVector.values | 384 finite numbers from the same embedding model as search queries. |

The sales projection is denormalized for reads and rebuildable from order items for the processed order events. Only order.created drives the projection. A consumer can process an event before its publication timestamp is written.
