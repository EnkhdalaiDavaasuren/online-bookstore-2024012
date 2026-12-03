CREATE TABLE order_events_v2 (
    order_event_id INTEGER PRIMARY KEY,
    order_id INTEGER NOT NULL REFERENCES orders(order_id) ON DELETE RESTRICT,
    event_type TEXT NOT NULL
        CHECK (event_type IN ('created', 'confirmed', 'cancelled', 'order.created')),
    occurred_at TEXT NOT NULL,
    published_at TEXT,
    processed_at TEXT
);

INSERT INTO order_events_v2 (order_event_id, order_id, event_type, occurred_at)
SELECT order_event_id, order_id, event_type, occurred_at FROM order_events;

DROP TABLE order_events;
ALTER TABLE order_events_v2 RENAME TO order_events;
CREATE INDEX idx_order_events_order_id ON order_events(order_id);
CREATE UNIQUE INDEX idx_order_events_created_once ON order_events(order_id)
WHERE event_type = 'order.created';
