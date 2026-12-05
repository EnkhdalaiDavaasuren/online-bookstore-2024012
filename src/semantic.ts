import { getBookById, type BookRecord } from "./books";

export const embeddingModel = "@cf/baai/bge-small-en-v1.5";
const minimumSimilarity = 0.6;
const resultLimit = 5;

export function queryText(value: unknown): string | undefined {
  if (typeof value !== "string") return;
  const text = value.trim();
  return text.length > 0 && text.length <= 500 ? text : undefined;
}

export async function retrieveBooks(db: D1Database, ai: Ai, index: VectorizeIndex, text: string) {
  const result = await ai.run(embeddingModel, { text: [text], pooling: "mean" });
  const embedding = "data" in result ? result.data?.[0] : undefined;
  if (embedding?.length !== 384 || !embedding.every(Number.isFinite)) {
    throw new Error("Invalid embedding");
  }

  const { matches } = await index.query(embedding, { topK: 20 });
  const candidates = matches
    .filter(({ id, score }) => /^[1-9]\d*$/.test(id) && Number.isSafeInteger(Number(id)) &&
      Number.isFinite(score) && score >= minimumSimilarity)
    .sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  const books = await Promise.all(candidates.map(({ id, score }) => {
    if (seen.has(id)) return null;
    seen.add(id);
    return getBookById(db, id).then(book => book && { ...book, score });
  }));
  return books.filter(book => book !== null).slice(0, resultLimit);
}

export type SemanticBook = BookRecord & { score: number };
