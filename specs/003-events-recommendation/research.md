# Research decisions

- Queue delivery is at least once. Send the existing D1 event ID after commit, mark publication after successful send, and recover unpublished rows with a bounded scheduled scan. A duplicate resulting from a crash between send and marking is handled by the inbox. [Cloudflare delivery guarantees](https://developers.cloudflare.com/queues/reference/delivery-guarantees/)
- Use a unique inbox insert with an insert trigger to project authoritative order items and mark the event processed atomically. An ignored duplicate insert skips the trigger. A rollback permits queue retry.
- Use the assignment's BGE small embedding model and a cosine index keyed by stringified D1 book IDs. Validate the 384-value output. On the 14-book synthetic index, the top financial-reporting score was 0.5907 and the Practical SQL Patterns score for the SQL recommendation question was 0.6168. Use a 0.60 cutoff for this catalog. Hydration preserves rank and filters missing books.
- Choose structured recommendation IDs and generate card facts from D1. Limit text input and use a shared rate-limit budget before both AI routes. Missing bindings return service unavailable.
