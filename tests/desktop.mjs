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
    await page.getByText(i ? "開啟站點" : "建立站點").click();
    await page
      .getByRole("heading", { name: /雨後/ })
      .waitFor({ timeout: 5000 });
    console.log("desktop launch", i + 1);
  } finally {
    await app.close();
  }
}
