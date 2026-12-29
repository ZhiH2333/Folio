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
import { list, save } from "../src/posts";
export const blank = {
  id: "",
  title: "雨: 後",
  body: "**正文**\n---\n",
  updated: "",
  revision: "",
  slug: "",
};
test("YAML roundtrip and stale writes", () => {
  const dir = temp();
  workspace(dir, true);
  const a = save(dir, blank);
  expect(list(dir)).toEqual([a]);
  const b = save(dir, { ...a, title: "第二版" });
  expect(() => save(dir, a)).toThrow("變更");
  expect(list(dir)).toEqual([b]);
});
