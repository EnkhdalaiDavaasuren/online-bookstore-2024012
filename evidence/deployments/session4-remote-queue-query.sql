-- Snapshot from the isolated Cloudflare D1 verification database.
SELECT json_object(
 'events', (SELECT json_group_array(json_object('order_event_id',order_event_id,'published_at',published_at,'processed_at',processed_at)) FROM (SELECT * FROM order_events ORDER BY order_event_id)),
 'cron', (SELECT json_group_array(json_object('ran_at',ran_at,'pending_before',pending_before)) FROM (SELECT * FROM verification_runs ORDER BY ran_at)),
 'deliveries', (SELECT json_group_array(json_object('event_id',event_id,'deliveries',deliveries)) FROM (SELECT event_id,COUNT(*) AS deliveries FROM verification_deliveries GROUP BY event_id ORDER BY event_id)),
 'inbox', (SELECT json_group_array(json_object('event_id',event_id,'processed_at',processed_at)) FROM (SELECT * FROM processed_events ORDER BY event_id)),
 'sales', (SELECT json_group_array(json_object('day',day,'book_id',book_id,'qty_sold',qty_sold)) FROM (SELECT * FROM sales_daily ORDER BY day,book_id)),
 'order_quantity', (SELECT SUM(quantity) FROM order_items),
 'projected_quantity', (SELECT SUM(qty_sold) FROM sales_daily)
) AS snapshot;
