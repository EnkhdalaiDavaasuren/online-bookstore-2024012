import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { RecommendationPanel } from "../../client/RecommendationPanel";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("opens the returned book and identifies an unavailable recommendation service", async () => {
  const fetchRecommendations = vi.fn()
    .mockResolvedValueOnce(Response.json({ explanation: "Suggested books", books: [
      { book_id: 13, title: "Practical SQL", price_cents: 1899, stock: 10, reason: "A starting point." },
    ] }))
    .mockResolvedValueOnce(Response.json({ error: "AI service unavailable" }, { status: 503 }));
  vi.stubGlobal("fetch", fetchRecommendations);
  const select = vi.fn();
  render(<RecommendationPanel onSelect={select} />);
  fireEvent.change(screen.getByLabelText("Ask for a book recommendation"), { target: { value: "Learn SQL" } });
  const ask = screen.getByRole("button", { name: "Get recommendations" });
  fireEvent.click(ask);
  fireEvent.click(await screen.findByRole("button", { name: "View details for Practical SQL" }));
  expect(select).toHaveBeenCalledWith(13);
  expect(screen.getByText("$18.99 · 10 in stock")).toBeDefined();
  fireEvent.click(ask);
  expect((await screen.findByRole("alert")).textContent).toBe("AI service unavailable");
});
