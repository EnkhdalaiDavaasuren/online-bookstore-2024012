import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { SemanticSearch } from "../../client/SemanticSearch";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("shows the current search result and cancels the obsolete request", async () => {
  const fetchBooks = vi.fn().mockImplementationOnce(() => new Promise(() => {}))
    .mockResolvedValueOnce(Response.json([{ book_id: 2, title: "Data Modeling", price_cents: 2300, stock: 4, score: 0.8 }]));
  vi.stubGlobal("fetch", fetchBooks);
  render(<SemanticSearch onSelect={vi.fn()} />);
  const input = screen.getByLabelText("Describe the books you want");
  for (const value of ["database", "organize data"]) {
    fireEvent.change(input, { target: { value } });
    fireEvent.click(screen.getByRole("button", { name: "Search" }));
  }
  expect(await screen.findByText("Data Modeling")).toBeDefined();
  expect(screen.getByText("Similarity 0.80")).toBeDefined();
  expect(fetchBooks.mock.calls[0][1].signal.aborted).toBe(true);
  expect(fetchBooks.mock.calls[1][0]).toBe("/api/books/semantic?q=organize%20data");
});
