import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { PurchaseForm } from "../../client/PurchaseForm";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("keeps the identical payload and key after a lost response, then shows the receipt", async () => {
  const fetch = vi.fn()
    .mockRejectedValueOnce(new Error("network failure"))
    .mockResolvedValueOnce(Response.json({ orderId: 17, bookId: 2, qty: 2, unitPriceCents: 3000, totalCents: 6000 }));
  vi.stubGlobal("fetch", fetch);
  const refresh = vi.fn();
  render(<PurchaseForm bookId={2} stock={5} refresh={refresh} />);
  fireEvent.change(screen.getByLabelText("Quantity"), { target: { value: "2" } });
  fireEvent.click(screen.getByRole("button", { name: "Purchase" }));
  expect(screen.getByRole("button", { name: "Purchasing…" })).toBeDefined();
  await screen.findByRole("alert");
  fireEvent.click(screen.getByRole("button", { name: "Retry purchase" }));
  expect(await screen.findByText("Order #17")).toBeDefined();
  expect(screen.getByText("Total $60.00")).toBeDefined();
  expect(fetch.mock.calls[0][1].body).toEqual(fetch.mock.calls[1][1].body);
  expect(refresh).toHaveBeenCalledTimes(1);
});

it.each([
  ["INSUFFICIENT_STOCK", /Not enough stock/, 1],
  ["IDEMPOTENCY_CONFLICT", /different purchase/, 0],
])("reports %s with the expected inventory refresh", async (code, message, refreshes) => {
  vi.stubGlobal("fetch", vi.fn().mockResolvedValue(Response.json(
    { error: { code, message: "Purchase rejected." } }, { status: 409 },
  )));
  const refresh = vi.fn();
  render(<PurchaseForm bookId={2} stock={1} refresh={refresh} />);
  fireEvent.click(screen.getByRole("button", { name: "Purchase" }));
  await screen.findByText(message);
  await waitFor(() => expect(refresh).toHaveBeenCalledTimes(refreshes));
});
