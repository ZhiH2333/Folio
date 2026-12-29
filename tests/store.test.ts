import { test, expect } from "vitest";
import { mkdtempSync, realpathSync } from "node:fs";
import { join } from "node:path";
import { tmpdir } from "node:os";
import { workspace } from "../src/store";
export const temp = () => realpathSync(mkdtempSync(join(tmpdir(), "測試 站")));
test("create and reopen without overwrite", () => {
  const dir = temp(),
    site = workspace(dir, true);
  expect(() => workspace(dir, true)).toThrow("空資料夾");
  expect(workspace(dir)).toEqual(site);
});
