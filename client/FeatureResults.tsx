import { useEffect, useRef, useState } from "react";
import type { BookRecord } from "../src/books";

type RequestState<T> =
  | { status: "idle" | "loading" }
  | { status: "ok"; data: T }
  | { status: "error"; message: string };

export function useFeatureRequest<T>() {
  const active = useRef<AbortController | undefined>(undefined);
  const [state, setState] = useState<RequestState<T>>({ status: "idle" });

  useEffect(() => () => active.current?.abort(), []);

  async function run(url: string, init?: RequestInit) {
    active.current?.abort();
    const controller = new AbortController();
    active.current = controller;
    setState({ status: "loading" });
    try {
      const response = await fetch(url, { ...init, signal: controller.signal });
      const body = await response.json<T | { error?: unknown }>();
      if (controller.signal.aborted) return;
      if (!response.ok) {
        const error = body && typeof body === "object" && "error" in body ? body.error : undefined;
        setState({ status: "error", message: typeof error === "string" ? error : "Request failed." });
      } else {
        setState({ status: "ok", data: body as T });
      }
    } catch {
      if (!controller.signal.aborted) setState({ status: "error", message: "Service unavailable." });
    }
  }

  return { state, run };
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

export function FeatureResults({ books, onSelect }: {
  books: (BookRecord & { score?: number; reason?: string; requirement_type?: string })[];
  onSelect: (id: number) => void;
}) {
  return <section className="catalog" aria-label="Results">
    {books.map(book => <article key={book.book_id}>
      <h2>{book.title}</h2>
      <p>{book.author}</p>
      <p>{usd.format(book.price_cents / 100)} · {book.stock ? `${book.stock} in stock` : "Sold out"}</p>
      {book.requirement_type && <p>{book.requirement_type === "required" ? "Required" : "Recommended"}</p>}
      {book.reason ? <p>{book.reason}</p> : book.score !== undefined && <p>Similarity {book.score.toFixed(2)}</p>}
      <button type="button" aria-label={`View details for ${book.title}`} onClick={() => onSelect(book.book_id)}>
        View details
      </button>
    </article>)}
  </section>;
}
