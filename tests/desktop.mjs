import { mkdirSync, writeFileSync, readFileSync, realpathSync } from "node:fs";
import { _electron } from "playwright";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const profile = mkdtempSync(join(tmpdir(), "folio-"));
const dir = mkdtempSync(join(tmpdir(), "雨後 站點"));
for (let i = 0; i < 2; i++) {
  const app = await _electron.launch({
    executablePath: process.env.BINARY,
    args: [...(process.env.BINARY ? [] : ["."]), "--user-data-dir=" + profile],
    timeout: 15000,
  });
  try {
    const page = await app.firstWindow();
    await page.getByText("Folio", { exact: true }).first().waitFor();
    assert.equal(await page.evaluate(() => typeof window.require), "undefined");
    assert.equal(
      await page.evaluate(() => window.folio.platform),
      process.platform,
    );
    await app.evaluate(({ dialog }, dir) => {
      dialog.showOpenDialog = async () => ({
        canceled: false,
        filePaths: [dir],
      });
    }, dir);
    if (!i) await page.getByText("建立站點").click();
    await page
      .getByRole("heading", { name: /雨後/ })
      .waitFor({ timeout: 5000 });
    await page
      .getByText(realpathSync(dir), { exact: true })
      .waitFor({ timeout: 4000 });
    await page.getByRole("button", { name: "文章", exact: true }).click();
    if (!i) {
      await page.getByRole("button", { name: "新文章" }).click();
      await page.getByLabel("標題").fill("山谷");
      await page.getByLabel("正文").fill("**雨後**");
      await page.getByRole("button", { name: "保存", exact: true }).click();
      await page.getByText(/已保存/).waitFor({ timeout: 4000 });
    } else {
      await page.getByRole("button", { name: "山谷" }).click();
      assert.equal(await page.getByLabel("標題").inputValue(), "山谷");
      assert.equal(await page.getByLabel("正文").inputValue(), "**雨後**");
    }
    if (i) {
      await page.getByLabel("正文").fill("保留文字");
      await app.evaluate(({ dialog, BrowserWindow }) => {
        dialog.showMessageBoxSync = () => 0;
        BrowserWindow.getAllWindows()[0].close();
      });
      await page.getByText("未保存").waitFor({ timeout: 3000 });
      assert.equal(await page.getByLabel("正文").inputValue(), "保留文字");
      await page.getByLabel("正文").fill("**雨後**");
    }
    await page.getByText("生成網站").click();
    const preview = page.getByText("本機預覽");
    await preview.waitFor({ timeout: 6000 });
    const url = await preview.getAttribute("title");
    const home = await (await fetch(url)).text();
    const link = [...home.matchAll(/href="([^"]+\.html)"/g)]
      .map((m) => m[1])
      .find((href) => href !== "index.html" && !href.includes("/"));
    assert.ok(link);
    assert.match(await (await fetch(url + link)).text(), /<strong>雨後/);
    assert.equal((await fetch(url + "site.json")).status, 404);
    if (i) {
      const edit = async (body) => {
        await page.getByLabel("正文").fill(body);
        await page.getByRole("button", { name: "保存", exact: true }).click();
        await page.getByText(/已保存/).waitFor({ timeout: 4000 });
        await page.getByText("生成網站").click();
      };
      await edit("![圖](media/missing.png)");
      await page.getByRole("alert").waitFor({ timeout: 4000 });
      assert.equal(await preview.count(), 0);
      await assert.rejects(fetch(url));
      await edit("恢復");
      await preview.waitFor({ timeout: 6000 });
    }
    if (i) {
      await app.evaluate(({ BrowserWindow }) =>
        BrowserWindow.getAllWindows()[0].setSize(560, 520),
      );
      await page.getByRole("button", { name: "返回列表" }).click();
      await page.getByLabel("搜尋").fill("無此標題");
      assert.equal(await page.locator(".list .list-item").count(), 0);
      assert.equal(
        await page.locator(".nav-bar").count(),
        1,
        "compact width should use a navigation bar",
      );
      await page.getByLabel("搜尋").fill("");
      await page.getByRole("button", { name: "山谷" }).click();
      await page.getByLabel("正文").fill("山徑".repeat(5000));
      await page.keyboard.press("ControlOrMeta+s");
      await page.getByText(/已保存/).waitFor({ timeout: 4000 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
      );
      if (process.env.CAPTURE)
        await page.screenshot({ path: process.env.CAPTURE });
    }
    if (i) {
      await page.getByRole("button", { name: "分類", exact: true }).click();
      await page.getByLabel("分類名稱").fill("遊記");
      await page.getByRole("button", { name: "新增分類" }).click();
      await page.getByLabel("遊記", { exact: true }).waitFor({ timeout: 4000 });
      await page.getByRole("button", { name: "標籤", exact: true }).click();
      await page.getByLabel("標籤名稱").fill("行旅");
      await page.getByRole("button", { name: "新增標籤" }).click();
      await page.getByLabel("行旅", { exact: true }).waitFor({ timeout: 4000 });
      await page.getByRole("button", { name: "選單", exact: true }).click();
      await page.getByLabel("選單名稱").fill("分類");
      await page.getByLabel("選單連結").fill("categories.html");
      await page.getByRole("button", { name: "新增選單" }).click();
      await page.getByLabel("分類連結").waitFor({ timeout: 4000 });
      await page.getByRole("button", { name: "文章", exact: true }).click();
      await page.getByRole("button", { name: "山谷" }).click();
      await page.getByLabel("分類").selectOption("遊記");
      await page.getByLabel("行旅", { exact: true }).check();
      await page.getByRole("button", { name: "保存", exact: true }).click();
      await page.getByText(/已保存/).waitFor({ timeout: 4000 });
      const png = join(tmpdir(), "folio-dot.png");
      writeFileSync(
        png,
        Buffer.from(
          "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+jRZkAAAAASUVORK5CYII=",
          "base64",
        ),
      );
      await app.evaluate(({ dialog }, png) => {
        dialog.showOpenDialog = async () => ({
          canceled: false,
          filePaths: [png],
        });
      }, png);
      await page.getByRole("button", { name: "媒體", exact: true }).click();
      await page.getByRole("button", { name: "匯入圖片" }).click();
      await page.getByRole("button", { name: "刪除" }).waitFor({ timeout: 4000 });
      await page.getByRole("button", { name: "刪除" }).click();
      await page.getByText("尚無圖片").waitFor({ timeout: 4000 });
      await page.getByRole("button", { name: "主題", exact: true }).click();
      await page.getByLabel("站點簡介").fill("山谷手記");
      await page.getByRole("button", { name: "套用主題配置" }).click();
      await page.getByRole("heading", { name: /雨後/ }).waitFor({ timeout: 4000 });
      await page.getByText("生成網站").click();
      await page.getByText("本機預覽").waitFor({ timeout: 6000 });
      const built = await preview.getAttribute("title");
      assert.match(await (await fetch(built)).text(), /山谷手記/);
      assert.match(await (await fetch(built + "categories.html")).text(), /遊記/);
      await page.getByRole("button", { name: "配置", exact: true }).click();
      await page.getByText("關閉站點").click();
      const src = mkdtempSync(join(tmpdir(), "source-")),
        dest = mkdtempSync(join(tmpdir(), "dest-"));
      mkdirSync(join(src, "posts"));
      const file = join(src, "posts", "sample.md"),
        raw = "---\ntitle: 來源文章\npublished: true\ntags: [標籤]\n---\n原文";
      writeFileSync(file, raw);
      await app.evaluate(
        ({ dialog }, paths) => {
          dialog.showOpenDialog = async () => ({
            canceled: false,
            filePaths: [paths.shift()],
          });
        },
        [src, dest],
      );
      await page.getByText("檢查 Gridea 來源").click();
      await page.getByText(/1 篇，含/).waitFor({ timeout: 4000 });
      await page.getByText(/選擇站外/).click();
      await page
        .getByRole("button", { name: "來源文章" })
        .waitFor({ timeout: 5000 });
      await page.getByRole("button", { name: "來源文章" }).click();
      assert.equal(await page.getByLabel("正文").inputValue(), "原文");
      assert.equal(readFileSync(file, "utf8"), raw);
    }
    console.log("desktop launch", i + 1);
  } finally {
    await app.close();
  }
}
