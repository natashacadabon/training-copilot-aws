import { expect, test } from "vitest";
import { handler } from "../src/health.mts";

test("devuelve el estado de salud como JSON", async () => {
  const response = await handler();

  expect(response.statusCode).toBe(200);
  expect(response.headers?.["content-type"]).toBe("application/json");
  expect(response.body).toBe('{"status":"ok"}');
});
