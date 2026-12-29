import { test, expect } from "vitest";
import { readFileSync } from "node:fs";
test("no network or inline script permission", () => {
  const page = readFileSync("index.html", "utf8");
  expect(page).toContain("connect-src 'none'");
  expect(page).toContain("style-src 'self' 'unsafe-inline'");
  expect(page).not.toContain("script-src");
});
