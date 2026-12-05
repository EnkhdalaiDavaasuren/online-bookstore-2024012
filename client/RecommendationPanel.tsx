import { useState } from "react";
import type { BookRecord } from "../src/books";
import { FeatureResults, useFeatureRequest } from "./FeatureResults";

type Recommendation = { explanation: string; books: (BookRecord & { reason: string })[] };

export function RecommendationPanel({ onSelect }: { onSelect: (id: number) => void }) {
  const [question, setQuestion] = useState("");
  const { state, run } = useFeatureRequest<Recommendation>();
  return <section aria-label="Recommendations">
    <form onSubmit={event => {
      event.preventDefault();
      if (!question.trim()) return;
      void run("/api/recommendations", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ question: question.trim() }),
      });
    }}>
      <label>Ask for a book recommendation
        <input value={question} maxLength={500} onChange={event => setQuestion(event.target.value)} />
      </label>
      <button disabled={!question.trim()}>Get recommendations</button>
    </form>
    {state.status === "loading" && <p role="status">Finding recommendations…</p>}
    {state.status === "error" && <p role="alert">{state.message}</p>}
    {state.status === "ok" && <>
      <p role="status">{state.data.explanation}</p>
      {state.data.books.length > 0 && <FeatureResults books={state.data.books} onSelect={onSelect} />}
    </>}
  </section>;
}
