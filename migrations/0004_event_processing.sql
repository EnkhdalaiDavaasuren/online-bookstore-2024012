CREATE TABLE processed_events (
    event_id INTEGER PRIMARY KEY REFERENCES order_events(order_event_id),
    processed_at TEXT NOT NULL
);

CREATE TABLE sales_daily (
    day TEXT NOT NULL,
    book_id INTEGER NOT NULL REFERENCES books(book_id),
    qty_sold INTEGER NOT NULL CHECK (qty_sold > 0),
    PRIMARY KEY (day, book_id)
);

CREATE INDEX idx_order_events_unpublished ON order_events(order_event_id)
WHERE event_type = 'order.created' AND published_at IS NULL;

CREATE TRIGGER project_order_sales AFTER INSERT ON processed_events
BEGIN
    INSERT INTO sales_daily (day, book_id, qty_sold)
    SELECT date(o.created_at), i.book_id, i.quantity
    FROM order_events e
    JOIN orders o ON o.order_id = e.order_id
    JOIN order_items i ON i.order_id = o.order_id
    WHERE e.order_event_id = NEW.event_id
    ON CONFLICT(day, book_id) DO UPDATE SET qty_sold = qty_sold + excluded.qty_sold;

    UPDATE order_events SET processed_at = NEW.processed_at
    WHERE order_event_id = NEW.event_id;
END;
