import { parseArgs } from "node:util";

const { values } = parseArgs({
  options: { catalog: { type: "string" }, index: { type: "string", default: "bookstore-books" } },
});
const account = process.env.CLOUDFLARE_ACCOUNT_ID;
const token = process.env.CLOUDFLARE_API_TOKEN;
if (!account || !token || !values.catalog) {
  throw new Error("Set CLOUDFLARE_ACCOUNT_ID and CLOUDFLARE_API_TOKEN, then pass --catalog <bookstore-base-url>.");
}

async function cloudflare(path, body) {
  const response = await fetch(`https://api.cloudflare.com/client/v4/accounts/${encodeURIComponent(account)}/${path}`, {
    method: "POST",
    headers: { authorization: `Bearer ${token}` },
    body,
    signal: AbortSignal.timeout(30_000),
  });
  const payload = await response.json();
  if (!response.ok || !payload.success) throw new Error(`Cloudflare request failed (${response.status}).`);
  return payload.result;
}

const catalog = await fetch(new URL("/api/books", values.catalog), { signal: AbortSignal.timeout(15_000) });
if (!catalog.ok) throw new Error(`Catalog request failed (${catalog.status}).`);
const books = await catalog.json();
if (!Array.isArray(books) || books.length > 1000 || !books.every(book =>
  Number.isSafeInteger(book.book_id) && book.book_id > 0 && typeof book.title === "string" && typeof book.author === "string"
)) throw new Error("Expected a catalog of up to 1,000 valid books.");

for (let offset = 0; offset < books.length; offset += 32) {
  const batch = books.slice(offset, offset + 32);
  const embeddingPayload = new Blob([JSON.stringify({
    text: batch.map(book => `${book.title} by ${book.author}`),
    pooling: "mean",
  })], { type: "application/json" });
  const result = await cloudflare("ai/run/@cf/baai/bge-small-en-v1.5", embeddingPayload);
  if (result.data?.length !== batch.length || !result.data.every(vector =>
    vector.length === 384 && vector.every(Number.isFinite))) throw new Error("Unexpected embedding output.");
  const form = new FormData();
  const lines = batch.map((book, i) => JSON.stringify({ id: String(book.book_id), values: result.data[i] }));
  form.append("vectors", new Blob([lines.join("\n") + "\n"], { type: "application/x-ndjson" }), "books.ndjson");
  const write = await cloudflare(`vectorize/v2/indexes/${encodeURIComponent(values.index)}/upsert`, form);
  console.log(`Queued ${batch.length} vectors, mutation ${write.mutationId}.`);
}
console.log(`Submitted ${books.length} books. Verify index visibility before running the search comparison.`);
