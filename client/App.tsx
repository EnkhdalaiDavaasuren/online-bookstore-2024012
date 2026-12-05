import { useEffect, useState, type FormEvent } from "react";
import type { BookRecord } from "../src/books";
import { PurchaseForm } from "./PurchaseForm";
import { ExtensionPanel } from "./ExtensionPanel";
import { RecommendationPanel } from "./RecommendationPanel";
import { SemanticSearch } from "./SemanticSearch";
import { FeatureResults } from "./FeatureResults";

const sections = ["Catalog", "Semantic search", "Recommendations", "Courses"] as const;

type RequestState<T> =
  | { loading: true }
  | { loading: false; data: T }
  | { loading: false; error: string };

async function getJson<T>(path: string, signal: AbortSignal): Promise<T> {
  const response = await fetch(path, { signal });
  if (!response.ok) {
    const body = await response.json<unknown>().catch(() => null);
    const message = body && typeof body === "object" && "error" in body
      ? body.error
      : null;
    throw new Error(typeof message === "string" ? message : "Request failed");
  }
  return response.json() as Promise<T>;
}

function useRequest<T>(path: string, revision = 0): RequestState<T> {
  const [state, setState] = useState<RequestState<T>>({ loading: true });
  useEffect(() => {
    const controller = new AbortController();
    setState({ loading: true });
    getJson<T>(path, controller.signal).then(
      data => { if (!controller.signal.aborted) setState({ loading: false, data }); },
      error => { if (!controller.signal.aborted) setState({ loading: false, error: error.message }); },
    );
    return () => controller.abort();
  }, [path, revision]);
  return state;
}

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });

function BookInformation({ book }: { book: BookRecord }) {
  return <>
    <h2>{book.title}</h2>
    <p>{book.author}</p>
    <p>{usd.format(book.price_cents / 100)} · {book.stock ? `${book.stock} in stock` : "Sold out"}</p>
  </>;
}

function BookDetail({ id, close, revision, refresh }: {
  id: number;
  close: () => void;
  revision: number;
  refresh: () => void;
}) {
  const detail = useRequest<BookRecord>(`/api/books/${id}`, revision);
  const stock = !detail.loading && "data" in detail ? detail.data.stock : undefined;
  return <section className="detail" aria-label="Book details">
    <button className="secondary-button" type="button" onClick={close}>Back to results</button>
    {detail.loading ? <p role="status">Loading book details…</p> :
      "error" in detail ? <p role="alert">{detail.error}</p> :
      <>
        <BookInformation book={detail.data} />
        {detail.data.isbn && <p>ISBN {detail.data.isbn}</p>}
      </>}
    <PurchaseForm bookId={id} stock={stock} refresh={refresh} />
  </section>;
}

export function App() {
  const [query, setQuery] = useState("");
  const [fts, setFts] = useState(false);
  const [search, setSearch] = useState({ path: "/api/books", revision: 0 });
  const [selected, setSelected] = useState<number | null>(null);
  const [section, setSection] = useState<typeof sections[number]>("Catalog");
  const books = useRequest<BookRecord[]>(search.path, search.revision);
  const health = useRequest<{ status: "ok" }>("/api/health");

  function load(path: string) {
    setSearch(previous => ({ path, revision: previous.revision + 1 }));
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!books.loading && query.trim()) {
      load(`/api/books/search?q=${encodeURIComponent(query)}${fts ? "&mode=fts" : ""}`);
    }
  }

  return <>
    <header className="site-header">
      <div className="site-bar">
        <span className="site-name"><span className="brand-mark" aria-hidden="true" />Online Bookstore</span>
        <nav aria-label="Bookstore sections" className="bookstore-sections">
          {sections.map(name => <button key={name} type="button"
            aria-pressed={section === name} onClick={() => { setSelected(null); setSection(name); }}>
            {name}
          </button>)}
        </nav>
        <p className="database-status" data-health={health.loading ? "checking" : "error" in health ? "error" : "ok"}
          role="status">{health.loading ? "Checking database…" :
            "error" in health ? "Database unavailable" : "Database connected"}</p>
      </div>
    </header>
    <main>
    {selected !== null ? <BookDetail key={selected} id={selected} revision={search.revision}
      refresh={() => load(search.path)} close={() => setSelected(null)} /> :
      null}
    <div hidden={selected !== null}>
      <div className={section === "Catalog" ? "catalog-heading" : "section-heading"}>
        <h1>{section === "Catalog" ? "Browse the catalog" : section}</h1>
        {section === "Catalog" && <div className="shelf-art" aria-hidden="true"><i /><i /><i /></div>}
      </div>
      {section === "Semantic search" && <SemanticSearch onSelect={setSelected} />}
      {section === "Recommendations" && <RecommendationPanel onSelect={setSelected} />}
      {section === "Courses" && <ExtensionPanel onSelect={setSelected} />}
      {section === "Catalog" && <>
        <form className="catalog-search" onSubmit={submit}>
          <label>Search by title or author
            <input type="search" value={query} disabled={books.loading}
              onChange={event => setQuery(event.target.value)} />
          </label>
          <label>Search mode
            <select value={fts ? "fts" : "like"} disabled={books.loading}
              onChange={event => setFts(event.target.value === "fts")}>
              <option value="like">SQL Search</option>
              <option value="fts">Full-Text Search</option>
            </select>
          </label>
          <button disabled={books.loading || !query.trim()}>Search</button>
          {search.path !== "/api/books" && <button className="secondary-button" type="button" disabled={books.loading}
            onClick={() => { setQuery(""); load("/api/books"); }}>Show all books</button>}
        </form>
        {books.loading ? <p role="status">Loading books…</p> :
          "error" in books ? <p role="alert">{books.error}</p> :
          books.data.length === 0 ? <p role="status">No books found.</p> :
          <FeatureResults books={books.data} onSelect={setSelected} label="Books" />}
      </>}
    </div>
    </main>
  </>;
}
