import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { ExtensionPanel } from "../../client/ExtensionPanel";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("shows all linked textbooks with their assignment type by default", async () => {
  const course = { course_id: 1, course_code: "DT301", title: "Database Theory" };
  const fetchCourses = vi.fn()
    .mockResolvedValueOnce(Response.json([course]))
    .mockResolvedValueOnce(Response.json({ course, books: [
      { book_id: 1, title: "Foundations", price_cents: 2100, stock: 3, requirement_type: "required" },
      { book_id: 2, title: "Practice", price_cents: 3300, stock: 2, requirement_type: "recommended" },
    ] }));
  vi.stubGlobal("fetch", fetchCourses);
  render(<ExtensionPanel onSelect={vi.fn()} />);
  fireEvent.change(await screen.findByLabelText("Browse courses"), { target: { value: "1" } });
  expect(await screen.findByText("Foundations")).toBeDefined();
  expect(screen.getByText("Practice")).toBeDefined();
  expect(screen.getByText("Required")).toBeDefined();
  expect(screen.getByText("Recommended")).toBeDefined();
  expect(fetchCourses.mock.calls[1][0]).toBe("/api/courses/1/books");
});
