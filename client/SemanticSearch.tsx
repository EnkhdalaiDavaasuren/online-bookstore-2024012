import { useState } from "react";
import type { SemanticBook } from "../src/semantic";
import { FeatureResults, useFeatureRequest } from "./FeatureResults";

export function SemanticSearch({ onSelect }: { onSelect: (id: number) => void }) {
  const [query, setQuery] = useState("");
  const { state, run } = useFeatureRequest<SemanticBook[]>();
  return <section aria-label="Semantic search">
    <form onSubmit={event => {
      event.preventDefault();
      if (query.trim()) void run(`/api/books/semantic?q=${encodeURIComponent(query.trim())}`);
    }}>
      <label>Describe the books you want
        <input type="search" maxLength={500} value={query} onChange={event => setQuery(event.target.value)} />
      </label>
      <button disabled={!query.trim()}>Search</button>
    </form>
    {state.status === "loading" && <p role="status">Searching by meaning…</p>}
    {state.status === "error" && <p role="alert">{state.message}</p>}
    {state.status === "ok" && (state.data.length
      ? <FeatureResults books={state.data} onSelect={onSelect} />
      : <p role="status">No relevant books found.</p>)}
  </section>;
}
