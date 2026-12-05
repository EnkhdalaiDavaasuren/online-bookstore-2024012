import { useEffect, useState } from "react";

export function OrderEventStatus({ orderId, requestKey }: { orderId: number; requestKey: string }) {
  const [status, setStatus] = useState("Checking order processing…");

  useEffect(() => {
    const controller = new AbortController();
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;

    async function poll() {
      try {
        const response = await fetch(`/api/orders/${orderId}/status`, {
          headers: { "X-Request-Key": requestKey },
          signal: controller.signal,
        });
        if (!response.ok) throw new Error("Status unavailable");
        const order = await response.json() as { status: string };
        if (controller.signal.aborted) return;
        if (order.status === "processed") {
          setStatus("Order processed.");
        } else {
          setStatus("Order processing pending.");
          if (++attempts < 20) timer = setTimeout(poll, 1500);
        }
      } catch {
        if (!controller.signal.aborted) setStatus("Order processing status unavailable.");
      }
    }

    void poll();
    return () => {
      controller.abort();
      clearTimeout(timer);
    };
  }, [orderId, requestKey]);

  return <p role="status">{status}</p>;
}
