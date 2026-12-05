import { useRef, useState, type FormEvent } from "react";
import type { Receipt } from "../src/purchase";
import { OrderEventStatus } from "./OrderEventStatus";

type PendingPurchase = { customerId: number; bookId: number; qty: number; requestKey: string };

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function OrderReceipt({ receipt }: { receipt: Receipt }) {
  return <section aria-label="Order receipt">
    <h3>Order #{receipt.orderId}</h3>
    <p>{receipt.qty} × {usd.format(receipt.unitPriceCents / 100)}</p>
    <p>Total {usd.format(receipt.totalCents / 100)}</p>
  </section>;
}

export function PurchaseForm({ bookId, stock, refresh }: {
  bookId: number;
  stock: number | undefined;
  refresh: () => void;
}) {
  const [quantity, setQuantity] = useState("1");
  const [pending, setPending] = useState<PendingPurchase>();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [completed, setCompleted] = useState<{ receipt: Receipt; requestKey: string }>();
  const submitting = useRef(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (submitting.current) return;
    const qty = Number(quantity);
    if (!pending && (!Number.isSafeInteger(qty) || qty < 1 || stock === undefined || qty > stock)) return;
    const purchase = pending ?? { customerId: 1, bookId, qty, requestKey: crypto.randomUUID() };
    submitting.current = true;
    setPending(purchase);
    setBusy(true);
    setMessage("");
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(purchase),
      });
      if (response.ok) {
        setCompleted({ receipt: await response.json() as Receipt, requestKey: purchase.requestKey });
        setPending(undefined);
        refresh();
        return;
      }
      if (response.status >= 500) throw new Error("Uncertain purchase");
      const body = await response.json() as { error: { code: string; message: string } };
      setPending(undefined);
      if (body.error.code === "INSUFFICIENT_STOCK") {
        refresh();
        setMessage(`Not enough stock. ${body.error.message}`);
      } else if (body.error.code === "IDEMPOTENCY_CONFLICT") {
        setMessage("This request key belongs to a different purchase. Submit again to start a new purchase.");
      } else {
        setMessage(body.error.message);
      }
    } catch {
      setMessage("Purchase status is unknown. Retry to check or complete this purchase.");
    } finally {
      submitting.current = false;
      setBusy(false);
    }
  }

  return <>
    <form onSubmit={submit} aria-label="Purchase book">
      <label>Quantity
        <input type="number" min={1} max={stock || undefined} step={1} required
          value={quantity} disabled={!!pending || !stock}
          onChange={event => setQuantity(event.target.value)} />
      </label>
      <button disabled={busy || (!pending && !stock)}>
        {busy ? "Purchasing…" : pending ? "Retry purchase" : "Purchase"}
      </button>
    </form>
    {message && <p role="alert">{message}</p>}
    {completed && <>
      <OrderReceipt receipt={completed.receipt} />
      <OrderEventStatus key={completed.receipt.orderId} orderId={completed.receipt.orderId}
        requestKey={completed.requestKey} />
    </>}
  </>;
}
