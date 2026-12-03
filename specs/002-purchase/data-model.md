# Data Model

| Field | Rule |
| --- | --- |
| Book.book_id | Existing integer primary key and FTS row ID. |
| Book.stock | Existing nonnegative integer. Decrement in the purchase transaction. |
| Book.price_cents | Existing nonnegative integer USD cents. Source of the price at purchase. |
| Book.title, Book.author | Required text, indexed by FTS5. |
| Customer.customer_id | Existing integer primary key. Use a seeded synthetic demo customer. |
| Order.customer_id | Required customer foreign key. |
| Order.request_key | Unique required text that identifies a logical purchase. |
| Order.status, Order.created_at | Confirmed status and creation timestamp for newly purchased orders. |
| OrderItem.order_id, OrderItem.book_id | Required foreign keys and existing composite primary key. Session 2 creates one item row per order. |
| OrderItem.quantity | Positive integer. |
| OrderItem.unit_price_cents | Purchase-time integer USD cents used on replay. |
| OrderEvent.order_id | Required order foreign key. |
| OrderEvent.event_type | One order.created event per successful purchase, with historical supported types retained. |
| OrderEvent.occurred_at | Timestamp for recording the event. |
| OrderEvent.published_at, OrderEvent.processed_at | Null when created in Session 2. |

The FTS table is derived. Synchronize insert, delete, and updates to the book ID, title, or author. Backfill existing rows. Export and recovery verification must account for D1 virtual-table limitations. For portable recovery, validate a base-table export or exclusion procedure and rebuild the FTS index. For deployed databases, check the applicable Time Travel and Wrangler export capabilities before relying on either.
