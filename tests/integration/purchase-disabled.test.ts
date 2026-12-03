import { expect, it } from "vitest";
import { database, fetchApi } from "../apply-migrations";

it("rejects writes by default before processing the body", async () => {
  const response = await fetchApi("/api/orders", { method: "POST", body: "malformed" });
  expect(response.status).toBe(403);
  expect(await response.json()).toEqual({ error: { code: "WRITES_DISABLED", message: expect.any(String) } });
  expect(await database.prepare("SELECT count(*) AS count FROM orders").first("count")).toBe(0);
});
