import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { OrderEventStatus } from "../../client/OrderEventStatus";

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

it("reads status using the purchase key header and renders processed status", async () => {
  const fetchStatus = vi.fn().mockResolvedValue(Response.json({ orderId: 8, status: "processed" }));
  vi.stubGlobal("fetch", fetchStatus);
  render(<OrderEventStatus orderId={8} requestKey="fixture-key" />);
  expect(await screen.findByText("Order processed.")).toBeDefined();
  expect(fetchStatus).toHaveBeenCalledWith("/api/orders/8/status", expect.objectContaining({
    headers: { "X-Request-Key": "fixture-key" },
  }));
});
