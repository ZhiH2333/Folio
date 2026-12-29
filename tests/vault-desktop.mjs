import { mkdtempSync, readFileSync, existsSync } from "node:fs";
import { _electron } from "playwright";
import assert from "node:assert/strict";
import { tmpdir } from "node:os";
import { join } from "node:path";

const profile = mkdtempSync(join(tmpdir(), "folio-vault-profile-"));
const dir = mkdtempSync(join(tmpdir(), "知識 空間"));
const app = await _electron.launch({
  executablePath: process.env.BINARY,
  args: [...(process.env.BINARY ? [] : ["."]), "--user-data-dir=" + profile],
  timeout: 15000,
});
try {
  const page = await app.firstWindow();
  await page.getByText("建立工作空間").waitFor();
  await app.evaluate(({ dialog }, dir) => {
    dialog.showOpenDialog = async () => ({ canceled: false, filePaths: [dir] });
  }, dir);
  await page.getByText("建立工作空間").click();
  await page.getByRole("heading", { name: /知識/ }).waitFor({ timeout: 5000 });
  await page.getByText("歡迎.md").click();
  await page.locator(".cm-content").waitFor({ timeout: 5000 });
  await page.locator(".cm-content").click();
  await page.keyboard.type("\n公開段落 [[歡迎]]\n");
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await page.getByText("未開啟筆記").waitFor({ state: "hidden", timeout: 4000 }).catch(() => {});
  await page.getByText(/歡迎\.md|已保存|歡迎/).first().waitFor();
  const raw = readFileSync(join(dir, "歡迎.md"), "utf8");
  assert.match(raw, /公開段落/);
  await page.getByRole("button", { name: "標記發布" }).click();
  await page.getByRole("button", { name: "保存", exact: true }).click();
  await page.waitForTimeout(400);
  assert.match(readFileSync(join(dir, "歡迎.md"), "utf8"), /publish:\s*true/);
  await page.getByText("生成網站").click();
  const preview = page.getByText("本機預覽");
  await preview.waitFor({ timeout: 8000 });
  const url = await preview.getAttribute("title");
  const home = await (await fetch(url)).text();
  assert.match(home, /歡迎/);
  assert.equal((await fetch(url + "rss.xml")).status, 200);
  assert.equal(existsSync(join(dir, ".folio", "workspace.json")), true);
  await page.getByLabel("搜尋").fill("公開段落");
  await page.locator("aside nav button", { hasText: "歡迎" }).first().waitFor({ timeout: 4000 });
  console.log("vault desktop ok");
} finally {
  await app.close();
}
