import { _electron } from "playwright";
import assert from "node:assert/strict";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
const profile = mkdtempSync(join(tmpdir(), "folio-"));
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
    console.log("desktop launch", i + 1);
  } finally {
    await app.close();
  }
}
